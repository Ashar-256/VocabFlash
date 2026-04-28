const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function setupDatabase() {
  // Connect without database to create it if it doesn't exist
  let connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    multipleStatements: true
  });

  try {
    const dbName = process.env.DB_NAME || 'vocabflash';
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName};`);
    await connection.query(`USE ${dbName};`);
    
    console.log(`Connected to MySQL database: ${dbName}`);

    // Helper to read and split scripts
    const runScript = async (filename, delimiter = ';') => {
      const sqlStr = fs.readFileSync(path.join(__dirname, '../database', filename), 'utf8');
      const statements = sqlStr.split(delimiter).filter(stmt => stmt.trim());
      for (let stmt of statements) {
        if (stmt.trim()) {
          await connection.query(stmt);
        }
      }
    };

    console.log("Executing schema...");
    await runScript('01_schema.sql', ';');

    console.log("Executing triggers...");
    await runScript('02_triggers.sql', ';;');

    console.log("Executing seed scripts...");
    await runScript('03_seed_data.sql', ';');

    console.log(`Database initialized successfully at MySQL Server!`);
  } catch (error) {
    console.error("Error setting up database: ", error);
  } finally {
    await connection.end();
  }
}

setupDatabase();
