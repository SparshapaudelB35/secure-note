require("dotenv").config();

require("./config/security")();
const app = require("./app");
const sequelize = require("./config/database");
require("./models");

const port = Number(process.env.PORT) || 5000;
let server;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log("PostgreSQL connection established");
    server = app.listen(port, () => {
      console.log(`SecureNote API listening on port ${port}`);
    });
  } catch (error) {
    console.error("Unable to start SecureNote API:", error.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`${signal} received; shutting down`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await sequelize.close();
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
