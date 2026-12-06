const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { getConnectionConfig } = require('../config/db');

async function runSqlFiles() {
  const connection = await mysql.createConnection({
    ...getConnectionConfig(),
    multipleStatements: true,
  });

  try {
    const schemaPath = path.join(__dirname, '..', '..', 'database', 'schema.sql');
    const seedPath = path.join(__dirname, '..', '..', 'database', 'seed.sql');

    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await connection.query(schemaSql);
    console.log('Schema imported successfully.');

    if (fs.existsSync(seedPath)) {
      const seedSql = fs.readFileSync(seedPath, 'utf8');
      await connection.query(seedSql);
      console.log('Seed data imported successfully.');
    }
  } finally {
    await connection.end();
  }
}

runSqlFiles()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Database seed failed:', err.message);
    process.exit(1);
  });
