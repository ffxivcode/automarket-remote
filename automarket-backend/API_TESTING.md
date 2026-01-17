# API Testing Guide

Quick reference for testing the API endpoints using curl or your favorite HTTP client.

## Setup

1. Start the server:
```bash
docker-compose up
```

2. Server should be running at `http://localhost:3000`

## Test Flow

### 1. Health Check
```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-17T12:00:00.000Z",
  "uptime": 42.5
}
```

### 2. Register a User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password123"
  }'
```

Expected response:
```json
{
  "message": "User registered successfully",
  "userId": "uuid-here",
  "username": "testuser",
  "token": "jwt-token-here"
}
```

**Save the token!** You'll need it for authenticated requests.

### 3. Login (Alternative to Register)
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password123"
  }'
```

### 4. Create an Instance (Get API Key)
Replace `<YOUR_JWT_TOKEN>` with the token from step 2:

```bash
curl -X POST http://localhost:3000/api/auth/instances \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" \
  -d '{
    "name": "Main PC - Warrior"
  }'
```

Expected response:
```json
{
  "message": "Instance created successfully",
  "instanceId": "uuid-here",
  "name": "Main PC - Warrior",
  "apiKey": "api-key-uuid-here"
}
```

**Save the instanceId and apiKey!** 
- instanceId: Used in URLs
- apiKey: Plugin will use this to authenticate

### 5. List Your Instances
```bash
curl http://localhost:3000/api/auth/instances \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```

### 6. Simulate Plugin Heartbeat
Replace `<API_KEY>` with the apiKey from step 4:

```bash
curl -X POST http://localhost:3000/api/plugin/heartbeat \
  -H "Authorization: Bearer <API_KEY>"
```

### 7. Simulate Plugin Status Update
```bash
curl -X POST http://localhost:3000/api/plugin/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <API_KEY>" \
  -d '{
    "status": "running",
    "phase": 2,
    "isRunning": true,
    "isIdle": false,
    "currentTime": "00:05:23"
  }'
```

### 8. Get Status (as User)
Replace `<INSTANCE_ID>` with the instanceId from step 4:

```bash
curl http://localhost:3000/api/control/<INSTANCE_ID>/status \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```

### 9. Send Start Command
```bash
curl -X POST http://localhost:3000/api/control/<INSTANCE_ID>/start \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```

### 10. Plugin Polls for Commands
```bash
curl http://localhost:3000/api/plugin/commands \
  -H "Authorization: Bearer <API_KEY>"
```

Expected response:
```json
{
  "commands": [
    {
      "action": "start",
      "timestamp": "2024-01-17T12:00:00.000Z"
    }
  ]
}
```

## Testing with Postman

1. Import the following environment variables:
   - `base_url`: `http://localhost:3000`
   - `jwt_token`: (set after login/register)
   - `api_key`: (set after creating instance)
   - `instance_id`: (set after creating instance)

2. Create requests using `{{base_url}}`, `{{jwt_token}}`, etc.

## Testing WebSocket

You can use a WebSocket client like [websocat](https://github.com/vi/websocat):

```bash
# Install websocat
# macOS: brew install websocat
# Linux: cargo install websocat

# Connect as plugin
echo '{"type":"auth","authType":"plugin","apiKey":"your-api-key","instanceId":"your-instance-id"}' | websocat ws://localhost:3000

# Connect as user
echo '{"type":"auth","authType":"user","token":"your-jwt-token"}' | websocat ws://localhost:3000
```

Or use a browser-based client like [WebSocket King](https://websocketking.com/).

## Common Errors

### 401 Unauthorized
- Check that you're including the `Authorization` header
- Verify the token/API key is correct
- Tokens may expire after 7 days

### 403 Forbidden
- You're trying to access an instance you don't own
- Check the instanceId belongs to your user

### 400 Bad Request
- Missing required fields in request body
- Invalid data format

## Next Steps

Once these basic flows work, you can:
1. Build the React web app
2. Modify the C# plugin to call these endpoints
3. Test the full integration
