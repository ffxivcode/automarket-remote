FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including dev dependencies for nodemon)
RUN npm install

# Copy source code
COPY . .

# Expose port
EXPOSE 3000

# Start the application (will be overridden by docker-compose in dev mode)
CMD ["npm", "start"]
