import express from 'express';
import { authenticateUser, checkInstanceOwnership } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { sendCommandToPlugin } from '../services/websocket.js';

const router = express.Router();

// In-memory storage for commands (will be replaced with database)
const pluginData = new Map();

/**
 * POST /api/control/:instanceId/start
 * Start AutoMarket on the plugin
 */
router.post('/:instanceId/start', authenticateUser, checkInstanceOwnership, asyncHandler(async (req, res) => {
  const { instanceId } = req.params;
  
  // Try WebSocket first
  const sent = sendCommandToPlugin(instanceId, { action: 'start' });
  
  if (!sent) {
    // Fallback to command queue for polling
    const data = pluginData.get(instanceId) || {};
    data.pendingCommands = data.pendingCommands || [];
    data.pendingCommands.push({ action: 'start', timestamp: new Date().toISOString() });
    pluginData.set(instanceId, data);
  }
  
  res.json({ message: 'Start command sent' });
}));

/**
 * POST /api/control/:instanceId/stop
 * Stop AutoMarket on the plugin
 */
router.post('/:instanceId/stop', authenticateUser, checkInstanceOwnership, asyncHandler(async (req, res) => {
  const { instanceId } = req.params;
  
  // Try WebSocket first
  const sent = sendCommandToPlugin(instanceId, { action: 'stop' });
  
  if (!sent) {
    // Fallback to command queue
    const data = pluginData.get(instanceId) || {};
    data.pendingCommands = data.pendingCommands || [];
    data.pendingCommands.push({ action: 'stop', timestamp: new Date().toISOString() });
    pluginData.set(instanceId, data);
  }
  
  res.json({ message: 'Stop command sent' });
}));

/**
 * GET /api/control/:instanceId/status
 * Get current status of the plugin
 */
router.get('/:instanceId/status', authenticateUser, checkInstanceOwnership, asyncHandler(async (req, res) => {
  const { instanceId } = req.params;
  
  const data = pluginData.get(instanceId);
  
  if (!data || !data.status) {
    return res.json({ 
      status: 'unknown',
      message: 'No status data available' 
    });
  }
  
  res.json(data.status);
}));

export default router;
