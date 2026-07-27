require("dotenv").config();

const { sequelize } = require("../models");
const { DataTypes } = require("sequelize");

async function addMissingColumns() {
  const queryInterface = sequelize.getQueryInterface();
  const users = await queryInterface.describeTable("users");
  const alerts = await queryInterface.describeTable("security_alerts");

  if (!users.forcePasswordReset) {
    await queryInterface.addColumn("users", "forcePasswordReset", {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
  }

  if (!alerts.comments) {
    await queryInterface.addColumn("security_alerts", "comments", {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    });
  }
}

async function syncDatabase() {
  try {
    await sequelize.authenticate();
    await addMissingColumns();
    await sequelize.sync();
    const tables = await sequelize.getQueryInterface().showAllTables();

    console.log(`Database "${process.env.DB_NAME}" tables synchronized successfully`);
    console.log(`Tables: ${tables.sort().join(", ")}`);
  } finally {
    await sequelize.close();
  }
}

syncDatabase().catch((error) => {
  console.error("Unable to synchronize database tables:", error.message);
  process.exitCode = 1;
});
