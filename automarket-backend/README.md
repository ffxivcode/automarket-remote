# AutoMarket Backend API

Backend API server for remote control of the AutoMarket Dalamud plugin.

## Features

- 🔐 **Secure Authentication**: JWT for users, API keys for plugins
- 🚀 **WebSocket Support**: Real-time updates and commands
- 🐳 **Docker Ready**: Containerized for easy deployment
- 📡 **RESTful API**: Clean, documented endpoints
- 🔒 **Rate Limiting**: Protection against abuse
- 🛡️ **Security Headers**: Helmet.js protection

## Tech Stack

- **Runtime**: Node.js 20
- **Framework**: Express.js
- **WebSocket**: ws library
- **Authentication**: JWT + bcrypt
- **Security**: Helmet, CORS, rate limiting
- **Containerization**: Docker + Docker Compose

## Quick Start

### Prerequisites

- Docker and Docker Compose installed
- (Optional) Node.js 20+ for local development

### Setup

1. **Clone and navigate to the project:**
   ```bash
   cd automarket-backend
   ```

2. **Create environment file:**
   ```bash
   cp .env.example .env
   ```

3. **Edit `.env` and set secure values:**
   ```bash
   # IMPORTANT: Change these values!
   JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters-long
   CORS_ORIGIN=http://localhost:5173  # Your React app URL
   ```

4. **Start with Docker Compose:**
   ```bash
   docker-compose up
   ```

5. **API is now running at:**
   - HTTP: `http://localhost:3000`
   - WebSocket: `ws://localhost:3000`

## Development

### With Docker (Recommended)

```bash
# Start in development mode (with hot reload)
docker-compose up

# View logs
docker-compose logs -f backend

# Stop
docker-compose down
```

### Without Docker (Local Node.js)

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start development server
npm run dev

# Start production server
npm start
```

## API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "myusername",
  "password": "securepassword123"
}

Response:
{
  "message": "User registered successfully",
  "userId": "uuid",
  "username": "myusername",
  "token": "jwt-token"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "myusername",
  "password": "securepassword123"
}

Response:
{
  "message": "Login successful",
  "userId": "uuid",
  "username": "myusername",
  "token": "jwt-token"
}
```

#### Create Instance (Get API Key for Plugin)
```http
POST /api/auth/instances
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "name": "Main PC - My Character"
}

Response:
{
  "message": "Instance created successfully",
  "instanceId": "uuid",
  "name": "Main PC - My Character",
  "apiKey": "uuid-api-key"  // Copy this to your plugin config
}
```

#### Get All Instances
```http
GET /api/auth/instances
Authorization: Bearer <jwt-token>

Response:
{
  "instances": [
    {
      "instanceId": "uuid",
      "name": "Main PC",
      "status": "online",
      "lastSeen": "2024-01-17T12:00:00Z",
      "createdAt": "2024-01-15T10:00:00Z"
    }
  ]
}
```

### Control Endpoints

#### Start AutoMarket
```http
POST /api/control/:instanceId/start
Authorization: Bearer <jwt-token>

Response:
{
  "message": "Start command sent"
}
```

#### Stop AutoMarket
```http
POST /api/control/:instanceId/stop
Authorization: Bearer <jwt-token>

Response:
{
  "message": "Stop command sent"
}
```

#### Get Status
```http
GET /api/control/:instanceId/status
Authorization: Bearer <jwt-token>

Response:
{
  "status": "running",
  "phase": 2,
  "isRunning": true,
  "isIdle": false,
  "currentTime": "00:05:23",
  "lastUpdate": "2024-01-17T12:00:00Z"
}
```

### Items Endpoints

#### Get Sell List
```http
GET /api/items/:instanceId
Authorization: Bearer <jwt-token>

Response:
{
  "items": [
    {
      "id": 12345,
      "name": "Toad Leather",
      "stackSize": 99,
      "numberOfListings": 2,
      "minPrice": 1000,
      "maxPrice": 5000,
      "currentListingsAmount": 2,
      "hq": false
    }
  ],
  "lastUpdate": "2024-01-17T12:00:00Z"
}
```

### Plugin Endpoints (Used by Plugin)

#### Send Status Update
```http
POST /api/plugin/status
Authorization: Bearer <api-key>
Content-Type: application/json

{
  "status": "running",
  "phase": 2,
  "isRunning": true,
  "isIdle": false,
  "currentTime": "00:05:23"
}
```

#### Send Heartbeat
```http
POST /api/plugin/heartbeat
Authorization: Bearer <api-key>

Response:
{
  "message": "Heartbeat received"
}
```

#### Poll for Commands
```http
GET /api/plugin/commands
Authorization: Bearer <api-key>

Response:
{
  "commands": [
    {
      "action": "start",
      "timestamp": "2024-01-17T12:00:00Z"
    }
  ]
}
```

### WebSocket

Connect to `ws://localhost:3000` for real-time updates.

#### Authentication
```json
{
  "type": "auth",
  "authType": "plugin",  // or "user"
  "apiKey": "uuid",      // for plugin
  "token": "jwt",        // for user
  "instanceId": "uuid"   // for plugin
}
```

#### Status Update (from plugin)
```json
{
  "type": "status_update",
  "status": {
    "isRunning": true,
    "phase": 2,
    "currentTime": "00:05:23"
  }
}
```

#### Commands (to plugin)
```json
{
  "type": "command",
  "command": {
    "action": "start"  // or "stop"
  }
}
```

## Deployment

### Deploy to Server

1. **Copy files to server:**
   ```bash
   scp -r automarket-backend user@your-server:/path/to/app
   ```

2. **On server, start with Docker:**
   ```bash
   cd /path/to/app
   docker-compose up -d
   ```

3. **Setup reverse proxy (Nginx) for HTTPS:**
   ```nginx
   server {
       listen 80;
       server_name api.yourdomain.com;
       return 301 https://$server_name$request_uri;
   }
   
   server {
       listen 443 ssl;
       server_name api.yourdomain.com;
       
       ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
       ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

## Security Considerations

- **Change JWT_SECRET**: Use a strong, random secret
- **Use HTTPS**: Never use HTTP in production
- **Rate Limiting**: Configured by default
- **API Keys**: Keep them secret, rotate if compromised
- **CORS**: Configure allowed origins properly

## TODO

- [ ] Add database (PostgreSQL) for persistent storage
- [ ] Add Redis for session management
- [ ] Add user email verification
- [ ] Add password reset functionality
- [ ] Add API documentation with Swagger
- [ ] Add logging with Winston
- [ ] Add monitoring with Prometheus
- [ ] Add tests

## License

MIT
