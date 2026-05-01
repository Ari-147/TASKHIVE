from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from ..models.task import TaskStatus

class UserBasic(BaseModel):
    id: int
    username: str
    email: str
    full_name: Optional[str] = None
    
    class Config:
        from_attributes = True

class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: TaskStatus = TaskStatus.NOT_STARTED
    due_date: Optional[datetime] = None

class TaskCreate(TaskBase):
    assignee_id: int

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[TaskStatus] = None
    due_date: Optional[datetime] = None

class Task(TaskBase):
    id: int
    assignee_id: int
    creator_id: int
    created_at: datetime
    updated_at: datetime
    assignee: Optional[UserBasic] = None
    creator: Optional[UserBasic] = None
    
    class Config:
        from_attributes = True