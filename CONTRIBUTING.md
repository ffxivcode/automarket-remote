# Contributing to AutoMarket Remote Control

Thanks for your interest in contributing!

## Development Setup

### Prerequisites
- Docker and Docker Compose
- Node.js 20+ (for local development)
- Git

### Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/automarket-remote.git
   cd automarket-remote
   ```

2. **Setup environment**
   ```bash
   cd automarket-backend
   cp .env.example .env
   # Edit .env and set JWT_SECRET to a secure random string
   cd ..
   ```

3. **Start development environment**
   ```bash
   docker-compose -f docker-compose.full-stack.yml up
   ```

## Project Structure

- `automarket-backend/` - Node.js/Express API server
- `automarket-web/` - React frontend
- `docker-compose.full-stack.yml` - Full stack orchestration

## Making Changes

### Backend Changes
1. Edit files in `automarket-backend/src/`
2. Server auto-reloads via nodemon
3. Test your changes

### Frontend Changes  
1. Edit files in `automarket-web/src/`
2. For development with hot reload:
   ```bash
   cd automarket-web
   npm install
   npm run dev
   ```

### Database Changes
1. Update schema in `automarket-backend/src/services/init-db.js`
2. Rebuild containers to apply changes

## Testing

Currently the project doesn't have automated tests. When adding tests:
- Backend: Use Jest or Mocha
- Frontend: Use Vitest or Jest + React Testing Library

## Pull Request Process

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Make your changes
3. Commit with clear messages (`git commit -m 'Add amazing feature'`)
4. Push to your fork (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Code Style

- **JavaScript**: Use ES6+ features, async/await over promises
- **React**: Functional components with hooks
- **Comments**: Add comments for complex logic
- **Naming**: camelCase for variables, PascalCase for components

## Need Help?

Open an issue for:
- Bug reports
- Feature requests  
- Questions about the codebase

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
