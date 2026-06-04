const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to the database:', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

// Enable foreign keys and set up schema
db.serialize(() => {
  db.run('PRAGMA foreign_keys = ON');

  // Colleges table
  db.run(`
    CREATE TABLE IF NOT EXISTS colleges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      type TEXT NOT NULL, -- Public, Private, Autonomous
      nirf_rank INTEGER,
      rating REAL,
      image_url TEXT,
      description TEXT
    )
  `);

  // Courses table
  db.run(`
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      college_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      level TEXT NOT NULL, -- UG, PG, Doctorate
      stream TEXT NOT NULL, -- Engineering, Management, Medicine, Law, Science, Arts, etc.
      duration INTEGER NOT NULL, -- in years
      annual_fees REAL NOT NULL, -- in INR
      eligibility TEXT,
      FOREIGN KEY(college_id) REFERENCES colleges(id) ON DELETE CASCADE
    )
  `);

  // Contact Details table
  db.run(`
    CREATE TABLE IF NOT EXISTS contact_details (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      college_id INTEGER NOT NULL UNIQUE,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      website TEXT NOT NULL,
      address TEXT NOT NULL,
      FOREIGN KEY(college_id) REFERENCES colleges(id) ON DELETE CASCADE
    )
  `);

  // Placements table
  db.run(`
    CREATE TABLE IF NOT EXISTS placements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      college_id INTEGER NOT NULL UNIQUE,
      highest_package REAL, -- in LPA
      average_package REAL, -- in LPA
      top_recruiters TEXT, -- comma-separated
      FOREIGN KEY(college_id) REFERENCES colleges(id) ON DELETE CASCADE
    )
  `);

  // Facilities table
  db.run(`
    CREATE TABLE IF NOT EXISTS facilities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      college_id INTEGER NOT NULL,
      facility_name TEXT NOT NULL, -- Hostel, Wi-Fi, Library, Gym, Labs, etc.
      FOREIGN KEY(college_id) REFERENCES colleges(id) ON DELETE CASCADE
    )
  `);

  // Enquiries table
  db.run(`
    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      college_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      message TEXT NOT NULL,
      date_created DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(college_id) REFERENCES colleges(id) ON DELETE CASCADE
    )
  `);
});

// Helper functions that return Promises for async/await support
const query = {
  all: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  },
  get: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },
  run: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.run(sql, params, function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, changes: this.changes });
      });
    });
  },
  close: () => {
    return new Promise((resolve, reject) => {
      db.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
};

module.exports = query;
