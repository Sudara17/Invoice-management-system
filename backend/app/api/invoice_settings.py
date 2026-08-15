from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.api.deps import get_db_session
from app.models.gstin import GSTIN
from app.models.bank_detail import BankDetail
from app.schemas.invoice_setting_schema import CINUpdate, BankDetailsUpdate, BankDetailsResponse, BrandingUpdate, BrandingResponse
import uuid
from fastapi import UploadFile, File
from pathlib import Path
from app.core.config import settings

router = APIRouter()

@router.get("/cin/{gstin_id}")
def get_cin(gstin_id: str, db: Session = Depends(get_db_session)):
    try:
        g_id = uuid.UUID(gstin_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid GSTIN ID format")

    g = db.get(GSTIN, g_id)
    if not g:
        raise HTTPException(status_code=404, detail="GSTIN not found")

    return {"cin_number": g.cin_number or ""}

@router.put("/cin/{gstin_id}")
def update_cin(gstin_id: str, cin_in: CINUpdate, db: Session = Depends(get_db_session)):
    try:
        g_id = uuid.UUID(gstin_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid GSTIN ID format")

    g = db.get(GSTIN, g_id)
    if not g:
        raise HTTPException(status_code=404, detail="GSTIN not found")

    g.cin_number = cin_in.cin_number
    db.commit()
    return {"message": "CIN updated successfully", "cin_number": g.cin_number}

@router.get("/bank-details/{gstin_id}")
def get_bank_details(gstin_id: str, db: Session = Depends(get_db_session)):
    try:
        g_id = uuid.UUID(gstin_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid GSTIN ID format")

    g = db.get(GSTIN, g_id)
    if not g:
        raise HTTPException(status_code=404, detail="GSTIN not found")

    # Get bank detail associated with this GSTIN
    bank = db.query(BankDetail).filter(BankDetail.gstin_id == g_id).first()
    if not bank:
        return {}

    return {
        "id": str(bank.id),
        "account_number": bank.account_number,
        "ifsc_code": bank.ifsc_code,
        "bank_name": bank.bank_name,
        "branch_name": bank.branch_name,
        "show_in_sales_invoice": bank.show_in_sales_invoice,
        "show_in_proforma_invoice": bank.show_in_proforma_invoice
    }

@router.put("/bank-details/{gstin_id}", response_model=BankDetailsResponse)
def update_bank_details(gstin_id: str, bank_in: BankDetailsUpdate, db: Session = Depends(get_db_session)):
    try:
        g_id = uuid.UUID(gstin_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid GSTIN ID format")

    g = db.get(GSTIN, g_id)
    if not g:
        raise HTTPException(status_code=404, detail="GSTIN not found")

    bank = db.query(BankDetail).filter(BankDetail.gstin_id == g_id).first()
    
    if bank:
        # Update existing
        bank.account_number = bank_in.account_number
        bank.ifsc_code = bank_in.ifsc_code
        bank.bank_name = bank_in.bank_name
        bank.branch_name = bank_in.branch_name
        bank.show_in_sales_invoice = bank_in.show_in_sales_invoice
        bank.show_in_proforma_invoice = bank_in.show_in_proforma_invoice
    else:
        # Create new
        # Must link it to the GSTIN's business profile for back-compat
        bp_id = g.business_profile_id
        
        bank = BankDetail(
            business_profile_id=bp_id,
            gstin_id=g_id,
            account_number=bank_in.account_number,
            ifsc_code=bank_in.ifsc_code,
            bank_name=bank_in.bank_name,
            branch_name=bank_in.branch_name,
            account_holder=g.business_profile.business_name, # Default back-compat
            show_in_sales_invoice=bank_in.show_in_sales_invoice,
            show_in_proforma_invoice=bank_in.show_in_proforma_invoice
        )
        db.add(bank)

    db.commit()
    db.refresh(bank)
    
    return {
        "id": str(bank.id),
        "account_number": bank.account_number,
        "ifsc_code": bank.ifsc_code,
        "bank_name": bank.bank_name,
        "branch_name": bank.branch_name,
        "show_in_sales_invoice": bank.show_in_sales_invoice,
        "show_in_proforma_invoice": bank.show_in_proforma_invoice
    }

@router.get("/branding/{gstin_id}")
def get_branding(gstin_id: str, db: Session = Depends(get_db_session)):
    try:
        g_id = uuid.UUID(gstin_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid GSTIN ID format")

    g = db.get(GSTIN, g_id)
    if not g:
        raise HTTPException(status_code=404, detail="GSTIN not found")

    return {
        "gstin_id": str(g.id),
        "logo_path": g.logo_path or "",
        "strip_color": g.strip_color or "#0f172a"
    }

@router.put("/branding/{gstin_id}")
def update_branding(gstin_id: str, branding_in: BrandingUpdate, db: Session = Depends(get_db_session)):
    try:
        g_id = uuid.UUID(gstin_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid GSTIN ID format")

    g = db.get(GSTIN, g_id)
    if not g:
        raise HTTPException(status_code=404, detail="GSTIN not found")

    if branding_in.strip_color is not None:
        g.strip_color = branding_in.strip_color
    if branding_in.logo_path is not None:
        g.logo_path = branding_in.logo_path
        
    db.commit()
    return {"message": "Branding updated successfully"}

@router.post("/logo/{gstin_id}")
def upload_gstin_logo(gstin_id: str, file: UploadFile = File(...), db: Session = Depends(get_db_session)):
    if file.content_type not in {"image/png", "image/jpeg", "image/jpg", "image/webp", "image/svg+xml"}:
        raise HTTPException(status_code=400, detail="Unsupported logo format")
    contents = file.file.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Logo size must be <= 5 MB")

    try:
        g_id = uuid.UUID(gstin_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid GSTIN ID format")

    g = db.get(GSTIN, g_id)
    if not g:
        raise HTTPException(status_code=404, detail="GSTIN not found")

    upload_dir = Path(settings.UPLOAD_DIRECTORY) / "logos"
    upload_dir.mkdir(parents=True, exist_ok=True)
    filename = f"gstin-{g_id}-logo{Path(file.filename).suffix}"
    destination = upload_dir / filename
    with destination.open("wb") as out_file:
        out_file.write(contents)

    g.logo_path = f"/uploads/logos/{filename}"
    db.commit()
    return {"logo_path": f"/uploads/logos/{filename}"}
