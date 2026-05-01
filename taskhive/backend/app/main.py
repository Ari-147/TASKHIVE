from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from .database import engine, get_db, SessionLocal
from .models import Base
from .models.message import Message
from .models.user import User, UserRole
from .api import auth, users, tasks, messages
from .services.auth import verify_token
from .services.ai_service import analyze_message_for_task
import socketio
import uvicorn
from datetime import datetime

# Create database tables
Base.metadata.create_all(bind=engine)

# Create FastAPI app
app = FastAPI(title="TaskHive API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(tasks.router)
app.include_router(messages.router)

# Create Socket.IO server
sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins='*'
)

# Mount Socket.IO to FastAPI
asgi_app = socketio.ASGIApp(sio, app)

# Store user sessions (sid -> user_id mapping)
user_sessions = {}

def get_chat_room(user1_id: int, user2_id: int) -> str:
    """Generate consistent room name for chat between two users."""
    smaller_id = min(user1_id, user2_id)
    larger_id = max(user1_id, user2_id)
    return f"chat_{smaller_id}_{larger_id}"

# Socket.IO event handlers
@sio.event
async def connect(sid, environ, auth_data=None):
    print(f"Client connected: {sid}")
    
    # Authenticate user from auth parameter
    if auth_data and 'token' in auth_data:
        token = auth_data['token']
        db = SessionLocal()
        try:
            user = verify_token(token, db)
            if user:
                user_sessions[sid] = {
                    'user_id': user.id,
                    'username': user.username,
                    'role': user.role.value
                }
                print(f"User {user.username} (ID: {user.id}) authenticated on socket {sid}")
            else:
                print(f"Invalid token for socket {sid}")
        finally:
            db.close()

@sio.event
async def disconnect(sid):
    print(f"Client disconnected: {sid}")
    if sid in user_sessions:
        del user_sessions[sid]

@sio.event
async def join_room(sid, data):
    room = data.get('room')
    user_id = data.get('user_id')
    
    # If using new room naming convention
    if user_id and sid in user_sessions:
        current_user_id = user_sessions[sid]['user_id']
        room = get_chat_room(current_user_id, user_id)
    
    await sio.enter_room(sid, room)
    print(f"Client {sid} joined room {room}")

@sio.event
async def leave_room(sid, data):
    room = data.get('room')
    user_id = data.get('user_id')
    
    # If using new room naming convention
    if user_id and sid in user_sessions:
        current_user_id = user_sessions[sid]['user_id']
        room = get_chat_room(current_user_id, user_id)
    
    await sio.leave_room(sid, room)
    print(f"Client {sid} left room {room}")

@sio.event
async def send_message(sid, data):
    """Handle sending messages with persistence and AI analysis."""
    # Get sender info from session
    if sid not in user_sessions:
        print(f"Unauthenticated socket {sid} tried to send message")
        return
    
    sender_id = user_sessions[sid]['user_id']
    receiver_id = data.get('receiver_id')
    content = data.get('content', '')
    room = data.get('room')
    
    # If receiver_id provided, use consistent room naming
    if receiver_id:
        room = get_chat_room(sender_id, receiver_id)
    
    db = SessionLocal()
    try:
        # Analyze message for task using AI
        analysis = await analyze_message_for_task(content)
        
        # Save message to database
        new_message = Message(
            content=content,
            sender_id=sender_id,
            receiver_id=receiver_id,
            is_task=analysis.get('is_task', False),
            created_at=datetime.utcnow()
        )
        db.add(new_message)
        db.commit()
        db.refresh(new_message)
        
        # Prepare message data to emit
        message_data = {
            'id': new_message.id,
            'content': new_message.content,
            'sender_id': new_message.sender_id,
            'receiver_id': new_message.receiver_id,
            'is_task': new_message.is_task,
            'created_at': new_message.created_at.isoformat(),
            'analysis': analysis,
            'room': room
        }
        
        # Emit to the room
        await sio.emit('receive_message', message_data, room=room)
        print(f"Message sent from {sender_id} to room {room}")
        
    except Exception as e:
        print(f"Error sending message: {e}")
    finally:
        db.close()

@sio.event
async def get_messages(sid, data):
    """Fetch message history between two users."""
    if sid not in user_sessions:
        return
    
    current_user_id = user_sessions[sid]['user_id']
    other_user_id = data.get('user_id')
    
    if not other_user_id:
        return
    
    db = SessionLocal()
    try:
        # Get messages between the two users
        messages_list = db.query(Message).filter(
            ((Message.sender_id == current_user_id) & (Message.receiver_id == other_user_id)) |
            ((Message.sender_id == other_user_id) & (Message.receiver_id == current_user_id))
        ).order_by(Message.created_at.asc()).all()
        
        # Format messages for response
        formatted_messages = [{
            'id': msg.id,
            'content': msg.content,
            'sender_id': msg.sender_id,
            'receiver_id': msg.receiver_id,
            'is_task': msg.is_task,
            'created_at': msg.created_at.isoformat()
        } for msg in messages_list]
        
        # Emit messages back to the requesting client
        await sio.emit('messages_history', {
            'user_id': other_user_id,
            'messages': formatted_messages
        }, to=sid)
        
    except Exception as e:
        print(f"Error fetching messages: {e}")
    finally:
        db.close()

# Root endpoint
@app.get("/")
def read_root():
    return {"message": "Welcome to TaskHive API"}

# Health check endpoint
@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run("main:asgi_app", host="0.0.0.0", port=8000, reload=True)