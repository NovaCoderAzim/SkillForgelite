import os
from sqlalchemy.orm import Session
from database import SessionLocal, engine, Base
import models
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def reset_database():
    from sqlalchemy import text
    
    print("🗑️ Dropping all tables (with CASCADE)...")
    with engine.connect() as conn:
        conn.execute(text("DROP SCHEMA public CASCADE;"))
        conn.execute(text("CREATE SCHEMA public;"))
        conn.commit()
    
    print("🏗️ Creating all tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        print("🌱 Seeding default data...")
        
        # 1. Create Instructor
        instructor = models.User(
            full_name="Admin Instructor",
            email="instructor@skillforge.com",
            hashed_password=pwd_context.hash("admin123"),
            role="instructor"
        )
        db.add(instructor)
        
        # 2. Create Student
        student = models.User(
            full_name="Alex Student",
            email="student@skillforge.com",
            hashed_password=pwd_context.hash("student123"),
            role="student"
        )
        db.add(student)
        
        db.commit()
        db.refresh(instructor)
        db.refresh(student)
        
        # 3. Create a Sample Course
        course = models.Course(
            title="Modern Web Development (Lite)",
            description="Learn HTML, CSS, and JS in a streamlined environment. No bloat, just code.",
            price=0,
            instructor_id=instructor.id,
            is_published=True
        )
        db.add(course)
        db.commit()
        db.refresh(course)
        
        # 4. Add a Module
        module = models.Module(
            title="Getting Started",
            order=1,
            course_id=course.id
        )
        db.add(module)
        db.commit()
        db.refresh(module)
        
        # 5. Add some Content
        video = models.ContentItem(
            title="Welcome to the Lite Version",
            type="video",
            content="https://www.youtube.com/embed/dQw4w9WgXcQ", # Classic rickroll for placeholder
            order=1,
            duration=3,
            is_mandatory=True,
            module_id=module.id
        )
        note = models.ContentItem(
            title="Course Syllabus",
            type="note",
            content="https://docs.google.com/document/d/12345/edit",
            order=2,
            duration=5,
            is_mandatory=False,
            module_id=module.id
        )
        db.add(video)
        db.add(note)
        
        db.commit()
        print("✅ Database reset and seeded successfully!")
        print(f"👤 Instructor: instructor@skillforge.com / admin123")
        print(f"👤 Student: student@skillforge.com / student123")
        
    except Exception as e:
        print(f"❌ Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    reset_database()
