from fastapi import Depends
from sqlalchemy.orm import Session
from app.database.session import get_db


get_db_session = get_db
