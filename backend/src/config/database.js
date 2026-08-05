const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '../../mini_plm.db');
const schemaPath = path.join(__dirname, '../database/schema.sql');

const rawDb = new sqlite3.Database(dbPath);

// Enable Foreign Keys
rawDb.run('PRAGMA foreign_keys = ON');

// Initialize Schema synchronously or on startup
function initDatabase() {
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  rawDb.exec(schemaSql, (err) => {
    if (err) console.error('Database schema initialization error:', err);
  });
}

initDatabase();

// Clean Synchronous-like Database Interface Wrapper around sqlite3
class StatementWrapper {
  constructor(db, sql) {
    this.db = db;
    this.sql = sql;
  }

  get(...params) {
    let result;
    let error;
    let done = false;

    // Use de-async pattern or Promise-deasync for sync interface, or execute via callback
    this.db.get(this.sql, params, (err, row) => {
      if (err) error = err;
      result = row;
      done = true;
    });

    const start = Date.now();
    while (!done && Date.now() - start < 2000) {
      require('deasync')?.runLoopOnce() || null;
    }
    if (error) throw error;
    return result;
  }
}

// Simple direct async-promisified db wrapper or clean methods:
const db = {
  raw: rawDb,
  exec: (sql) => {
    return new Promise((resolve, reject) => {
      rawDb.exec(sql, (err) => err ? reject(err) : resolve());
    });
  },
  prepare: (sql) => {
    return {
      get: (...params) => {
        return new Promise((resolve, reject) => {
          rawDb.get(sql, params, (err, row) => err ? reject(err) : resolve(row));
        });
      },
      all: (...params) => {
        return new Promise((resolve, reject) => {
          rawDb.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows || []));
        });
      },
      run: (...params) => {
        return new Promise((resolve, reject) => {
          rawDb.run(sql, params, function(err) {
            if (err) return reject(err);
            resolve({ lastInsertRowid: this.lastID, changes: this.changes });
          });
        });
      }
    };
  }
};

module.exports = db;
