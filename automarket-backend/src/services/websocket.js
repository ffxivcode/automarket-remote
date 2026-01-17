import jwt from 'jsonwebtoken';

/**
 * WebSocket connection management
 */

// Store active connections
const connections = new Map(); // instanceId -> WebSocket

export const setupWebSocket = (wss) => {
  wss.on('connection', (ws, req) => {
    console.log('WebSocket client connected');

    let instanceId = null;
    let isAuthenticated = false;

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());

        // Handle authentication
        if (data.type === 'auth') {
          handleAuth(ws, data);
          return;
        }

        // Require authentication for all other messages
        if (!isAuthenticated) {
          ws.send(JSON.stringify({ 
            type: 'error', 
            message: 'Not authenticated' 
          }));
          return;
        }

        // Handle different message types
        switch (data.type) {
          case 'status_update':
            handleStatusUpdate(data);
            break;
          case 'item_update':
            handleItemUpdate(data);
            break;
          case 'ping':
            ws.send(JSON.stringify({ type: 'pong' }));
            break;
          default:
            console.log('Unknown message type:', data.type);
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
        ws.send(JSON.stringify({ 
          type: 'error', 
          message: 'Invalid message format' 
        }));
      }
    });

    // Authentication handler
    function handleAuth(ws, data) {
      try {
        if (data.authType === 'plugin') {
          // Plugin authentication using API key
          const { apiKey } = data;
          // TODO: Validate API key against database
          // For now, just accept it
          instanceId = data.instanceId || 'default';
          isAuthenticated = true;
          connections.set(instanceId, ws);
          
          ws.send(JSON.stringify({ 
            type: 'auth_success', 
            message: 'Plugin authenticated' 
          }));
          
          console.log(`Plugin authenticated: ${instanceId}`);
        } else if (data.authType === 'user') {
          // User authentication using JWT
          const { token } = data;
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          isAuthenticated = true;
          
          ws.send(JSON.stringify({ 
            type: 'auth_success', 
            message: 'User authenticated',
            userId: decoded.userId
          }));
          
          console.log(`User authenticated: ${decoded.username}`);
        }
      } catch (error) {
        ws.send(JSON.stringify({ 
          type: 'auth_failed', 
          message: 'Authentication failed' 
        }));
      }
    }

    // Status update handler
    function handleStatusUpdate(data) {
      console.log('Status update:', data);
      // Broadcast to all connected web clients for this instance
      broadcastToInstance(instanceId, {
        type: 'status',
        data: data.status
      });
    }

    // Item update handler
    function handleItemUpdate(data) {
      console.log('Item update:', data);
      broadcastToInstance(instanceId, {
        type: 'items',
        data: data.items
      });
    }

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
      if (instanceId) {
        connections.delete(instanceId);
      }
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });
};

/**
 * Broadcast message to all clients connected to a specific instance
 */
export const broadcastToInstance = (instanceId, message) => {
  const ws = connections.get(instanceId);
  if (ws && ws.readyState === 1) { // OPEN
    ws.send(JSON.stringify(message));
  }
};

/**
 * Send command to plugin
 */
export const sendCommandToPlugin = (instanceId, command) => {
  const ws = connections.get(instanceId);
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify({
      type: 'command',
      command
    }));
    return true;
  }
  return false;
};
