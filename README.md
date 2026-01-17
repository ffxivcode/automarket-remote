# AutoMarket Remote Control

Complete remote control solution for the AutoMarket Dalamud plugin. Control your FFXIV market automation from anywhere via web or mobile.

## 🎯 Project Status

**Phase 1**: ✅ Backend API (Complete)  
**Phase 2**: ✅ Web Frontend (Complete)  
**Phase 3**: 🚧 Plugin Integration (Next)  
**Phase 4**: 📅 iOS App (Planned)

## 📦 What's Working Now

✅ **User Authentication** - Register, login, JWT tokens  
✅ **Instance Management** - Create instances, get API keys  
✅ **Dashboard UI** - View instances, real-time status  
✅ **PostgreSQL Database** - Production-ready data storage  
✅ **Docker Setup** - Full stack containerized  
✅ **Start/Stop Controls** - Remote command system ready  

## 🚀 Quick Start

```
.
├── automarket-backend/     # Node.js API server
├── automarket-web/         # React web interface
└── docker-compose.full-stack.yml  # Run everything together
```

## 🚀 Quick Start (Full Stack)

### Prerequisites

- Docker and Docker Compose installed
- (Optional) Node.js 20+ for local development

### Run Everything with Docker

```bash
# 1. Setup backend environment
cd automarket-backend
cp .env.example .env
# Edit .env and set JWT_SECRET to a secure random string

# 2. Return to root and start everything
cd ..
docker-compose -f docker-compose.full-stack.yml up
```

This starts:
- **Backend API**: `http://localhost:3000`
- **Web App**: `http://localhost:5173`

### First Time Setup

1. **Open web app** at `http://localhost:5173`
2. **Register** a new account
3. **Create an instance** (you'll get an API key)
4. **Copy the API key**
5. **Add API key to your Dalamud plugin** (Phase 3 - coming next)

## 📚 Individual Services

### Backend API

See [automarket-backend/README.md](automarket-backend/README.md)

```bash
cd automarket-backend
docker-compose up
```

**Endpoints:**
- API: `http://localhost:3000/api`
- WebSocket: `ws://localhost:3000`
- Health: `http://localhost:3000/health`

### Web Frontend

See [automarket-web/README.md](automarket-web/README.md)

```bash
cd automarket-web
docker-compose up
```

**Access:**
- Web App: `http://localhost:5173`

## 🔧 Development

### Backend (with hot reload)

```bash
cd automarket-backend
docker-compose up
```

Edit files in `src/` and server restarts automatically.

### Frontend (with hot reload)

```bash
cd automarket-web

# Option 1: Docker
docker-compose --profile dev up web-dev

# Option 2: Local Node
npm install
npm run dev
```

Edit files in `src/` and browser updates instantly.

## 🏗️ Architecture

```
┌─────────────────┐
│  React Web App  │  (Port 5173)
└────────┬────────┘
         │ HTTPS/WSS
         ▼
┌─────────────────┐
│  Node.js API    │  (Port 3000)
└────────┬────────┘
         │ HTTP/Commands
         ▼
┌─────────────────┐
│ Dalamud Plugin  │  (Windows PC)
│   (AutoBot)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   FFXIV Game    │
└─────────────────┘
```

## 📱 Next Steps

### Phase 3: Plugin Integration

Modify the C# Dalamud plugin to:
1. Connect to backend API with API key
2. Send status updates (heartbeat, phase, items)
3. Poll for commands (start/stop)
4. Execute remote commands

### Phase 4: iOS App

Build iOS app with SwiftUI (coming later)

## 🔐 Security

- **JWT Authentication** for users
- **API Keys** for plugin instances
- **HTTPS/WSS** for production (configure reverse proxy)
- **Rate limiting** on all endpoints
- **CORS** protection

### Production Checklist

- [ ] Change `JWT_SECRET` in backend `.env`
- [ ] Setup HTTPS with Let's Encrypt
- [ ] Configure firewall rules
- [ ] Update CORS origins
- [ ] Enable rate limiting
- [ ] Setup monitoring/logging

## 🚢 Deployment

### Deploy to Server

1. **Copy files to server:**
   ```bash
   scp -r automarket-backend user@server:/path/
   scp -r automarket-web user@server:/path/
   scp docker-compose.full-stack.yml user@server:/path/
   ```

2. **On server:**
   ```bash
   cd /path
   docker-compose -f docker-compose.full-stack.yml up -d
   ```

3. **Setup reverse proxy (Nginx) for HTTPS:**
   ```nginx
   # Backend API
   server {
       listen 443 ssl;
       server_name api.yourdomain.com;
       
       location / {
           proxy_pass http://localhost:3000;
       }
   }
   
   # Frontend
   server {
       listen 443 ssl;
       server_name app.yourdomain.com;
       
       location / {
           proxy_pass http://localhost:5173;
       }
   }
   ```

## 🛠️ Tech Stack

### Backend
- Node.js 20
- Express.js
- WebSocket (ws)
- JWT + bcrypt
- Docker

### Frontend
- React 18
- Vite
- React Router
- Axios
- Nginx (production)

### Future: iOS App
- SwiftUI
- URLSession
- Combine

## 📝 License

MIT

## 🙏 Acknowledgments

Built for the AutoMarket Dalamud plugin community.
