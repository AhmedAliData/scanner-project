# 📷 Device Scanner — Full Setup Guide

## What this project does
- Shows a QR code on your screen
- When someone scans it → their device info is collected
- All data is saved to your **MySQL database**
- You watch it live on the **Dashboard**

---

## 📁 Project Structure
```
scanner-project/
├── server.js          ← Node.js backend (Express)
├── database.js        ← MySQL connection & table setup
├── package.json       ← Dependencies
├── .env               ← Your database config (edit this!)
└── public/
    ├── index.html     ← QR Code display page
    ├── scan.html      ← Page users land on after scanning
    └── dashboard.html ← Admin dashboard (all scans)
```

---

## ✅ Step 1 — Install Requirements

You need:
- [Node.js](https://nodejs.org) (v18 or newer)
- [MySQL](https://dev.mysql.com/downloads/mysql/) (v8 recommended)
- [VS Code](https://code.visualstudio.com)

---

## ✅ Step 2 — Open in VS Code

1. Open VS Code
2. File → Open Folder → select `scanner-project`
3. Open the **Terminal** (Ctrl + ` )

---

## ✅ Step 3 — Configure Your Database

Edit the `.env` file:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_actual_mysql_password   ← change this
DB_NAME=scanner_db
PORT=3000
BASE_URL=http://YOUR_LOCAL_IP:3000       ← change this (see Step 5)
```

**To find your local IP:**
- Windows: open CMD → type `ipconfig` → look for IPv4 (e.g. 192.168.1.15)
- Mac/Linux: open Terminal → type `ifconfig` or `ip addr`

---

## ✅ Step 4 — Install & Run

In VS Code terminal:

```bash
npm install
npm start
```

You should see:
```
✅ Database and table ready.
🚀 Server running at http://localhost:3000
📷 QR Code page  → http://localhost:3000
📡 Scan page     → http://localhost:3000/scan
📊 Dashboard     → http://localhost:3000/dashboard
```

---

## ✅ Step 5 — Set Your Local IP in .env

For other phones to reach your server (same WiFi network):

1. Find your local IP (e.g. `192.168.1.15`)
2. Edit `.env`:
   ```
   BASE_URL=http://192.168.1.15:3000
   ```
3. Restart the server: Ctrl+C → `npm start`

---

## ✅ Step 6 — Use It

| URL | Purpose |
|-----|---------|
| `http://localhost:3000` | QR Code page — show this to class |
| `http://localhost:3000/scan` | What scanners see |
| `http://localhost:3000/dashboard` | Your live admin panel |

1. Open `http://localhost:3000` in your browser
2. Show/print the QR code
3. Classmates scan → data appears in dashboard instantly!

---

## 🗄 MySQL Table (auto-created)

Table name: `scans` in database: `scanner_db`

Columns collected:
- `ip_address` — their IP
- `device_type` — Mobile / Desktop
- `os` — Android, iOS, Windows, macOS...
- `browser` + `browser_version`
- `screen_width`, `screen_height`, `viewport_width`, `viewport_height`
- `color_depth`, `pixel_ratio`, `orientation`, `touch_points`
- `timezone`, `language`, `languages`
- `connection_type`, `downlink`, `rtt`
- `cookies_enabled`, `do_not_track`
- `user_agent` — full browser string
- `scanned_at` — timestamp

---

## 🔧 Troubleshooting

**"Failed to connect to MySQL"**
→ Check DB_PASSWORD in .env matches your MySQL password
→ Make sure MySQL service is running

**Phone can't reach the scan page**
→ Make sure phone is on the same WiFi as your laptop
→ BASE_URL must use your local IP not localhost

**Port already in use**
→ Change PORT=3001 in .env
