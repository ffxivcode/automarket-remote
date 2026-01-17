import pool from './database.js';

export async function initDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('Initializing database schema...');

    // Enable UUID extension
    await client.query(`
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
    `);

    // Users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        username VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create index on username for faster lookups
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
    `);

    // Instances table
    await client.query(`
      CREATE TABLE IF NOT EXISTS instances (
        instance_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        api_key UUID UNIQUE NOT NULL DEFAULT uuid_generate_v4(),
        status VARCHAR(50) DEFAULT 'offline',
        last_seen TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create index on user_id for faster lookups
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_instances_user_id ON instances(user_id);
    `);

    // Create index on api_key for faster authentication
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_instances_api_key ON instances(api_key);
    `);

    // Plugin data table (for status, items, config)
    await client.query(`
      CREATE TABLE IF NOT EXISTS plugin_data (
        instance_id UUID PRIMARY KEY REFERENCES instances(instance_id) ON DELETE CASCADE,
        status JSONB,
        items JSONB,
        config JSONB,
        pending_commands JSONB DEFAULT '[]'::jsonb,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('✓ Database schema initialized successfully');
    
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Check database connection
export async function checkDatabaseConnection() {
  try {
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    client.release();
    console.log('✓ Database connection healthy');
    return true;
  } catch (error) {
    console.error('✗ Database connection failed:', error.message);
    return false;
  }
}
