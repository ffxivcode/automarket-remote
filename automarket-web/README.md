# AutoMarket Web App

React-based web interface for controlling the AutoMarket plugin remotely.

## Features

- 🔐 User authentication (login/register)
- 📊 Instance management dashboard
- ▶️ Start/Stop remote control
- 📈 Real-time status monitoring
- 🎨 Modern, responsive UI

## Prerequisites

- Node.js 18+ installed
- Backend API running (see `automarket-backend`)

## Quick Start

### Option 1: Docker (Recommended for Production)

```bash
# Production build
docker-compose up

# Development mode with hot reload
docker-compose --profile dev up web-dev
```

The app will be available at `http://localhost:5173`

### Option 2: Local Node.js (Recommended for Development)

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### Option 3: Full Stack (Backend + Frontend)

If you want to run everything together:

```bash
# From the parent directory containing both projects
docker-compose -f docker-compose.full-stack.yml up
```

This starts:
- Backend API on `http://localhost:3000`
- Web App on `http://localhost:5173`

## Docker

### Development Mode (with hot reload)

```bash
docker-compose --profile dev up web-dev
```

Changes to your code will be reflected immediately.

### Production Mode

```bash
# Build and run
docker-compose up --build

# Run in background
docker-compose up -d

# View logs
docker-compose logs -f web

# Stop
docker-compose down
```

### Full Stack (Backend + Frontend)

```bash
# From parent directory
docker-compose -f docker-compose.full-stack.yml up
```

## Configuration

### API URL

By default, the app connects to `http://localhost:3000/api`.

To change this, create a `.env` file:

```bash
VITE_API_URL=https://your-api-domain.com/api
```

## Usage

### First Time Setup

1. **Open the app** at `http://localhost:5173`
2. **Register a new account**
3. **Create an instance** (this gives you an API key)
4. **Copy the API key** and add it to your plugin configuration
5. **Start the plugin** - it will connect to the backend
6. **Control from the web app!**

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── InstanceCard.jsx
│   └── CreateInstanceModal.jsx
├── contexts/            # React contexts
│   └── AuthContext.jsx
├── pages/              # Page components
│   ├── Login.jsx
│   └── Dashboard.jsx
├── services/           # API communication
│   └── api.js
├── App.jsx            # Main app component
├── App.css            # Global styles
└── main.jsx           # Entry point
```

## Development

### Running with Backend

Make sure your backend is running on port 3000:

```bash
# In backend directory
docker-compose up
```

Then start the web app:

```bash
# In web directory
npm run dev
```

### Hot Reload

Vite provides instant hot module replacement. Changes to your code will reflect immediately in the browser.

## Building for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## Deployment

### Deploy to Vercel/Netlify

1. Build the project: `npm run build`
2. Upload the `dist/` directory
3. Set environment variable: `VITE_API_URL=https://your-api.com/api`

### Deploy with Backend

You can serve the built React app from your backend server:

1. Build: `npm run build`
2. Copy `dist/` contents to backend's `public/` folder
3. Backend serves static files from `public/`

## Troubleshooting

### Can't connect to API

- Check backend is running on port 3000
- Check CORS settings in backend (should allow `http://localhost:5173`)
- Check browser console for errors

### Login not working

- Check backend logs for authentication errors
- Verify username/password requirements (8+ chars)
- Clear browser localStorage and try again

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Routing
- **Axios** - HTTP client
- **CSS** - Vanilla CSS (no framework for simplicity)

## Future Features

- [ ] Items list management
- [ ] Configuration editor
- [ ] Real-time WebSocket updates
- [ ] Price history charts
- [ ] Multi-instance comparison
- [ ] Dark/light theme toggle

## License

MIT
