from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

import models
import schemas
import database
from database import engine


# --------------------------------------------------
# Create database tables if they don't exist
# --------------------------------------------------



# --------------------------------------------------
# Create FastAPI application
# --------------------------------------------------

app = FastAPI(
    title="Task Management API",
    description="Backend API for the Docker full-stack task management project",
    version="1.0.0"
)


# --------------------------------------------------
# CORS
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# Health check
# --------------------------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "UP"
    }


# --------------------------------------------------
# GET all tasks
# --------------------------------------------------

@app.get(
    "/api/tasks",
    response_model=List[schemas.TaskResponse]
)
def get_tasks(
    db: Session = Depends(database.get_db)
):
    return db.query(models.Task).all()


# --------------------------------------------------
# CREATE task
# --------------------------------------------------

@app.post(
    "/api/tasks",
    response_model=schemas.TaskResponse,
    status_code=status.HTTP_201_CREATED
)
def create_task(
    task: schemas.TaskCreate,
    db: Session = Depends(database.get_db)
):
    db_task = models.Task(
        title=task.title,
        description=task.description,
        status=task.status
    )

    db.add(db_task)
    db.commit()
    db.refresh(db_task)

    return db_task


# --------------------------------------------------
# GET single task
# --------------------------------------------------

@app.get(
    "/api/tasks/{task_id}",
    response_model=schemas.TaskResponse
)
def get_task(
    task_id: int,
    db: Session = Depends(database.get_db)
):
    task = (
        db.query(models.Task)
        .filter(models.Task.id == task_id)
        .first()
    )

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    return task


# --------------------------------------------------
# UPDATE task
# --------------------------------------------------

@app.put(
    "/api/tasks/{task_id}",
    response_model=schemas.TaskResponse
)
def update_task(
    task_id: int,
    task_update: schemas.TaskUpdate,
    db: Session = Depends(database.get_db)
):
    db_task = (
        db.query(models.Task)
        .filter(models.Task.id == task_id)
        .first()
    )

    if not db_task:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    update_data = task_update.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(db_task, key, value)

    db.commit()
    db.refresh(db_task)

    return db_task


# --------------------------------------------------
# DELETE task
# --------------------------------------------------

@app.delete(
    "/api/tasks/{task_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_task(
    task_id: int,
    db: Session = Depends(database.get_db)
):
    db_task = (
        db.query(models.Task)
        .filter(models.Task.id == task_id)
        .first()
    )

    if not db_task:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    db.delete(db_task)
    db.commit()

    return None