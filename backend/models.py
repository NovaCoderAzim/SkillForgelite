from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, DateTime, Text, JSON
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    phone_number = Column(String, nullable=True)
    full_name = Column(String)
    hashed_password = Column(String)
    role = Column(String) 
    status = Column(String, default="Active")
    temp_password = Column(String, nullable=True)
    
    enrollments = relationship("Enrollment", back_populates="student")
    meetings = relationship("Meeting", back_populates="instructor")

class Course(Base):
    __tablename__ = "courses"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    description = Column(String)
    price = Column(Integer)
    image_url = Column(String, nullable=True)
    is_published = Column(Boolean, default=False)
    is_finalized = Column(Boolean, default=False)
    instructor_id = Column(Integer, ForeignKey("users.id"))
    
    modules = relationship("Module", back_populates="course")
    enrollments = relationship("Enrollment", back_populates="course")
    meetings = relationship("Meeting", back_populates="course", cascade="all, delete-orphan")

class Module(Base):
    __tablename__ = "modules"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    order = Column(Integer)
    course_id = Column(Integer, ForeignKey("courses.id"))
    
    course = relationship("Course", back_populates="modules")
    items = relationship("ContentItem", back_populates="module")

class ContentItem(Base):
    __tablename__ = "content_items"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    type = Column(String) 
    content = Column(String, nullable=True) 
    duration = Column(Integer, nullable=True)
    is_mandatory = Column(Boolean, default=False)
    order = Column(Integer)
    module_id = Column(Integer, ForeignKey("modules.id"))
    
    module = relationship("Module", back_populates="items")

class Enrollment(Base):
    __tablename__ = "enrollments"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    course_id = Column(Integer, ForeignKey("courses.id"))
    enrolled_at = Column(DateTime, default=datetime.utcnow)
    
    enrollment_type = Column(String, default="paid") 
    expiry_date = Column(DateTime, nullable=True)    
    
    student = relationship("User", back_populates="enrollments") 
    course = relationship("Course", back_populates="enrollments") 

class LessonProgress(Base):
    __tablename__ = "lesson_progress"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    content_item_id = Column(Integer, ForeignKey("content_items.id"))
    completed_at = Column(DateTime, default=datetime.utcnow)

class Meeting(Base):
    __tablename__ = "meetings"
    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id")) # Map to course
    title = Column(String)
    agenda = Column(Text, nullable=True) # Full agenda
    start_time = Column(DateTime) # Start
    duration_minutes = Column(Integer, default=60) # Duration
    link = Column(String, nullable=True) # Join link
    instructor_id = Column(Integer, ForeignKey("users.id"))
    
    instructor = relationship("User", back_populates="meetings")
    course = relationship("Course", back_populates="meetings")