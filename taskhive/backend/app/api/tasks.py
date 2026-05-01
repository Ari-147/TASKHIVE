from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from ..database import get_db
from ..schemas.task import Task, TaskCreate, TaskUpdate
from ..services.auth import get_current_active_user
from ..models.user import User as UserModel
from ..models.task import Task as TaskModel

router = APIRouter(prefix="/api/tasks", tags=["tasks"])

@router.post("/", response_model=Task)
def create_task(
    task: TaskCreate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    # Check if user exists
    assignee = db.query(UserModel).filter(UserModel.id == task.assignee_id).first()
    if not assignee:
        raise HTTPException(status_code=404, detail="Assignee not found")
    
    db_task = TaskModel(
        title=task.title,
        description=task.description,
        status=task.status,
        due_date=task.due_date,
        assignee_id=task.assignee_id,
        creator_id=current_user.id
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    
    # Reload with relationships
    db_task = db.query(TaskModel).options(
        joinedload(TaskModel.assignee),
        joinedload(TaskModel.creator)
    ).filter(TaskModel.id == db_task.id).first()
    
    return db_task

@router.get("/", response_model=List[Task])
def read_tasks(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    # Admin can see all tasks, users can only see their own tasks
    query = db.query(TaskModel).options(
        joinedload(TaskModel.assignee),
        joinedload(TaskModel.creator)
    )
    
    if current_user.role.value == "admin":
        tasks = query.offset(skip).limit(limit).all()
    else:
        tasks = query.filter(TaskModel.assignee_id == current_user.id).offset(skip).limit(limit).all()
    return tasks

@router.get("/{task_id}", response_model=Task)
def read_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    db_task = db.query(TaskModel).options(
        joinedload(TaskModel.assignee),
        joinedload(TaskModel.creator)
    ).filter(TaskModel.id == task_id).first()
    
    if db_task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Check if user has permission to view this task
    if current_user.role.value != "admin" and db_task.assignee_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    return db_task

@router.put("/{task_id}", response_model=Task)
def update_task(
    task_id: int,
    task: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_active_user)
):
    db_task = db.query(TaskModel).filter(TaskModel.id == task_id).first()
    if db_task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    
    # Check if user has permission to update this task
    if current_user.role.value != "admin" and db_task.assignee_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    update_data = task.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_task, key, value)
    
    db.commit()
    db.refresh(db_task)
    return db_task