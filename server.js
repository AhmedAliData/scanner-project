const express  = require('express');
const cors     = require('cors');
const path     = require('path');
const QRCode   = require('qrcode');
const { pool, initDB } = require('./database');
require('dotenv').config();

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/scan',      (req, res) => res.sendFile(path.join(__dirname, 'public', 'scan.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));
app.get('/map',       (req, res) => res.sendFile(path.join(__dirname, 'public', 'map.html')));

// Collect device + GPS info
app.post('/api/collect', async (req, res) => {
  try {
    const d = req.body;
    const ip =
      req.headers['x-forwarded-for']?.split(',')[0].trim() ||
      req.socket.remoteAddress || 'unknown';

    await pool.query(`
      INSERT INTO scans (
        device_type, os, browser, browser_version, platform, vendor,
        ip_address, connection_type, downlink, rtt, online,
        screen_width, screen_height, viewport_width, viewport_height,
        color_depth, pixel_ratio, orientation, touch_points,
        timezone, language, languages, local_time,
        latitude, longitude, accuracy, location_status,
        cookies_enabled, do_not_track, user_agent
      ) VALUES (?,?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?,?,?, ?,?,?,?, ?,?,?,?, ?,?,?)
    `, [
      d.device_type, d.os, d.browser, d.browser_version, d.platform, d.vendor,
      ip, d.connection_type, d.downlink, d.rtt, d.online ? 1 : 0,
      d.screen_width, d.screen_height, d.viewport_width, d.viewport_height,
      d.color_depth, d.pixel_ratio, d.orientation, d.touch_points,
      d.timezone, d.language, d.languages, d.local_time,
      d.latitude || null, d.longitude || null, d.accuracy || null, d.location_status || 'unknown',
      d.cookies_enabled ? 1 : 0, d.do_not_track, d.user_agent
    ]);

    console.log(`📥 Scan — IP: ${ip} | ${d.device_type} | ${d.os} | GPS: ${d.location_status} | lat: ${d.latitude} lng: ${d.longitude}`);
    res.json({ success: true });
  } catch (err) {
    console.error('❌ Error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get all scans
app.get('/api/scans', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM scans ORDER BY scanned_at DESC LIMIT 500');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get only scans with GPS
app.get('/api/scans/locations', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, scanned_at, ip_address, device_type, os, browser, latitude, longitude, accuracy, timezone, language FROM scans WHERE latitude IS NOT NULL ORDER BY scanned_at DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/scans/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM scans WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/qr', async (req, res) => {
  try {
    const url = `${process.env.BASE_URL || 'http://localhost:' + PORT}/scan`;
    const qr  = await QRCode.toDataURL(url, { width: 300, margin: 2 });
    res.json({ qr, url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚀 Server running at http://localhost:${PORT}`);
    console.log(`📷 QR Code    → http://localhost:${PORT}`);
    console.log(`📡 Scan page  → http://localhost:${PORT}/scan`);
    console.log(`📊 Dashboard  → http://localhost:${PORT}/dashboard`);
    console.log(`🗺  Live Map   → http://localhost:${PORT}/map\n`);
  });
}).catch(err => {
  console.error('❌ Failed to connect to MySQL:', err.message);
  process.exit(1);
});
