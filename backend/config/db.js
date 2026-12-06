const mysql = require('mysql2/promise');
require('dotenv').config();

function getConnectionConfig() {
  const requiredVariables = ['DB_HOST', 'DB_USER', 'DB_NAME'];
  const missingVariables = requiredVariables.filter(
    (name) => process.env[name] === undefined || process.env[name].trim() === ''
  );
  if (process.env.DB_PASSWORD === undefined) {
    missingVariables.push('DB_PASSWORD');
  } else if (process.env.NODE_ENV === 'production' && !process.env.DB_PASSWORD.trim()) {
    missingVariables.push('DB_PASSWORD');
  }

  if (missingVariables.length) {
    throw new Error(`Missing required database environment variables: ${missingVariables.join(', ')}`);
  }

  const config = {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    timezone: '+05:30',
    dateStrings: ['DATE'],
  };

  if (process.env.DB_SSL === 'true') {
    config.ssl = {
      rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
      ...(process.env.DB_SSL_CA ? { ca: process.env.DB_SSL_CA } : {}),
    };
  }

  return config;
}

const pool = mysql.createPool({
  ...getConnectionConfig(),
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: 0,
});

async function testConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    return true;
  } finally {
    connection.release();
  }
}

module.exports = { pool, testConnection, getConnectionConfig };
