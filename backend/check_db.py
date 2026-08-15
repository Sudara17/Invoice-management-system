import os
import sys
from dotenv import load_dotenv

# load envs
load_dotenv()

try:
    from sqlalchemy import create_engine, inspect, text
    from app.core.config import settings

    engine = create_engine(settings.DATABASE_URL)
    with engine.connect() as conn:
        print("DATABASE CONNECTION:\nPASS")
        
        print("\nALEMBIC CURRENT:")
        try:
            result = conn.execute(text("SELECT version_num FROM alembic_version"))
            versions = [row[0] for row in result]
            print(f"{', '.join(versions) if versions else 'Empty'}")
        except Exception as e:
            print(f"Table does not exist or error: {e}")
            
        print("\nDATABASE TABLES:")
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        print(f"{', '.join(tables)}")
except Exception as e:
    print(f"DATABASE CONNECTION:\nFAIL ({type(e).__name__})")
    print(e)
