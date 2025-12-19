import sqlite3 from 'sqlite3';
import path from 'path';

// Create SQLite database
const dbPath = path.join(__dirname, '../../rate_limiter.db');
const db = new sqlite3.Database(dbPath);

// Database wrapper with PostgreSQL-like interface
export const pool = {
  async query(sql: string, params: any[] = []): Promise<any> {
    return new Promise((resolve, reject) => {
      if (sql.trim().toUpperCase().startsWith('SELECT')) {
        db.all(sql, params, (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve({ rows: rows || [] });
          }
        });
      } else {
        db.run(sql, params, function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({ rows: [], rowCount: this.changes || 0 });
          }
        });
      }
    });
  },

  async connect() {
    return {
      query: this.query.bind(this),
      async release() {
        // No-op for SQLite
      }
    };
  }
};

// Initialize database
export async function initializeSQLiteDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    // Drop and recreate table to ensure clean state
    db.run('DROP TABLE IF EXISTS rate_limits', (err) => {
      if (err) {
        console.error('Error dropping table:', err);
        reject(err);
        return;
      }
      
      const createTableSQL = `
        CREATE TABLE rate_limits (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          identifier TEXT NOT NULL,
          limit_type TEXT NOT NULL,
          request_count INTEGER DEFAULT 0,
          window_start DATETIME DEFAULT CURRENT_TIMESTAMP,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(identifier, limit_type)
        )
      `;
      
      db.run(createTableSQL, (err) => {
        if (err) {
          console.error('Error creating table:', err);
          reject(err);
          return;
        }
        
        // Create indexes
        db.run('CREATE INDEX idx_rate_limits_identifier_type ON rate_limits(identifier, limit_type)', (err) => {
          if (err) {
            console.error('Error creating index 1:', err);
            reject(err);
            return;
          }
          
          db.run('CREATE INDEX idx_rate_limits_window_start ON rate_limits(window_start)', (err) => {
            if (err) {
              console.error('Error creating index 2:', err);
              reject(err);
              return;
            }
            
            console.log('SQLite database initialized successfully');
            resolve();
          });
        });
      });
    });
  });
}

export default pool;
