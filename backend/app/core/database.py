import logging
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import motor.motor_asyncio
import redis
from app.core.config import settings

logger = logging.getLogger(__name__)

# --- PostgreSQL Setup ---
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- MongoDB Setup ---
mongo_client = None
mongo_db = None

try:
    mongo_client = motor.motor_asyncio.AsyncIOMotorClient(settings.MONGO_DETAILS)
    mongo_db = mongo_client[settings.MONGO_DATABASE]
except Exception as e:
    logger.error(f"Error connecting to MongoDB: {e}")

def get_mongo_db():
    return mongo_db

# --- Redis Setup ---
redis_client = None
try:
    redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)
except Exception as e:
    logger.error(f"Error connecting to Redis: {e}")

def get_redis():
    return redis_client
