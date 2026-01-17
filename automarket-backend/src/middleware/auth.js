import jwt from 'jsonwebtoken';
import { AuthService } from '../services/auth-db.js';

/**
 * Middleware to verify JWT tokens for user authentication
 */
export const authenticateUser = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { userId, username }
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    return res.status(401).json({ error: 'Invalid token' });
  }
};

/**
 * Middleware to verify API keys for plugin authentication
 */
export const authenticatePlugin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No API key provided' });
    }

    const apiKey = authHeader.substring(7);
    
    // Validate API key against database
    const instance = await AuthService.getInstanceByApiKey(apiKey);
    
    if (!instance) {
      return res.status(401).json({ error: 'Invalid API key' });
    }
    
    // Update last seen
    await AuthService.updateInstanceLastSeen(instance.instanceId);
    
    req.instance = instance;
    
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Authentication failed' });
  }
};

/**
 * Middleware to check if user owns the requested instance
 */
export const checkInstanceOwnership = async (req, res, next) => {
  const { instanceId } = req.params;
  
  try {
    // Check if user owns this instance
    const instance = await AuthService.getInstance(instanceId, req.user.userId);
    
    if (!instance) {
      return res.status(403).json({ error: 'Access denied to this instance' });
    }
    
    req.instance = instance;
    next();
  } catch (error) {
    return res.status(500).json({ error: 'Failed to verify instance ownership' });
  }
};
