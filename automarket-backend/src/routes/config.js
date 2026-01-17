import express from 'express';
import { authenticateUser, checkInstanceOwnership } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// In-memory storage (will be replaced with database)
const pluginData = new Map();

/**
 * GET /api/config/:instanceId
 * Get configuration for an instance
 */
router.get('/:instanceId', authenticateUser, checkInstanceOwnership, asyncHandler(async (req, res) => {
  const { instanceId } = req.params;
  
  const data = pluginData.get(instanceId);
  
  if (!data || !data.config) {
    return res.json({ config: {} });
  }
  
  res.json({ 
    config: data.config,
    lastUpdate: data.configLastUpdate 
  });
}));

/**
 * PATCH /api/config/:instanceId
 * Update configuration
 */
router.patch('/:instanceId', authenticateUser, checkInstanceOwnership, asyncHandler(async (req, res) => {
  const { instanceId } = req.params;
  const { config } = req.body;
  
  if (!config) {
    return res.status(400).json({ error: 'No configuration provided' });
  }
  
  // Store command for plugin to execute
  const data = pluginData.get(instanceId) || {};
  data.pendingCommands = data.pendingCommands || [];
  data.pendingCommands.push({
    action: 'updateConfig',
    config,
    timestamp: new Date().toISOString()
  });
  pluginData.set(instanceId, data);
  
  res.json({ message: 'Configuration update command queued' });
}));

export default router;
