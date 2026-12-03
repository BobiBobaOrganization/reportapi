import request from "supertest";
import { app } from "../index";

describe("Report API", () => {
    let createdId: string;

    it("POST /reports", async () => {
        const res = await request(app).post("/reports").send({
            accountid: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
            taskid: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
            details: "Initial report details",
        });
        expect(res.status).toBe(201);
        createdId = res.body.id;
    });

    it("GET /reports", async () => {
        const res = await request(app).get("/reports");
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

    it("GET /reports/:id", async () => {
        const res = await request(app).get(`/reports/${createdId}`);
        expect(res.status).toBe(200);
        expect(res.body.id).toBe(createdId);
    });

    it("PUT /reports/:id", async () => {
        const res = await request(app).put(`/reports/${createdId}`).send({ details: "Updated details" });
        expect(res.status).toBe(200);
        expect(res.body.details).toBe("Updated details");
    });

    it("DELETE /reports/:id", async () => {
        const res = await request(app).delete(`/reports/${createdId}`);
        expect(res.status).toBe(200);
        expect(res.body).toBe(createdId);
    });
});
