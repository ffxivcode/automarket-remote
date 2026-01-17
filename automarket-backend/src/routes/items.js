import express from 'express';
import { authenticateUser, checkInstanceOwnership } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// In-memory storage (will be replaced with database)
const pluginData = new Map();

/**
 * GET /api/items/:instanceId
 * Get sell list for an instance
 */
router.get('/:instanceId', authenticateUser, checkInstanceOwnership, asyncHandler(async (req, res) => {
  const { instanceId } = req.params;
  
  const data = pluginData.get(instanceId);
  
  if (!data || !data.items) {
    return res.json({ items: [] });
  }
  
  res.json({ 
    items: data.items,
    lastUpdate: data.itemsLastUpdate 
  });
}));

/**
 * POST /api/items/:instanceId
 * Add item to sell list
 */
router.post('/:instanceId', authenticateUser, checkInstanceOwnership, asyncHandler(async (req, res) => {
  const { instanceId } = req.params;
  const { item } = req.body;
  
  // Validate item
  if (!item || !item.name || !item.id) {
    return res.status(400).json({ error: 'Invalid item data' });
  }
  
  // Store command for plugin to execute
  const data = pluginData.get(instanceId) || {};
  data.pendingCommands = data.pendingCommands || [];
  data.pendingCommands.push({
    action: 'addItem',
    item,
    timestamp: new Date().toISOString()
  });
  pluginData.set(instanceId, data);
  
  res.json({ message: 'Item add command queued' });
}));

/**
 * DELETE /api/items/:instanceId/:itemId
 * Remove item from sell list
 */
router.delete('/:instanceId/:itemId', authenticateUser, checkInstanceOwnership, asyncHandler(async (req, res) => {
  const { instanceId, itemId } = req.params;
  
  // Store command for plugin to execute
  const data = pluginData.get(instanceId) || {};
  data.pendingCommands = data.pendingCommands || [];
  data.pendingCommands.push({
    action: 'removeItem',
    itemId,
    timestamp: new Date().toISOString()
  });
  pluginData.set(instanceId, data);
  
  res.json({ message: 'Item remove command queued' });
}));

/**
 * PATCH /api/items/:instanceId/:itemId
 * Update item in sell list
 */
router.patch('/:instanceId/:itemId', authenticateUser, checkInstanceOwnership, asyncHandler(async (req, res) => {
  const { instanceId, itemId } = req.params;
  const { updates } = req.body;
  
  // Validate updates
  if (!updates) {
    return res.status(400).json({ error: 'No updates provided' });
  }
  
  // Store command for plugin to execute
  const data = pluginData.get(instanceId) || {};
  data.pendingCommands = data.pendingCommands || [];
  data.pendingCommands.push({
    action: 'updateItem',
    itemId,
    updates,
    timestamp: new Date().toISOString()
  });
  pluginData.set(instanceId, data);
  
  res.json({ message: 'Item update command queued' });
}));

export default router;
