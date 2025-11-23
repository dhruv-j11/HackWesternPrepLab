# PrepLab Setup Guide

Complete guide to get PrepLab up and running.

## 📋 Prerequisites

Before starting, make sure you have:
- **Node.js 18+** installed ([Download](https://nodejs.org/))
- **npm** (comes with Node.js)
- **MongoDB** (local or cloud - see setup instructions below)

## 🚀 Quick Start

### 1. Install Dependencies

Install all dependencies for root, server, and client:

```bash
npm run install-all
```

Or manually:
```bash
# Root dependencies
npm install

# Server dependencies
cd server
npm install

# Client dependencies
cd ../client
npm install
```

### 2. Set Up Environment Variables

#### Server Environment Variables

Create a `.env` file in the `server/` directory:

```bash
cd server
touch .env
```

Copy the contents from `server/.env.example` (or see below) and fill in your actual values.

**Required Environment Variables:**

| Variable | Description | Where to Get It |
|----------|-------------|-----------------|
| `MONGODB_URI` | MongoDB connection string | See MongoDB Setup below |
| `JWT_SECRET` | Secret key for JWT tokens | Generate a random string |
| `PORT` | Server port (optional) | Defaults to 3001 |
| `CLIENT_URL` | Frontend URL (optional) | Defaults to http://localhost:5173 |
| `GEMINI_API_KEY` | Google Gemini API key | [Google AI Studio](https://makersuite.google.com/app/apikey) |
| `ELEVENLABS_API_KEY` | ElevenLabs API key | [ElevenLabs](https://elevenlabs.io/) |
| `ELEVENLABS_VOICE_ID` | ElevenLabs voice ID | Get from ElevenLabs dashboard after creating a voice |
| `SENDGRID_API_KEY` | SendGrid API key | [SendGrid](https://sendgrid.com/) |
| `SENDGRID_FROM_EMAIL` | Verified sender email | Your verified SendGrid email |
| `NODE_ENV` | Environment (optional) | Set to "development" for dev mode |

#### Example `.env` file:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/preplab

# JWT Authentication
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production

# Server
PORT=3001
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key_here

# ElevenLabs TTS
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
ELEVENLABS_VOICE_ID=your_voice_id_here

# SendGrid Email
SENDGRID_API_KEY=your_sendgrid_api_key_here
SENDGRID_FROM_EMAIL=your-email@example.com
```

### 3. MongoDB Setup

You have two options:

#### Option A: Local MongoDB

1. **Install MongoDB locally:**
   - **macOS**: `brew install mongodb-community`
   - **Windows**: Download from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
   - **Linux**: Follow [MongoDB Installation Guide](https://www.mongodb.com/docs/manual/installation/)

2. **Start MongoDB:**
   ```bash
   # macOS (if installed via Homebrew)
   brew services start mongodb-community
   
   # Or run manually
   mongod --config /usr/local/etc/mongod.conf
   ```

3. **Use connection string:**
   ```
   MONGODB_URI=mongodb://localhost:27017/preplab
   ```

#### Option B: MongoDB Atlas (Cloud - Recommended for beginners)

1. **Create a free account** at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)

2. **Create a new cluster** (free tier is fine)

3. **Create a database user:**
   - Go to "Database Access"
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Create username and password (save these!)

4. **Whitelist your IP address:**
   - Go to "Network Access"
   - Click "Add IP Address"
   - For development, click "Allow Access from Anywhere" (0.0.0.0/0)
   - For production, add only your server's IP

5. **Get your connection string:**
   - Go to "Clusters" → Click "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `preplab` (or any name you prefer)

   Example:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/preplab?retryWrites=true&w=majority
   ```

### 4. Get API Keys

#### Google Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key and add to `.env` as `GEMINI_API_KEY`

#### ElevenLabs API Key

1. Sign up at [ElevenLabs](https://elevenlabs.io/)
2. Go to your profile → API Keys
3. Create a new API key
4. Copy the key and add to `.env` as `ELEVENLABS_API_KEY`

#### ElevenLabs Voice ID

1. Go to [ElevenLabs Voice Library](https://elevenlabs.io/voice-library)
2. Choose a voice you like
3. Copy the Voice ID from the URL or voice settings
4. Add to `.env` as `ELEVENLABS_VOICE_ID`

   Alternatively, you can list voices via API once you have the API key set up.

#### SendGrid API Key

1. Sign up at [SendGrid](https://sendgrid.com/)
2. Go to Settings → API Keys
3. Create a new API key with "Full Access" permissions
4. Copy the key and add to `.env` as `SENDGRID_API_KEY`

5. **Verify your sender email:**
   - Go to Settings → Sender Authentication
   - Verify a Single Sender or set up Domain Authentication
   - Add the verified email to `.env` as `SENDGRID_FROM_EMAIL`

### 5. Generate JWT Secret

Generate a secure random string for JWT_SECRET:

```bash
# Using Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Or use any random string generator
# Make sure it's at least 32 characters long
```

### 6. Create Required Directories

The `uploads/` directory should already exist, but if not:

```bash
mkdir -p server/uploads
```

### 7. Run the Application

From the root directory, run both server and client:

```bash
npm run dev
```

Or run them separately:

```bash
# Terminal 1 - Server
npm run server

# Terminal 2 - Client
npm run client
```

The application should now be running:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001

## 🔍 Troubleshooting

### MongoDB Connection Issues

- **Check if MongoDB is running:**
  ```bash
  # macOS
  brew services list
  
  # Or check if process is running
  ps aux | grep mongod
  ```

- **Check connection string format:**
  - Local: `mongodb://localhost:27017/preplab`
  - Atlas: `mongodb+srv://username:password@cluster.mongodb.net/preplab`

- **Test connection:**
  ```bash
  mongosh "your_connection_string"
  ```

### API Key Issues

- **Gemini API**: Make sure API is enabled in [Google Cloud Console](https://console.cloud.google.com/)
- **ElevenLabs**: Check your API key has sufficient credits
- **SendGrid**: Verify your sender email is verified

### Port Already in Use

If port 3001 or 5173 is already in use:

```bash
# Find process using port
lsof -i :3001
lsof -i :5173

# Kill the process
kill -9 <PID>

# Or change ports in:
# - server/.env (PORT)
# - client/vite.config.ts (server.port)
```

### Missing Dependencies

If you see module errors:

```bash
# Reinstall all dependencies
rm -rf node_modules package-lock.json
rm -rf server/node_modules server/package-lock.json
rm -rf client/node_modules client/package-lock.json

npm run install-all
```

## 📝 Project Structure

```
Preplab/
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   └── contexts/    # React contexts
│   └── package.json
├── server/              # Express backend
│   ├── src/
│   │   ├── routes/      # API routes
│   │   ├── services/    # External API services
│   │   ├── models/      # MongoDB models
│   │   └── middleware/  # Express middleware
│   ├── uploads/         # Uploaded files (PDFs)
│   └── package.json
└── package.json         # Root package.json
```

## 🎯 Next Steps

1. **Test the application:**
   - Register a new user
   - Upload a PDF resume
   - Start a practice interview

2. **Check the console** for any errors

3. **Review the API routes** in `server/src/routes/`

## ⚠️ Important Notes

- Never commit `.env` files to git (already in `.gitignore`)
- Change `JWT_SECRET` in production
- Use environment-specific configurations for production
- The `uploads/` directory is temporary - files are deleted after processing

## 🆘 Need Help?

Check the console logs for specific error messages. Most issues are related to:
- Missing environment variables
- MongoDB connection
- Invalid API keys
- Port conflicts

