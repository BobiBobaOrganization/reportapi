import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from "sequelize";
import { getConnection } from "../db";
import { v4 as uuidv4 } from "uuid";
import { config } from "../config";

// ReportTable model definition
class ReportTable extends Model<InferAttributes<ReportTable>, InferCreationAttributes<ReportTable>> {
	declare id: CreationOptional<string>;
	declare accountid: string;
	declare taskid: string;
	declare details: string;
}

// Abstract class
export abstract class ReportStorage {
	abstract getAll(): Promise<any[]>;
	abstract getById(id: string): Promise<any | undefined>;
	abstract create(accountid: string, taskid: string, details: string): Promise<any>;
	abstract update(id: string, details: string): Promise<any | undefined>;
	abstract delete(id: string): Promise<string | undefined>;
}

// Original ReportService renamed to ReportRepository
export class ReportRepository extends ReportStorage {
	constructor() {
		super();
		ReportTable.init({
			id: {
				type: DataTypes.UUID,
				defaultValue: DataTypes.UUIDV4,
				primaryKey: true,
			},
			accountid: {
				type: DataTypes.UUID,
				allowNull: false,
			},
			taskid: {
				type: DataTypes.UUID,
				allowNull: false,
			},
			details: {
				type: DataTypes.STRING(30000),
				allowNull: false,
			},
		}, {
			sequelize: getConnection(),
			modelName: 'ReportTable',
			tableName: 'reports',
			schema: 'public',
			timestamps: false,
		});
	}

	async getAll() {
		return await ReportTable.findAll();
	}

	async getById(id: string) {
		return await ReportTable.findByPk(id);
	}

	async create(accountid: string, taskid: string, details: string) {
		return await ReportTable.create({ accountid, taskid, details });
	}

	async update(id: string, details: string) {
		const report = await ReportTable.findByPk(id);
		if (!report) return undefined;
		report.details = details;
		await report.save();
		return report;
	}

	async delete(id: string) {
		const deleted = await ReportTable.destroy({ where: { id } });
		return deleted ? id : undefined;
	}
}

// New in-memory ReportService for testing
export class ReportService extends ReportStorage {
	private reports: Map<string, any> = new Map();

	async getAll() {
		return Array.from(this.reports.values());
	}

	async getById(id: string) {
		return this.reports.get(id);
	}

	async create(accountid: string, taskid: string, details: string) {
		const id = uuidv4();
		const report = { id, accountid, taskid, details };
		this.reports.set(id, report);
		return report;
	}

	async update(id: string, details: string) {
		const report = this.reports.get(id);
		if (!report) return undefined;
		report.details = details;
		this.reports.set(id, report);
		return report;
	}

	async delete(id: string) {
		const exists = this.reports.delete(id);
		return exists ? id : undefined;
	}
}

// Function to pick between ReportRepository and ReportService
export function getReportStorage(): ReportStorage {
	if (config.isTestMode) {
		return new ReportService();
	} else {
		return new ReportRepository();
	}
}
