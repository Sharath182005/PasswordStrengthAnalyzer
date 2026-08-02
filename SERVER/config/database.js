const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const db = new sqlite3.Database(
  path.join(__dirname, "../passwords.db"),
  (err) => {
    if (err) {
      console.log("❌ SQLite Connection Failed");
      console.error(err.message);
    } else {
      console.log("✅ SQLite Connected");

      db.run(`
  CREATE TABLE IF NOT EXISTS passwords (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plain_password TEXT,
    fingerprint TEXT UNIQUE,
    password_hash TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);
    }
  }
);

module.exports = db;