from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class MessageBase(BaseModel):
    content: str
    receiver_id: int

class MessageCreate(MessageBase):
    is_task: Optional[bool] = False

class Message(MessageBase):
    id: int
    sender_id: int
    is_task: bool
    created_at: datetime
    
    class Config:
        from_attributes = True  # Changed from orm_mode to from_attributes