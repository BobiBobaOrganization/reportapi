import { Sequelize } from "sequelize";
import { logger } from "./logger";
import { config } from "./config";

const connection = config.isTestMode ? undefined : new Sequelize(config.dburl); 

export function getConnection() {
    connection?.authenticate().then(() => logger.info("Postgres database connected"));
    return connection as Sequelize;
}
