from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

from database import SessionLocal
from auth.dependencies import require_role
from models.topic import Topic
from models.unit import Unit

from schemas.topic_schema import TopicCreate, TopicResponse

router = APIRouter()


# ===============================
# DB Dependency
# ===============================
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ===============================
# CREATE TOPIC UNDER UNIT
# ===============================
@router.post("/units/{unit_id}/topics", response_model=TopicResponse)
def create_topic(
    unit_id: int,
    topic: TopicCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_role("teacher"))
):
    unit = db.query(Unit).filter(Unit.id == unit_id).first()

    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")

    name = topic.name.strip()

    if not name:
        raise HTTPException(status_code=400, detail="Topic name cannot be empty")

    # Unique per unit
    existing = db.query(Topic).filter(
        Topic.unit_id == unit_id,
        func.lower(Topic.name) == name.lower()
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="Topic already exists in this unit")

    new_topic = Topic(
        name=name,
        unit_id=unit_id
    )

    db.add(new_topic)
    db.commit()
    db.refresh(new_topic)

    return new_topic


# ===============================
# GET TOPICS BY UNIT
# ===============================
@router.get("/units/{unit_id}/topics", response_model=List[TopicResponse])
def get_topics_by_unit(
    unit_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(require_role("teacher"))
):
    unit = db.query(Unit).filter(Unit.id == unit_id).first()

    if not unit:
        raise HTTPException(status_code=404, detail="Unit not found")

    return db.query(Topic).filter(Topic.unit_id == unit_id).all()


# ===============================
# UPDATE TOPIC
# ===============================
@router.put("/topics/{topic_id}", response_model=TopicResponse)
def update_topic(
    topic_id: int,
    topic: TopicCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_role("teacher"))
):
    db_topic = db.query(Topic).filter(Topic.id == topic_id).first()

    if not db_topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    name = topic.name.strip()

    if not name:
        raise HTTPException(status_code=400, detail="Topic name cannot be empty")

    existing = db.query(Topic).filter(
        Topic.unit_id == db_topic.unit_id,
        func.lower(Topic.name) == name.lower(),
        Topic.id != topic_id
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="Topic already exists in this unit")

    db_topic.name = name
    db.commit()
    db.refresh(db_topic)

    return db_topic


# ===============================
# DELETE TOPIC
# ===============================
@router.delete("/topics/{topic_id}")
def delete_topic(
    topic_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(require_role("teacher"))
):
    db_topic = db.query(Topic).filter(Topic.id == topic_id).first()

    if not db_topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    db.delete(db_topic)
    db.commit()

    return {"message": "Topic deleted successfully"}