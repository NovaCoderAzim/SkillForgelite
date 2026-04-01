import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# 1. Load the environment variables from your .env file
load_dotenv()

# 2. Fetch the PostgreSQL URL from the .env file
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL")

if not SQLALCHEMY_DATABASE_URL:
    raise ValueError("No DATABASE_URL found. Please check your .env file.")

# 3. Create the PostgreSQL engine. 
# Notice we removed connect_args={"check_same_thread": False} because that is ONLY for SQLite.
engine = create_engine(SQLALCHEMY_DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()