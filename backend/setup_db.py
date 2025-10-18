from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import settings
from app.models.base import Base
from app.models.user import User
from app.models.security import UserRole
from app.services.auth import get_password_hash

# Create database engine
engine = create_engine(settings.SQLALCHEMY_DATABASE_URI)

# Create all tables
Base.metadata.create_all(bind=engine)

# Create session
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

# Create admin user if it doesn't exist
admin_user = db.query(User).filter(User.email == "admin@topworx.com").first()
if not admin_user:
    admin_user = User(
        email="admin@topworx.com",
        username="admin",
        full_name="System Administrator",
        hashed_password=get_password_hash("Admin123!"),
        role=UserRole.ADMIN,
        is_active=True,
        is_superuser=True
    )
    db.add(admin_user)
    db.commit()
    print("Admin user created successfully!")
else:
    print("Admin user already exists.") 