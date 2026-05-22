const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT) || 3306,
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'scanner_db',
  waitForConnections: true,
  connectionLimit: 10,
});

async function initDB() {
  const tempConn = await mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    port:     parseInt(process.env.DB_PORT) || 3306,
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
  });

  await tempConn.query(
    `CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'scanner_db'}\``
  );
  await tempConn.end();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS scans (
      id              INT AUTO_INCREMENT PRIMARY KEY,
      scanned_at      DATETIME DEFAULT CURRENT_TIMESTAMP,

      -- Device
      device_type     VARCHAR(20),
      os              VARCHAR(50),
      browser         VARCHAR(50),
      browser_version VARCHAR(30),
      platform        VARCHAR(50),
      vendor          VARCHAR(80),

      -- Network
      ip_address      VARCHAR(45),
      connection_type VARCHAR(30),
      downlink        VARCHAR(20),
      rtt             VARCHAR(20),
      online          TINYINT(1),

      -- Screen
      screen_width    INT,
      screen_height   INT,
      viewport_width  INT,
      viewport_height INT,
      color_depth     INT,
      pixel_ratio     FLOAT,
      orientation     VARCHAR(40),
      touch_points    INT,

      -- Locale
      timezone        VARCHAR(80),
      language        VARCHAR(20),
      languages       VARCHAR(200),
      local_time      VARCHAR(50),

      -- GPS Location
      latitude        DECIMAL(10, 8),
      longitude       DECIMAL(11, 8),
      accuracy        FLOAT,
      location_status VARCHAR(30),

      -- Privacy flags
      cookies_enabled TINYINT(1),
      do_not_track    VARCHAR(10),

      -- Raw
      user_agent      TEXT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // Add location columns if upgrading from old version
  const cols = ['latitude','longitude','accuracy','location_status'];
  for (const col of cols) {
    try {
      if (col === 'latitude')
        await pool.query(`ALTER TABLE scans ADD COLUMN latitude DECIMAL(10,8)`);
      if (col === 'longitude')
        await pool.query(`ALTER TABLE scans ADD COLUMN longitude DECIMAL(11,8)`);
      if (col === 'accuracy')
        await pool.query(`ALTER TABLE scans ADD COLUMN accuracy FLOAT`);
      if (col === 'location_status')
        await pool.query(`ALTER TABLE scans ADD COLUMN location_status VARCHAR(30)`);
    } catch(e) { /* column already exists */ }
  }

  console.log('✅ Database and table ready (with GPS support).');
}

module.exports = { pool, initDB };
