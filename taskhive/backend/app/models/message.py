from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from .base import Base

class Message(Base):
    __tablename__ = "messages"
    
    id = Column(Integer, primary_key=True, index=True)
    content = Column(Text)
    is_task = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    sender_id = Column(Integer, ForeignKey("users.id"))
    sender = relationship("User", foreign_keys=[sender_id], back_populates="sent_messages")
    
    receiver_id = Column(Integer, ForeignKey("users.id"))
    receiver = relationship("User", foreign_keys=[receiver_id], back_populates="received_messages")
    
    task = relationship("Task", back_populates="message", uselist=False)