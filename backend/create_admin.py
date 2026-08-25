from app.database.database import SessionLocal
from app.models.user import User
from app.core.security import hash_password


db = SessionLocal()


email = "sirine.sz@kinda.com"
password = "Admin123"


existing_admin = (
    db.query(User)
    .filter(User.email == email)
    .first()
)


if existing_admin:
    print("Admin already exists.")

else:
    admin = User(
        first_name="KINDA",
        last_name="Admin",
        email=email,
        phone="+96170123456",
        city="Beirut",
        age=25,
        type="admin",
        password_hash=hash_password(password),
    )

    db.add(admin)
    db.commit()

    print("Admin created successfully.")
    print(f"Email: {email}")
    print(f"Password: {password}")


db.close()