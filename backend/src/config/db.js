const mysql = require('mysql2/promise');

function makePool() {
  const base = { waitForConnections: true, connectionLimit: 10 };

  if (process.env.DATABASE_URL) {
    const url = new URL(process.env.DATABASE_URL);
    const hasSslParam = url.searchParams.has('ssl') || url.searchParams.has('sslaccept') || url.searchParams.has('ssl-mode');
    const config = {
      host: url.hostname,
      port: url.port ? Number(url.port) : 3306,
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: process.env.DB_NAME || url.pathname.replace(/^\//, '') || 'taskmate',
      ...base,
    };
    if (process.env.DB_SSL === 'true' || hasSslParam) {
      config.ssl = { minVersion: 'TLSv1.2', rejectUnauthorized: true };
    }
    return mysql.createPool(config);
  }

  const config = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'taskmate',
    ...base,
  };
  if (process.env.DB_SSL === 'true') {
    config.ssl = { minVersion: 'TLSv1.2', rejectUnauthorized: true };
  }
  return mysql.createPool(config);
}

module.exports = makePool();
