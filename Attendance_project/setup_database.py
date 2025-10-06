# setup_database.py
import sqlite3

DB_NAME = 'database.db'
connection = sqlite3.connect(DB_NAME)
cursor = connection.cursor()

print("Initializing database...")

# Drop old tables for a clean setup
cursor.execute("DROP TABLE IF EXISTS attendance;")
cursor.execute("DROP TABLE IF EXISTS subject_assignments;")
cursor.execute("DROP TABLE IF EXISTS subjects;")
cursor.execute("DROP TABLE IF EXISTS users;")
cursor.execute("DROP TABLE IF EXISTS students;")

# Create users table with a plain 'password' column
cursor.execute("""
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL,
    full_name TEXT
);
""")

# Create subjects table
cursor.execute("""
CREATE TABLE subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL DEFAULT 'lecture'
);
""")

# Create subject_assignments junction table
cursor.execute("""
CREATE TABLE subject_assignments (
    teacher_id INTEGER,
    subject_id INTEGER,
    FOREIGN KEY (teacher_id) REFERENCES users (id),
    FOREIGN KEY (subject_id) REFERENCES subjects (id),
    PRIMARY KEY (teacher_id, subject_id)
);
""")

# Create students table to include division
cursor.execute("""
CREATE TABLE students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    roll TEXT NOT NULL UNIQUE,
    student_id TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    division TEXT
);
""")

# Create attendance table
cursor.execute("""
CREATE TABLE attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_roll TEXT,
    date TEXT NOT NULL,
    time TEXT,
    subject TEXT NOT NULL,
    status TEXT NOT NULL,
    FOREIGN KEY (student_roll) REFERENCES students (roll)
);
""")

print("Adding default users with plain text passwords...")
default_users = [
    ('admin', 'admin123', 'admin', 'Administrator'),
    ('teacher', 'teacher123', 'teacher', 'Mr. Smith'),
    ('class_teacher', 'class123', 'class_teacher', 'Mr. Raj')
]
cursor.executemany("INSERT INTO users (username, password, role, full_name) VALUES (?, ?, ?, ?)", default_users)

connection.commit()
connection.close()
print(f"Database '{DB_NAME}' has been successfully set up.")