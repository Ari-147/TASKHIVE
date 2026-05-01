# TaskHive

An AI-powered task management system with real-time chat capabilities. TaskHive enables admins to communicate with users and automatically detects task assignments from messages using AI.

## Features

- **User Authentication** - Secure signup and login with JWT tokens
- **Role-based Access Control** - Admin and User roles with different dashboards
- **Real-time Chat** - Bidirectional messaging between admin and users using Socket.IO
- **AI-powered Task Detection** - Automatically identifies task assignments from messages using OpenRouter AI
- **Task Management** - Create, assign, and track tasks with status updates
- **Calendar View** - Visual overview of tasks and due dates
- **Task Status Tracking** - Track tasks through pending, in-progress, and completed states

## Tech Stack

### Backend
- **Python 3.8+** - Programming language
- **FastAPI** - Modern, fast web framework for building APIs
- **SQLAlchemy** - SQL toolkit and ORM
- **Socket.IO** - Real-time bidirectional communication
- **JWT** - JSON Web Tokens for authentication

### Frontend
- **React 18** - JavaScript library for building user interfaces
- **Vite** - Next generation frontend tooling
- **Socket.IO Client** - Real-time communication with backend
- **date-fns** - Modern JavaScript date utility library

### Database
- **Supabase (PostgreSQL)** - Free tier cloud database

### AI
- **OpenRouter API** - Access to AI models (free tier with credits)

## Project Structure

```
taskhive/
├── backend/
│   ├── app/
│   │   ├── api/           # API endpoints
│   │   ├── models/        # SQLAlchemy models
│   │   ├── schemas/       # Pydantic schemas
│   │   ├── services/      # Business logic
│   │   ├── database.py    # Database configuration
│   │   └── main.py        # FastAPI application
│   ├── .env.example       # Environment variables template
│   └── requirements.txt   # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── context/       # React context providers
│   │   ├── hooks/         # Custom React hooks
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   └── utils/         # Utility functions
│   ├── .env.example       # Environment variables template
│   └── package.json       # Node.js dependencies
│
└── README.md
```

## Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn
- A Supabase account (free tier)
- An OpenRouter account (free tier)

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd taskhive
```

### 2. Backend Setup

```bash
cd taskhive/backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment template
cp .env.example .env

# Edit .env and add your credentials (see Environment Variables section)
```

### 3. Database Setup (Supabase)

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Go to **Project Settings > Database**
4. Copy the **Connection string** (URI format)
5. Replace `[YOUR-PASSWORD]` with your database password
6. Add the connection string to your backend `.env` file as `DATABASE_URL`

### 4. OpenRouter API Setup

1. Go to [openrouter.ai](https://openrouter.ai) and create a free account
2. Free accounts get complimentary credits
3. Go to **Keys** and create a new API key
4. Add the API key to your backend `.env` file as `OPENROUTER_API_KEY`

### 5. Frontend Setup

```bash
cd taskhive/frontend

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env if needed (defaults work for local development)
```

### 6. Initialize Database

```bash
cd taskhive/backend

# Make sure virtual environment is activated
python init_db.py
```

This creates the database tables and a default admin user.

## Running the Application

### Start the Backend Server

```bash
cd taskhive/backend

# Activate virtual environment if not already active
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Run the server
uvicorn app.main:asgi_app --reload
```

The backend will be available at `http://localhost:8000`

### Start the Frontend Development Server

```bash
cd taskhive/frontend

npm run dev
```

The frontend will be available at `http://localhost:5173`

## Default Credentials

After running `init_db.py`, use these credentials to log in:

- **Admin**: username: `admin`, password: `admin123`
- **User**: username: `user`, password: `user123`

## Environment Variables

### Backend (`.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `SECRET_KEY` | JWT secret key (generate a random string) | Required |
| `ALGORITHM` | JWT algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiration time | `30` |
| `DATABASE_URL` | Supabase PostgreSQL connection string | Required |
| `OPENROUTER_API_KEY` | OpenRouter API key | Required |
| `OPENROUTER_MODEL` | AI model to use | `openai/gpt-3.5-turbo` |

### Frontend (`.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API URL | `http://localhost:8000` |
| `VITE_SOCKET_URL` | Socket.IO server URL | `http://localhost:8000` |

## Free Services Used

- **Supabase** - Free tier provides PostgreSQL database with 500MB storage
- **OpenRouter** - Free tier provides complimentary credits for AI models

## API Documentation

Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation (Swagger UI).

## License

MIT License
