require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
const { attachGraphQLRoute } = require("./routes/graphql.route");

const PORT = process.env.PORT || 3000;

const createPool = () => {
    if (!process.env.DATABASE_URL) {
        throw new Error("DATABASE_URL must be set to connect to PostgreSQL.");
    }

    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    pool.on("error", (error) => {
        console.error("Unexpected PostgreSQL pool error:", error);
    });
    return pool;
};

async function startServer() {
    const pool = createPool();
    await pool.query(`
        CREATE TABLE IF NOT EXISTS releases (
            id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            name TEXT NOT NULL CHECK (length(trim(name)) > 0),
            date TIMESTAMPTZ NOT NULL,
            additional_info TEXT,
            completed_steps INTEGER NOT NULL DEFAULT 0
                CHECK (completed_steps BETWEEN 0 AND 255),
            created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
    `);

    const app = express();
    app.use(cors());
    app.use(express.json());
    app.get("/", (_request, response) => {
        response.send("Release Checklist GraphQL API");
    });
    await attachGraphQLRoute(app, pool);

    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Release Checklist API running at http://localhost:${PORT}/graphql`);
    });
}

if (require.main === module) {
    startServer().catch((error) => {
        console.error("Server startup failed:", error);
        process.exitCode = 1;
    });
}

module.exports = { startServer };
