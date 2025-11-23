# PrepLab - AI Interview Practice Platform

## Overview
PrepLab is an AI-powered interview practice platform that helps job seekers prepare for interviews through realistic simulations with 3D AI avatars, real-time feedback, and comprehensive performance analysis.

## Features
- 🔐 User authentication system
- 📄 PDF resume parsing
- 🤖 AI-generated interview questions (Gemini AI)
- 🎙️ 3D AI interviewer with voice (ElevenLabs)
- 📹 Video call interface simulation
- 💓 Real-time biometric monitoring (Presage)
- 📊 Performance analysis and feedback
- 📧 Email report delivery (SendGrid)

## Tech Stack
- **Frontend**: React, TypeScript, Vite, Tailwind CSS
- **Backend**: Node.js, Express, MongoDB
- **APIs**: Gemini AI, ElevenLabs, SendGrid, Presage
- **Real-time**: Socket.io

## Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB
- API Keys for: Gemini, ElevenLabs, SendGrid, Presage

### Environment Variables
Create `.env` files in both client and server directories:

**Server `.env`**:
cat > package.json << 'EOF'
{
  "name": "preplab",
  "version": "1.0.0",
  "description": "AI-powered interview practice platform",
  "scripts": {
    "dev": "concurrently \"npm run server\" \"npm run client\"",
    "server": "cd server && npm run dev",
    "client": "cd client && npm run dev",
    "install-all": "npm install && cd server && npm install && cd ../client && npm install",
    "build": "cd client && npm run build && cd ../server && npm run build"
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
