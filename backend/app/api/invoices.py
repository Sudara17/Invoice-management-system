from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session
from app.api.deps import get_db_session
from app.repositories.invoice_repository import InvoiceRepository
from app.services.invoice_service import InvoiceService
from app.schemas.invoice_schema import InvoiceListResponse, InvoiceDetail
from sqlalchemy import func
from app.models.invoice import Invoice
from app.core.config import settings
from pathlib import Path
import shutil

router = APIRouter()


@router.get("", response_model=InvoiceListResponse)
def list_invoices(
    db: Session = Depends(get_db_session),
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1),
    search: str | None = None,
    status: str | None = None,
    start_date: str | None = None,
    end_date: str | None = None,
    customer_id: str | None = None,
    gstin_id: str | None = None,
    sort_by: str = "invoice_date",
    sort_dir: str = "desc",
):
    return InvoiceService.list_invoices(
        db,
        page=page,
        per_page=per_page,
        search=search,
        status=status,
        start_date=start_date,
        end_date=end_date,
        customer_id=customer_id,
        gstin_id=gstin_id,
        sort_by=sort_by,
        sort_dir=sort_dir,
    )


@router.get("/next-number")
def next_invoice_number(db: Session = Depends(get_db_session)):
    s = db.query(func.count(Invoice.id)).scalar()
    from app.models.invoice_setting import InvoiceSetting

    settings = db.query(InvoiceSetting).first()
    prefix = settings.invoice_prefix if settings and settings.invoice_prefix else "INV"
    year = str(func.to_char(func.current_date(), 'YYYY')) if False else __import__("datetime").datetime.utcnow().year
    count_q = db.query(func.count(Invoice.id)).filter(func.extract('year', Invoice.invoice_date) == year)
    try:
        count = int(db.execute(count_q.statement).scalar_one())
    except Exception:
        count = 0

    running = (settings.starting_invoice_number if settings and settings.starting_invoice_number else 1) + count
    number = f"{prefix}-{year}-{str(running).zfill(4)}"
    return {"invoice_number": number}


@router.get("/{invoice_id}", response_model=InvoiceDetail)
def get_invoice(invoice_id: str, db: Session = Depends(get_db_session)):
    inv = InvoiceService.get_invoice(db, invoice_id)
    if not inv:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return inv


@router.put("/{invoice_id}", response_model=dict)
def update_invoice(invoice_id: str, payload: dict, db: Session = Depends(get_db_session)):
    inv = InvoiceService.update_invoice(db, invoice_id, payload)
    return {"id": str(inv.id)}


@router.post("/{invoice_id}/logo", response_model=dict)
def upload_invoice_logo(invoice_id: str, file: UploadFile = File(...), db: Session = Depends(get_db_session)):
    if file.content_type not in {"image/png", "image/jpeg", "image/jpg", "image/svg+xml"}:
        raise HTTPException(status_code=400, detail="Unsupported logo format")
    contents = file.file.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Logo size must be <= 5 MB")

    inv = InvoiceRepository.get_invoice(db, invoice_id)
    if not inv:
        raise HTTPException(status_code=404, detail="Invoice not found")

    upload_dir = Path(settings.UPLOAD_DIRECTORY) / "logos"
    upload_dir.mkdir(parents=True, exist_ok=True)
    filename = f"invoice-{invoice_id}-logo{Path(file.filename).suffix}"
    destination = upload_dir / filename
    with destination.open("wb") as out_file:
        out_file.write(contents)

    InvoiceRepository.upsert_branding(db, inv, {"logo_path": f"/uploads/logos/{filename}"})
    return {"logo_path": f"/uploads/logos/{filename}"}


@router.patch("/{invoice_id}/branding", response_model=dict)
def update_invoice_branding(invoice_id: str, payload: dict, db: Session = Depends(get_db_session)):
    if payload.get("strip_color") and not isinstance(payload["strip_color"], str):
        raise HTTPException(status_code=400, detail="Invalid strip color")
    inv = InvoiceRepository.get_invoice(db, invoice_id)
    if not inv:
        raise HTTPException(status_code=404, detail="Invoice not found")
    branding = InvoiceRepository.upsert_branding(db, inv, payload)
    return {"strip_color": branding.strip_color, "text_color": branding.text_color, "background_color": branding.background_color, "logo_path": branding.logo_path}


@router.delete("/{invoice_id}")
def delete_invoice(invoice_id: str, db: Session = Depends(get_db_session)):
    ok = InvoiceService.delete_invoice(db, invoice_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return {"message": "deleted"}


@router.post("", response_model=dict)
def create_invoice(payload: dict, db: Session = Depends(get_db_session)):
    inv = InvoiceService.create_invoice(db, payload)
    return {"id": str(inv.id)}
