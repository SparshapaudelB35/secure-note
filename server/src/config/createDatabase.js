require("dotenv").config();

const { Client } = require("pg");

const requiredVariables = ["DB_HOST", "DB_PORT", "DB_NAME", "DB_USER", "DB_PASSWORD"];
const missingVariables = requiredVariables.filter((name) => !process.env[name]);

if (missingVariables.length > 0) {
  throw new Error(
    `Missing required database environment variables: ${missingVariables.join(", ")}`,
  );
}

function quoteIdentifier(identifier) {
  return `"${identifier.replaceAll('"', '""')}"`;
}

async function createDatabase() {
  const client = new Client({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_ADMIN_DATABASE || "postgres",
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  try {
    await client.connect();

    const existingDatabase = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [
      process.env.DB_NAME,
    ]);

    if (existingDatabase.rowCount > 0) {
      console.log(`Database "${process.env.DB_NAME}" already exists`);
      return;
    }

    await client.query(`CREATE DATABASE ${quoteIdentifier(process.env.DB_NAME)}`);
    console.log(`Database "${process.env.DB_NAME}" created successfully`);
  } finally {
    await client.end();
  }
}

createDatabase().catch((error) => {
  console.error("Unable to create database:", error.message);
  process.exitCode = 1;
});
