import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = process.env.DATA_DIR || './data';
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const INSTANCES_FILE = path.join(DATA_DIR, 'instances.json');

export class Storage {
  static async init() {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
    } catch (err) {
      console.error('Failed to create data directory:', err);
    }
  }

  static async saveUsers(usersMap) {
    try {
      const data = Array.from(usersMap.entries());
      await fs.writeFile(USERS_FILE, JSON.stringify(data, null, 2));
    } catch (err) {
      console.error('Failed to save users:', err);
    }
  }

  static async loadUsers() {
    try {
      const data = await fs.readFile(USERS_FILE, 'utf-8');
      return new Map(JSON.parse(data));
    } catch (err) {
      return new Map();
    }
  }

  static async saveInstances(instancesMap) {
    try {
      const data = Array.from(instancesMap.entries());
      await fs.writeFile(INSTANCES_FILE, JSON.stringify(data, null, 2));
    } catch (err) {
      console.error('Failed to save instances:', err);
    }
  }

  static async loadInstances() {
    try {
      const data = await fs.readFile(INSTANCES_FILE, 'utf-8');
      return new Map(JSON.parse(data));
    } catch (err) {
      return new Map();
    }
  }
}
