-- SKILLFORGE LITE - Version 1.0 DDL

-- 1. CORE IDENTITY
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(50),
    full_name VARCHAR(255) NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'Active' NOT NULL,
    temp_password VARCHAR(255)
);

-- 2. COURSE STRUCTURE
CREATE TABLE courses (
    id INTEGER PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price INTEGER DEFAULT 0 NOT NULL,
    image_url VARCHAR(255),
    is_published BOOLEAN DEFAULT FALSE NOT NULL,
    is_finalized BOOLEAN DEFAULT FALSE NOT NULL,
    instructor_id INTEGER NOT NULL,
    FOREIGN KEY (instructor_id) REFERENCES users(id)
);

CREATE TABLE modules (
    id INTEGER PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    "order" INTEGER NOT NULL,
    course_id INTEGER NOT NULL,
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

CREATE TABLE content_items (
    id INTEGER PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    content TEXT,
    duration INTEGER,
    is_mandatory BOOLEAN DEFAULT TRUE NOT NULL,
    "order" INTEGER NOT NULL,
    module_id INTEGER NOT NULL,
    FOREIGN KEY (module_id) REFERENCES modules(id)
);

-- 3. STUDENT ACCESS & PROGRESS
CREATE TABLE enrollments (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    course_id INTEGER NOT NULL,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    enrollment_type VARCHAR(50) NOT NULL,
    expiry_date TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

CREATE TABLE lesson_progress (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    content_item_id INTEGER NOT NULL,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (content_item_id) REFERENCES content_items(id)
);

-- 4. LIVE SESSIONS (Jitsi Meet Integration)
CREATE TABLE meetings (
    id INTEGER PRIMARY KEY,
    course_id INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    agenda TEXT,
    start_time TIMESTAMP NOT NULL,
    duration_minutes INTEGER NOT NULL,
    link VARCHAR(255),
    instructor_id INTEGER NOT NULL,
    FOREIGN KEY (course_id) REFERENCES courses(id),
    FOREIGN KEY (instructor_id) REFERENCES users(id)
);