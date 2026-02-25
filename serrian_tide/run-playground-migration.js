/**
 * Run the G.O.D's Playground migration
 * Usage: node run-playground-migration.js
 */

import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { Pool } from 'pg';

config({ path: '.env.local' });

async function runMigration() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('📦 Reading playground migration file...');
    const migration = readFileSync('./db_migrations/002_gods_playground.sql', 'utf-8');

    console.log('🚀 Running G.O.D\'s Playground migration...');
    await pool.query(migration);

    console.log('✅ Playground tables created successfully!');
    
    // Verify tables
    const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('worlds', 'locations', 'factions', 'world_eras', 'world_figures')
      ORDER BY table_name
    `);
    
    console.log('\n📋 Playground tables created:');
    result.rows.forEach(row => {
      console.log(`  ✓ ${row.table_name}`);
    });
    
  } catch (error) {
    console.error('❌ Error running migration:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runMigration();
