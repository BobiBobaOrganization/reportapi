import express, { Request, Response, NextFunction } from "express";
import expressJSDocSwagger from "express-jsdoc-swagger";
import { body, param, validationResult } from "express-validator";
import { getReportStorage } from "./models/report";



export const app = express();
app.use(express.json());

const reportService = getReportStorage();
class TypedError extends Error {
	type: number;

	constructor(t: number, s: string) {
		super(s);
		this.type = t;
	}
}
const validate = (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) next(new TypedError(400, errors.array()[0].msg));
	else next();
};
expressJSDocSwagger(app)({
    info: { title: "Report API", description: "API for report management", version: "1.0.0" },
    baseDir: process.cwd(),
    filesPattern: ["./**/*.ts"],
    swaggerUIPath: "/docs",
    exposeApiDocs: true,
    apiDocsPath: "/docs-json",
});

/**
 * @typedef {object} Report
 * @property {string} id - Report ID - uuid
 * @property {string} accountid - Account ID - uuid
 * @property {string} taskid - Task ID - uuid
 * @property {string} details - Report details
 */

/**
 * Task model for posting
 * @typedef {object} TaskPost
 * @property {string} accountid.required - Account ID - uuid
 * @property {string} taskid.required - Task ID - uuid
 * @property {string} details.required - Report details
 */

/**
 * Task model for updating
 * @typedef {object} TaskPut
 * @property {string} details.required - Report details
 */

/**
 * Server info
 * @typedef {object} AppInfo
 * @property {string} appVersion.required - App version
 * @property {integer} appPort.required - App port
 */

/**
 * Error
 * @typedef {object} Error
 * @property {string} error.required - Error message
 */

/**
 * GET /reports
 * @description Get all reports
 * @tags reports
 * @returns {Report[]} 200
 */
app.get("/reports", async (req, res) => {
    res.json(await reportService.getAll());
});

/**
 * GET /reports/{id}
 * @description Get report by ID
 * @tags reports
 * @param {string} id.path.required
 * @returns {Report} 200
 * @returns {Error} 404 - Not found
 */
app.get("/reports/:id", async (req: Request<{ id: string }>, res: Response) => {
    const report = await reportService.getById(req.params.id);
    if (!report) res.status(404).json({ error: "Not found" });
    else res.json(report);
});

/**
 * POST /reports
 * @param {TaskPost} request.body.required - Report model
 * @returns {Report} 201
 * @description Create a new report
 * @tags reports
 */
app.post("/reports",
    body("accountid").isUUID(),
    body("taskid").isUUID(),
    body("details").isString(),
    validate,
    async (req, res) => {
        const { accountid, taskid, details } = req.body;
        try {
            const report = await reportService.create(accountid, taskid, details);
            res.status(201).json(report);
        } catch (error) {
            res.status(400).json({ error: "Invalid key for columns accountid or taskid (duplicate or non-existent)" });
        }
    }
);

/**
 * PUT /reports/{id}
 * @param {string} id.path.required
 * @param {TaskPut} request.body.required - Report model
 * @returns {Report} 200
 * @returns {Error} 404 - Not found
 */
app.put("/reports/:id",
    param("id").isUUID(),
    body("details").isString(),
    validate,
    async (req: Request<{ id: string }>, res: Response) => {
        const report = await reportService.update(req.params.id, req.body.details);
        if (!report) res.status(404).json({ error: "Not found" });
        else res.json(report);
    }
);

/**
 * DELETE /reports/{id}
 * @param {string} id.path.required
 * @returns {string} 200
 * @returns {Error} 404 - Not found
 */
app.delete("/reports/:id",
    param("id").isUUID(),
    validate,
    async (req: Request<{ id: string }>, res: Response) => {
        const deletedId = await reportService.delete(req.params.id);
        if (!deletedId) res.status(404).json({ error: "Not found" });
        else res.json(deletedId);
    }
);
if (process.env.NODE_ENV !== 'test') 
app.listen(3000, () => console.log("Report API running on http://localhost:3000"));
