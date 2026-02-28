# JamMaster - Game Jam Management System

A complete full-stack web application for managing game jams with teams, prioritized tasks, timer system, and integrated notifications.

## Features

### Core Functionality
- **Authentication System**: Secure JWT-based auth with Firebase integration
- **Team Management**: Create teams, invite members by username, manage jam timers
- **Automatic Task Prioritization**: Smart algorithm considering priority, deadlines, jam time remaining
- **Kanban Board**: Visual task management (To Do, In Progress, Done)
- **Jam Timer**: Configurable duration (24h, 48h, 72h, 1 week, custom)
- **Notification System**: In-app notifications for invites, task reminders, jam end alerts
- **Admin Panel**: User management, statistics dashboard, system overview
- **Automated Reminders**: Cron jobs send reminders 24h, 6h, 1h before deadlines

### Tech Stack
- **Backend**: Node.js + Express + Firebase Admin SDK (Firestore)
- **Frontend**: React 18 + Vite + React Router + Tailwind CSS
- **Database**: Firebase Firestore
- **Auth**: JWT + bcryptjs
- **Scheduling**: node-cron
- **Deployment**: Render (backend + frontend)

## Project Structure

```
jammaster/
├── backend/
│   ├── src/
│   │   ├── config/firebase.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── teamController.js
│   │   │   ├── taskController.js
│   │   │   ├── notificationController.js
│   │   │   └── adminController.js
│   │   ├── middleware/auth.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── teams.js
│   │   │   ├── tasks.js
│   │   │   ├── notifications.js
│   │   │   └── admin.js
│   │   └── server.js
│   ├── package.json
│   ├── .env.example
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/Layout.jsx
│   │   ├── contexts/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Teams.jsx
│   │   │   ├── TeamDetail.jsx
│   │   │   ├── Notifications.jsx
│   │   │   └── AdminPanel.jsx
│   │   ├── services/api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── public/logo.png
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── .env.example
│   └── .env
├── README.md (this file - actually stored as README_MAIN.md)
├── SETUP_GUIDE.md
├── QUICK_START.md
├── FIREBASE_SCHEMA.md
└── render.yaml
```

## Quick Start

### Prerequisites
- Node.js 18+
- Firebase project with Firestore enabled
- npm or yarn

### Local Development

1. **Clone and Install**
   ```bash
   cd jammaster

   # Install backend dependencies
   cd backend
   npm install

   # Install frontend dependencies
   cd ../frontend
   npm install
   ```

2. **Configure Environment Variables**

   Backend (`.env`):
   ```env
   PORT=3001
   FIREBASE_PROJECT_ID=jammaster-c3442
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@jammaster-c3442.iam.gserviceaccount.com
   JWT_SECRET=your-secret-key
   FRONTEND_URL=http://localhost:5173
   ```

   Frontend (`.env`):
   ```env
   VITE_API_URL=http://localhost:3001/api
   VITE_FIREBASE_API_KEY=AIzaSyCvZKxtRaUlrwkon6GKU-NApMAjMkTw82E
   VITE_FIREBASE_AUTH_DOMAIN=jammaster-c3442.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=jammaster-c3442
   VITE_FIREBASE_STORAGE_BUCKET=jammaster-c3442.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=284644244421
   VITE_FIREBASE_APP_ID=1:284644244421:web:473eda2046a0909a63e9ac
   ```

3. **Run Development Servers**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev

   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

4. **Access the Application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001

### Deployment

See `SETUP_GUIDE.md` for detailed deployment instructions to Render.

## Key Configurations

### Firebase Project Settings
- Project ID: `jammaster-c3442`
- Firestore Database: Enabled
- Authentication: Email/Password enabled
- Storage: Enabled for file uploads

### Color Theme
- Primary: Purple (`#8b5cf6`)
- Secondary: Amber (`#f59e0b`)
- Dark mode interface

## Documentation

- **SETUP_GUIDE.md**: Complete setup and deployment guide
- **QUICK_START.md**: Quick reference for common tasks
- **FIREBASE_SCHEMA.md**: Firestore database schema
- **render.yaml**: Render deployment configuration

## System Features

### Priority Calculation Algorithm
Tasks are automatically prioritized based on:
- Manual priority (low: 1, medium: 3, high: 5, critical: 10)
- Deadline urgency (overdue: +15, <6h: +12, <24h: +8, <48h: +4)
- Jam proximity (<24h: +5, <48h: +2)
- Current status (in_progress: +3)

### Automated Notifications
- **Task Reminders**: 24h, 6h, 1h before deadline
- **Jam Ending Alerts**: 24h, 12h, 6h, 3h, 1h before jam end
- **Team Invites**: Real-time invite system

## First-Time Setup

1. Register first user account
2. Manually set `isAdmin: true` for first user in Firestore
3. Use admin panel to manage other users

## Support

For issues or questions, refer to the documentation files or check Firebase console for database status.

## License

MIT

---

**Generated with JamMaster AgentApp** ✨
Built for game jam teams to stay organized and productive!
