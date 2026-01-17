import express from 'express';
import { authenticatePlugin } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// In-memory storage for plugin data (will be replaced with database)
const pluginData = new Map();

/**
 * POST /api/plugin/status
 * Plugin sends status updates
 */
router.post('/status', authenticatePlugin, asyncHandler(async (req, res) => {
  const { status, phase, isRunning, isIdle, currentTime } = req.body;
  
  const instanceId = req.instance.instanceId;
  
  // Store status
  const data = pluginData.get(instanceId) || {};
  data.status = {
    status,
    phase,
    isRunning,
    isIdle,
    currentTime,
    lastUpdate: new Date().toISOString()
  };
  pluginData.set(instanceId, data);
  
  res.json({ message: 'Status updated' });
}));

/**
 * POST /api/plugin/items
 * Plugin sends item list updates
 */
router.post('/items', authenticatePlugin, asyncHandler(async (req, res) => {
  const { items } = req.body;
  
  const instanceId = req.instance.instanceId;
  
  // Store items
  const data = pluginData.get(instanceId) || {};
  data.items = items;
  data.itemsLastUpdate = new Date().toISOString();
  pluginData.set(instanceId, data);
  
  res.json({ message: 'Items updated' });
}));

/**
 * GET /api/plugin/commands
 * Plugin polls for commands (alternative to WebSocket)
 */
router.get('/commands', authenticatePlugin, asyncHandler(async (req, res) => {
  const instanceId = req.instance.instanceId;
  
  // Get pending commands
  const data = pluginData.get(instanceId) || {};
  const commands = data.pendingCommands || [];
  
  // Clear pending commands
  data.pendingCommands = [];
  pluginData.set(instanceId, data);
  
  res.json({ commands });
}));

/**
 * POST /api/plugin/heartbeat
 * Plugin sends periodic heartbeat
 */
router.post('/heartbeat', authenticatePlugin, asyncHandler(async (req, res) => {
  const instanceId = req.instance.instanceId;
  
  // Update last seen
  req.instance.lastSeen = new Date().toISOString();
  req.instance.status = 'online';
  
  res.json({ message: 'Heartbeat received' });
}));

export default router;
