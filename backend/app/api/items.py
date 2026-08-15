import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_db_session
from app.models.item import Item
from app.schemas.item_schema import ItemCreate, ItemUpdate, ItemResponse

router = APIRouter()

@router.get("", response_model=List[ItemResponse])
def list_items(db: Session = Depends(get_db_session)):
    items = db.query(Item).order_by(Item.created_at.desc()).all()
    return items

@router.post("", response_model=ItemResponse, status_code=status.HTTP_201_CREATED)
def create_item(item_in: ItemCreate, db: Session = Depends(get_db_session)):
    item = Item(
        item_name=item_in.item_name,
        hsn_sac=item_in.hsn_sac,
        gst_percentage=item_in.gst_percentage,
        discount_percentage=item_in.discount_percentage,
        notes=item_in.notes
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.get("/{item_id}", response_model=ItemResponse)
def get_item(item_id: str, db: Session = Depends(get_db_session)):
    try:
        uid = uuid.UUID(item_id)
        item = db.get(Item, uid)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid item ID")
    
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item

@router.put("/{item_id}", response_model=ItemResponse)
def update_item(item_id: str, item_in: ItemUpdate, db: Session = Depends(get_db_session)):
    try:
        uid = uuid.UUID(item_id)
        item = db.get(Item, uid)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid item ID")
    
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
        
    for field, value in item_in.model_dump().items():
        setattr(item, field, value)
        
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_item(item_id: str, db: Session = Depends(get_db_session)):
    try:
        uid = uuid.UUID(item_id)
        item = db.get(Item, uid)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid item ID")
        
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
        
    db.delete(item)
    db.commit()
    return None
