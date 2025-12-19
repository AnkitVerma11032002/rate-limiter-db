import pool from '../config/database';
import fs from 'fs';
import path from 'path';

export async function initializeDatabase(): Promise<void> {
  try {
    const sqlScript = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8');
    await pool.query(sqlScript);
    console.log('Database tables created successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}

