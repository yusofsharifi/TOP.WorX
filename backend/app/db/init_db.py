from sqlalchemy.orm import Session
from app.db.base_class import Base
from app.core.config import settings
from app.models.security import UserRole
from app.models.user import User
from app.services.auth import get_password_hash

def init_db(db: Session) -> None:
    """Initialize the database with default data."""
    try:
        # Create all tables
        Base.metadata.create_all(bind=db.get_bind())
        
        # Add default data here if needed
        # Example:
        # if not db.query(models.User).filter(models.User.email == settings.FIRST_SUPERUSER).first():
        #     user = models.User(
        #         email=settings.FIRST_SUPERUSER,
        #         is_superuser=True,
        #     )
        #     user.set_password(settings.FIRST_SUPERUSER_PASSWORD)
        #     db.add(user)
        #     db.commit()
        
        # Create default admin user
        admin = db.query(User).filter(User.email == "admin@topworx.com").first()
        if not admin:
            admin = User(
                username="admin",
                email="admin@topworx.com",
                full_name="System Administrator",
                hashed_password=get_password_hash("admin123!@#"),
                role=UserRole.ADMIN,
                is_active=True,
                is_superuser=True
            )
            db.add(admin)
            db.commit()
            db.refresh(admin)
            print("Created admin user: admin@topworx.com")
        
    except Exception as e:
        print(f"Error initializing database: {str(e)}")
        raise 