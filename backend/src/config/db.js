import { Sequelize } from "sequelize";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const dbName = process.env.DB_NAME || "smartjobs";
const dbUser = process.env.DB_USER || "root";
const dbPassword = process.env.DB_PASSWORD || "NeeleshKannan$@1006";
const dbHost = process.env.DB_HOST || "localhost";

// Initialize Sequelize
export const sequelize = new Sequelize(dbName, dbUser, dbPassword, {
  host: dbHost,
  dialect: "mysql",
  logging: false,
  define: {
    timestamps: true,
  }
});

export const connectDB = async () => {
  try {
    // Ensure the database exists
    const connection = await mysql.createConnection({
      host: dbHost,
      user: dbUser,
      password: dbPassword,
    });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    await connection.end();

    // Authenticate with Sequelize
    await sequelize.authenticate();
    console.log(`[DATABASE] MySQL Connected successfully: ${dbHost}/${dbName}`);
  } catch (error) {
    console.warn(`[DATABASE] MySQL unavailable: ${error.message}`);
    console.warn("[DATABASE] Server will try to continue. Ensure MySQL is running.");
    // We can retry in background similar to Mongoose
    setTimeout(connectDB, 15000);
  }
};

export default sequelize;
