from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..schemas.message import Message, MessageCreate
from ..services.auth import get_current_active_user
from ..models.user import User as UserModel
from ..models.message import Message as MessageModel
from ..services.ai_service import analyze_message_for_task

router = APIRouter(prefix="/api/messages", tags=["messages"])

@router.post("/", response_model=Message)
async def create_message(
    message: MessageCreate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    # Check if receiver exists
    receiver = db.query(UserModel).filter(UserModel.id == message.receiver_id).first()
    if not receiver:
        raise HTTPException(status_code=404, detail="Receiver not found")
    
    # Analyze message for task assignment
    analysis = await analyze_message_for_task(message.content)
    is_task = analysis.get("is_task", False)
    
    db_message = MessageModel(
        content=message.content,
        sender_id=current_user.id,
        receiver_id=message.receiver_id,
        is_task=is_task
    )
    db.add(db_message)
    db.commit()
    db.refresh(db_message)
    
    return {
        **db_message.__dict__,
        "analysis": analysis
    }

@router.get("/", response_model=List[Message])
def read_messages(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    # Users can only see messages they sent or received
    messages = db.query(MessageModel).filter(
        (MessageModel.sender_id == current_user.id) | (MessageModel.receiver_id == current_user.id)
    ).offset(skip).limit(limit).all()
    return messages

@router.get("/{message_id}", response_model=Message)
def read_message(
    message_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    db_message = db.query(MessageModel).filter(MessageModel.id == message_id).first()
    if db_message is None:
        raise HTTPException(status_code=404, detail="Message not found")
    
    # Check if user has permission to view this message
    if db_message.sender_id != current_user.id and db_message.receiver_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    return db_message