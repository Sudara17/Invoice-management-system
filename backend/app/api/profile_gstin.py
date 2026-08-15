from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db_session
from app.models.business_profile import BusinessProfile
from app.models.gstin import GSTIN
from app.schemas.profile_gstin_schema import ProfileResponse, ProfileUpdate, GSTINResponse, GSTINCreateUpdate
import uuid

router = APIRouter()

def get_or_create_default_profile(db: Session) -> BusinessProfile:
    bp = db.query(BusinessProfile).first()
    if not bp:
        bp = BusinessProfile(
            business_name="My Company",
            email="admin@mycompany.com"
        )
        db.add(bp)
        db.commit()
        db.refresh(bp)
    return bp


@router.get("/profile", response_model=ProfileResponse)
def get_profile(db: Session = Depends(get_db_session)):
    bp = get_or_create_default_profile(db)
    return bp


@router.put("/profile", response_model=ProfileResponse)
def update_profile(profile_in: ProfileUpdate, db: Session = Depends(get_db_session)):
    bp = get_or_create_default_profile(db)
    
    bp.business_name = profile_in.business_name
    bp.address_line_1 = profile_in.address_line_1
    if hasattr(profile_in, 'address_line_2'): bp.address_line_2 = profile_in.address_line_2
    if hasattr(profile_in, 'city'): bp.city = profile_in.city
    if hasattr(profile_in, 'state'): bp.state = profile_in.state
    if hasattr(profile_in, 'country'): bp.country = profile_in.country
    if hasattr(profile_in, 'zip_code'): bp.zip_code = profile_in.zip_code
    if hasattr(profile_in, 'cin_number'): bp.cin_number = getattr(profile_in, 'cin_number', None)
    
    bp.pan_number = profile_in.pan_number
    bp.email = profile_in.email
    bp.contact_first_name = profile_in.contact_first_name
    bp.contact_last_name = profile_in.contact_last_name
    bp.mobile_country_code = profile_in.mobile_country_code
    bp.mobile_number = profile_in.mobile_number
    
    db.commit()
    db.refresh(bp)
    return bp


@router.post("/gstins", response_model=GSTINResponse)
def create_gstin(gstin_in: GSTINCreateUpdate, db: Session = Depends(get_db_session)):
    bp = get_or_create_default_profile(db)
    
    new_gstin = GSTIN(
        business_profile_id=bp.id,
        gstin=gstin_in.gstin,
        display_name=gstin_in.display_name
    )
    db.add(new_gstin)
    try:
        db.commit()
        db.refresh(new_gstin)
    except Exception as e:
        db.rollback()
        from sqlalchemy.exc import IntegrityError
        if isinstance(e, IntegrityError):
            raise HTTPException(status_code=400, detail="GSTIN already exists.")
        raise HTTPException(status_code=400, detail="GSTIN might already exist or validation failed.")
    return new_gstin


@router.put("/gstins/{gstin_id}", response_model=GSTINResponse)
def update_gstin(gstin_id: str, gstin_in: GSTINCreateUpdate, db: Session = Depends(get_db_session)):
    try:
        g_id = uuid.UUID(gstin_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid GSTIN ID format")

    g = db.get(GSTIN, g_id)
    if not g:
        raise HTTPException(status_code=404, detail="GSTIN not found")
        
    g.gstin = gstin_in.gstin
    g.display_name = gstin_in.display_name
    
    try:
        db.commit()
        db.refresh(g)
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail="Update failed, GSTIN might already exist.")
    return g


@router.delete("/gstins/{gstin_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_gstin(gstin_id: str, db: Session = Depends(get_db_session)):
    try:
        g_id = uuid.UUID(gstin_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid GSTIN ID format")

    g = db.get(GSTIN, g_id)
    if not g:
        raise HTTPException(status_code=404, detail="GSTIN not found")
        
    db.delete(g)
    db.commit()
    return None
