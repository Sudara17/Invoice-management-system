from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.customers import router as customers_router
from app.api.invoice_settings import router as invoice_settings_router
from app.api.invoices import router as invoices_router
from app.api.items import router as items_router
from app.api.lookup import router as lookup_router
from app.api.profile_gstin import router as profile_gstin_router
from app.core.config import settings


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.PROJECT_VERSION,
    description="Invoice Management System API backend",
)


origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
if settings.FRONTEND_URL:
    origins.extend([url.strip() for url in settings.FRONTEND_URL.split(",") if url.strip()])

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


upload_path = Path(settings.UPLOAD_DIRECTORY)
upload_path.mkdir(parents=True, exist_ok=True)

app.mount(
    "/uploads",
    StaticFiles(directory=str(upload_path)),
    name="uploads",
)


@app.get("/healthz")
def health_check() -> dict:
    return {"status": "ok"}


# Register routers
app.include_router(
    invoices_router,
    prefix="/api/invoices",
    tags=["invoices"],
)

app.include_router(
    customers_router,
    prefix="/api/customers",
    tags=["customers"],
)

app.include_router(
    lookup_router,
    prefix="/api",
    tags=["lookup"],
)

app.include_router(
    items_router,
    prefix="/api/items",
    tags=["items"],
)

app.include_router(
    profile_gstin_router,
    prefix="/api/profile-gstin",
    tags=["profile-gstin"],
)

app.include_router(
    invoice_settings_router,
    prefix="/api/invoice-settings",
    tags=["invoice-settings"],
)