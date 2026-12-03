import "dotenv/config";

// class Config {
//     private static instance: Config;
//     public readonly appVersion: string;
//     public readonly appPort: number;
//     public readonly logLevel: string;
//     public readonly isTestMode: boolean;
//     public readonly 

//     private constructor() {
//         this.appVersion = process.env.APP_VERSION || "1.0.0";
//         this.appPort    = process.env.PORT ? +process.env.PORT : 2000;
//         this.logLevel   = process.env.LOG_LEVEL || "info"; 
//         this.isTestMode = process.env.TEST_MODE === "true"; 
//     }

//     public static getInstance(): Config {
//         if (!Config.instance) 
//             Config.instance = new Config();
//         return Config.instance;
//     }
// }

export const config = {
    appVersion: process.env.APP_VERSION || "1.0.0",
    appPort:    process.env.PORT ? +process.env.PORT : 2000,
    logLevel:   process.env.LOG_LEVEL || "info",
    dburl: process.env.DATABASE_URL || "",
    isTestMode: process.env.TEST_MODE === "true"
};

if (!config.isTestMode && (!config.dburl || config.dburl.trim().length == 0)) throw "Database URL not specified";