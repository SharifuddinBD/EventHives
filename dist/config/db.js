"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pool = void 0;
const pg_1 = require("pg");
const env_1 = require("./env");
exports.pool = new pg_1.Pool({
    connectionString: env_1.env.databaseUrl,
    ssl: env_1.env.databaseUrl.includes("localhost") ? false : { rejectUnauthorized: false },
});
exports.pool.on("error", (err) => {
    console.error("Unexpected error: ", err.message);
});
