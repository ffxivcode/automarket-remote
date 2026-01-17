import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from './database.js';

/**
 * Authentication service with PostgreSQL
 */
export class AuthService {
  /**
   * Register a new user
   */
  static async register(username, password) {
    const client = await pool.connect();
    
    try {
      // Check if user exists
      const existing = await client.query(
        'SELECT user_id FROM users WHERE username = $1',
        [username]
      );

      if (existing.rows.length > 0) {
        throw new Error('Username already exists');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Create user
      const result = await client.query(
        `INSERT INTO users (username, password_hash) 
         VALUES ($1, $2) 
         RETURNING user_id, username, created_at`,
        [username, hashedPassword]
      );

      const user = result.rows[0];
      
      // Generate JWT token
      const token = jwt.sign(
        { userId: user.user_id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );
      
      return {
        userId: user.user_id,
        username: user.username,
        token
      };
    } finally {
      client.release();
    }
  }

  /**
   * Login user
   */
  static async login(username, password) {
    const client = await pool.connect();
    
    try {
      const result = await client.query(
        'SELECT user_id, username, password_hash FROM users WHERE username = $1',
        [username]
      );

      if (result.rows.length === 0) {
        throw new Error('Invalid credentials');
      }

      const user = result.rows[0];

      // Verify password
      const isValid = await bcrypt.compare(password, user.password_hash);
      
      if (!isValid) {
        throw new Error('Invalid credentials');
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.user_id, username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );
      
      return {
        userId: user.user_id,
        username: user.username,
        token
      };
    } finally {
      client.release();
    }
  }

  /**
   * Create a new instance (PC/Character)
   */
  static async createInstance(userId, name) {
    const client = await pool.connect();
    
    try {
      const result = await client.query(
        `INSERT INTO instances (user_id, name) 
         VALUES ($1, $2) 
         RETURNING instance_id, name, api_key, created_at`,
        [userId, name]
      );

      const instance = result.rows[0];
      
      // Initialize plugin data entry
      await client.query(
        `INSERT INTO plugin_data (instance_id) VALUES ($1)`,
        [instance.instance_id]
      );
      
      return {
        instanceId: instance.instance_id,
        name: instance.name,
        apiKey: instance.api_key
      };
    } finally {
      client.release();
    }
  }

  /**
   * Get all instances for a user
   */
  static async getUserInstances(userId) {
    const client = await pool.connect();
    
    try {
      console.log('Getting instances for userId:', userId);
      const result = await client.query(
        `SELECT instance_id, name, status, last_seen, created_at 
         FROM instances 
         WHERE user_id = $1 
         ORDER BY created_at DESC`,
        [userId]
      );

      console.log('Query result rows:', result.rows.length);
      
      const instances = result.rows.map(row => ({
        instanceId: row.instance_id,
        name: row.name,
        status: row.status,
        lastSeen: row.last_seen,
        createdAt: row.created_at
      }));
      
      console.log('Returning instances:', instances);
      return instances;
    } finally {
      client.release();
    }
  }

  /**
   * Get instance by API key
   */
  static async getInstanceByApiKey(apiKey) {
    const client = await pool.connect();
    
    try {
      const result = await client.query(
        `SELECT instance_id, user_id, name, api_key, status, last_seen 
         FROM instances 
         WHERE api_key = $1`,
        [apiKey]
      );

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return {
        instanceId: row.instance_id,
        userId: row.user_id,
        name: row.name,
        apiKey: row.api_key,
        status: row.status,
        lastSeen: row.last_seen
      };
    } finally {
      client.release();
    }
  }

  /**
   * Update instance last seen
   */
  static async updateInstanceLastSeen(instanceId) {
    const client = await pool.connect();
    
    try {
      await client.query(
        `UPDATE instances 
         SET last_seen = CURRENT_TIMESTAMP, status = 'online' 
         WHERE instance_id = $1`,
        [instanceId]
      );
    } finally {
      client.release();
    }
  }

  /**
   * Delete instance
   */
  static async deleteInstance(instanceId, userId) {
    const client = await pool.connect();
    
    try {
      const result = await client.query(
        `DELETE FROM instances 
         WHERE instance_id = $1 AND user_id = $2 
         RETURNING instance_id`,
        [instanceId, userId]
      );

      if (result.rows.length === 0) {
        throw new Error('Instance not found or access denied');
      }
      
      return true;
    } finally {
      client.release();
    }
  }

  /**
   * Get instance by ID and verify ownership
   */
  static async getInstance(instanceId, userId) {
    const client = await pool.connect();
    
    try {
      const result = await client.query(
        `SELECT instance_id, user_id, name, status, last_seen, created_at 
         FROM instances 
         WHERE instance_id = $1 AND user_id = $2`,
        [instanceId, userId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return {
        instanceId: row.instance_id,
        userId: row.user_id,
        name: row.name,
        status: row.status,
        lastSeen: row.last_seen,
        createdAt: row.created_at
      };
    } finally {
      client.release();
    }
  }
}
