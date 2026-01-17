import express from 'express';
import { AuthService } from '../services/auth-db.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { strictRateLimiter } from '../middleware/rateLimiter.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

/**
 * POST /api/auth/register
 * Register a new user account
 */
router.post('/register', strictRateLimiter, asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  // Validation
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  const result = await AuthService.register(username, password);
  
  res.status(201).json({
    message: 'User registered successfully',
    ...result
  });
}));

/**
 * POST /api/auth/login
 * Login with username and password
 */
router.post('/login', strictRateLimiter, asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  const result = await AuthService.login(username, password);
  
  res.json({
    message: 'Login successful',
    ...result
  });
}));

/**
 * POST /api/auth/instances
 * Create a new instance (PC/Character) and get API key
 */
router.post('/instances', authenticateUser, asyncHandler(async (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Instance name required' });
  }

  const instance = await AuthService.createInstance(req.user.userId, name);
  
  res.status(201).json({
    message: 'Instance created successfully',
    ...instance
  });
}));

/**
 * GET /api/auth/instances
 * Get all instances for current user
 */
router.get('/instances', authenticateUser, asyncHandler(async (req, res) => {
  const instances = await AuthService.getUserInstances(req.user.userId);
  
  res.json({ instances });
}));

/**
 * DELETE /api/auth/instances/:instanceId
 * Delete an instance
 */
router.delete('/instances/:instanceId', authenticateUser, asyncHandler(async (req, res) => {
  const { instanceId } = req.params;
  
  await AuthService.deleteInstance(instanceId, req.user.userId);
  
  res.json({ message: 'Instance deleted successfully' });
}));

export default router;
