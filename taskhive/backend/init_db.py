import asyncio
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app.models import Base, User, UserRole
from app.services.auth import get_password_hash

def create_default_users():
    db = SessionLocal()
    try:
        # Check if admin user already exists
        admin_user = db.query(User).filter(User.username == "admin").first()
        if not admin_user:
            admin_user = User(
                username="admin",
                email="admin@taskhive.com",
                full_name="Admin User",
                hashed_password=get_password_hash("admin123"),
                role=UserRole.ADMIN,
                is_active=True
            )
            db.add(admin_user)
            print("Created admin user: admin / admin123")
        else:
            print("Admin user already exists.")

        # Check if regular user already exists
        regular_user = db.query(User).filter(User.username == "user").first()
        if not regular_user:
            regular_user = User(
                username="user",
                email="user@taskhive.com",
                full_name="Regular User",
                hashed_password=get_password_hash("user123"),
                role=UserRole.USER,
                is_active=True
            )
            db.add(regular_user)
            print("Created regular user: user / user123")
        else:
            print("Regular user already exists.")

        db.commit()
    finally:
        db.close()

if __name__ == "__main__":
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("Database tables created.")
    
    print("Creating default users...")
    create_default_users()
    print("Initialization complete.")