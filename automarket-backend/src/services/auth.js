import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { Storage } from './storage.js';

/**
 * Authentication service with file-based persistence
 */

// In-memory storage (synced with files)
let users = new Map();
let instances = new Map();

// Initialize from files
(async () => {
  users = await Storage.loadUsers();
  instances = await Storage.loadInstances();
  console.log(`Loaded ${users.size} users and ${instances.size} instances from storage`);
})();

export class AuthService {
  /**
   * Register a new user
   */
  static async register(username, password) {
    // Check if user exists
    if (users.has(username)) {
      throw new Error('Username already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const userId = uuidv4();
    const user = {
      userId,
      username,
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };
    
    users.set(username, user);
    await Storage.saveUsers(users);
    
    // Generate JWT token
    const token = jwt.sign(
      { userId, username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    
    return {
      userId,
      username,
      token
    };
  }

  /**
   * Login user
   */
  static async login(username, password) {
    const user = users.get(username);
    
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.password);
    
    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.userId, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    
    return {
      userId: user.userId,
      username: user.username,
      token
    };
  }

  /**
   * Create a new instance (PC/Character)
   */
  static createInstance(userId, name) {
    const instanceId = uuidv4();
    const apiKey = uuidv4();
    
    const instance = {
      instanceId,
      userId,
      name,
      apiKey,
      createdAt: new Date().toISOString(),
      lastSeen: null,
      status: 'offline'
    };
    
    instances.set(instanceId, instance);
    await Storage.saveInstances(instances);
    
    return {
      instanceId,
      name,
      apiKey
    };
  }

  /**
   * Get all instances for a user
   */
  static getUserInstances(userId) {
    return Array.from(instances.values())
      .filter(i => i.userId === userId)
      .map(i => ({
        instanceId: i.instanceId,
        name: i.name,
        status: i.status,
        lastSeen: i.lastSeen,
        createdAt: i.createdAt
      }));
  }

  /**
   * Get instance by API key
   */
  static getInstanceByApiKey(apiKey) {
    return Array.from(instances.values()).find(i => i.apiKey === apiKey);
  }

  /**
   * Delete instance
   */
  static deleteInstance(instanceId, userId) {
    const instance = instances.get(instanceId);
    
    if (!instance || instance.userId !== userId) {
      throw new Error('Instance not found or access denied');
    }
    
    instances.delete(instanceId);
    await Storage.saveInstances(instances);
    return true;
  }

  /**
   * Get in-memory data (for app.locals initialization)
   */
  static getAllInstances() {
    return Array.from(instances.values());
  }
}
