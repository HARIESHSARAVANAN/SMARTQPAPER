from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List

from database import SessionLocal
from auth.dependencies import require_role
from models.unit import Unit
from models.subject import Subject

from schemas.unit_schema import UnitCreate, UnitResponse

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
# CREATE UNIT UNDER SUBJECT
# ===============================
@router.post("/subjects/{subject_id}/units", response_model=UnitResponse)
def create_unit(
    subject_id: int,
    unit: UnitCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher"))
):
    subject = db.query(Subject).filter(Subject.id == subject_id).first()

    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    name = unit.name.strip()

    if not name:
        raise HTTPException(status_code=400, detail="Unit name cannot be empty")

    # Check uniqueness inside subject
    existing = db.query(Unit).filter(
        Unit.subject_id == subject_id,
        func.lower(Unit.name) == name.lower()
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="Unit already exists in this subject")

    # 🔥 AUTO ASSIGN UNIT NUMBER
    last_unit = db.query(Unit).filter(
        Unit.subject_id == subject_id
    ).order_by(Unit.unit_number.desc()).first()

    next_unit_number = 1
    if last_unit:
        next_unit_number = last_unit.unit_number + 1

    new_unit = Unit(
        name=name,
        unit_number=next_unit_number,
        subject_id=subject_id
    )

    db.add(new_unit)
    db.commit()
    db.refresh(new_unit)

    return new_unit


# ===============================
# GET UNITS BY SUBJECT
# ===============================
@router.get("/subjects/{subject_id}/units", response_model=List[UnitResponse])
def get_units_by_subject(
    subject_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher"))
):
    subject = db.query(Subject).filter(Subject.id == subject_id).first()

    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    return db.query(Unit).filter(
        Unit.subject_id == subject_id
    ).order_by(Unit.unit_number.asc()).all()


# ===============================
# UPDATE UNIT
# ===============================
@router.put("/units/{unit_id}", response_model=UnitResponse)
def update_unit(
    unit_id: int,
    unit: UnitCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher"))
):
    db_unit = db.query(Unit).filter(Unit.id == unit_id).first()

    if not db_unit:
        raise HTTPException(status_code=404, detail="Unit not found")

    name = unit.name.strip()

    if not name:
        raise HTTPException(status_code=400, detail="Unit name cannot be empty")

    # Unique check inside same subject
    existing = db.query(Unit).filter(
        Unit.subject_id == db_unit.subject_id,
        func.lower(Unit.name) == name.lower(),
        Unit.id != unit_id
    ).first()

    if existing:
        raise HTTPException(status_code=400, detail="Unit already exists in this subject")

    db_unit.name = name
    db.commit()
    db.refresh(db_unit)

    return db_unit


# ===============================
# DELETE UNIT
# ===============================
@router.delete("/units/{unit_id}")
def delete_unit(
    unit_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("teacher"))
):
    db_unit = db.query(Unit).filter(Unit.id == unit_id).first()

    if not db_unit:
        raise HTTPException(status_code=404, detail="Unit not found")

    db.delete(db_unit)
    db.commit()

    return {"message": "Unit deleted successfully"}