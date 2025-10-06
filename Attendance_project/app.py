# app.py
import sqlite3
import pandas as pd
from flask import Flask, request, jsonify, g
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

DATABASE = 'database.db'

def get_db():
    db = getattr(g, '_database', None)
    if db is None:
        db = g._database = sqlite3.connect(DATABASE)
        db.row_factory = sqlite3.Row
    return db

@app.teardown_appcontext
def close_connection(exception):
    db = getattr(g, '_database', None)
    if db is not None:
        db.close()

@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    db = get_db()
    user = db.execute("SELECT * FROM users WHERE username = ?", (username,)).fetchone()
    if user and user['password'] == password:
        return jsonify({
            "message": "Login successful!",
            "user": {"username": user['username'], "role": user['role'], "full_name": user['full_name']}
        }), 200
    return jsonify({"message": "Invalid username or password"}), 401

@app.route("/upload_csv", methods=["POST"])
def upload_csv():
    file = request.files.get("file")
    division = request.form.get("division")
    if not file or not division:
        return jsonify({"message": "File or division missing"}), 400
    df = pd.read_csv(file)
    df.columns = df.columns.str.strip().str.lower()
    db = get_db()
    for _, row in df.iterrows():
        db.execute(
            "INSERT OR REPLACE INTO students (roll, student_id, name, division) VALUES (?, ?, ?, ?)",
            (str(row.get("roll no")).strip(), str(row.get("student id")).strip(), str(row.get("name")).strip(), division)
        )
    db.commit()
    return jsonify({"message": f"Students for Division {division} uploaded successfully"})

@app.route("/get_students", methods=["GET"])
def get_students():
    division = request.args.get('division')
    cursor = get_db().cursor()
    query = "SELECT roll, student_id, name, division FROM students"
    params = []
    if division:
        query += " WHERE division = ?"
        params.append(division)
    cursor.execute(query, params)
    students = [dict(row) for row in cursor.fetchall()]
    return jsonify({"students": students})

@app.route('/save_attendance', methods=['POST'])
def save_attendance():
    data = request.get_json()
    students_data = data.get("students", [])
    db = get_db()
    for student in students_data:
        db.execute(
            "INSERT INTO attendance (student_roll, date, time, subject, status) VALUES (?, ?, ?, ?, ?)",
            (student['roll'], data['date'], data['time'], data['subject'], student['status'])
        )
    db.commit()
    return jsonify({"message": "Attendance saved to database successfully"}), 200

@app.route('/get_attendance_records', methods=['GET'])
def get_attendance_records():
    cursor = get_db().cursor()
    cursor.execute("""
        SELECT a.date, a.time, a.subject, a.status, s.roll, s.student_id, s.name, s.division
        FROM attendance a JOIN students s ON a.student_roll = s.roll
        ORDER BY a.date DESC, a.time DESC
    """)
    records = [dict(row) for row in cursor.fetchall()]
    return jsonify(records)

@app.route('/api/teachers', methods=['GET'])
def get_teachers():
    cursor = get_db().cursor()
    cursor.execute("SELECT id, username, full_name FROM users WHERE role = 'teacher'")
    teachers = [dict(row) for row in cursor.fetchall()]
    return jsonify(teachers)

@app.route('/api/subjects', methods=['GET', 'POST'])
def handle_subjects():
    db = get_db()
    if request.method == 'POST':
        data = request.get_json()
        db.execute("INSERT INTO subjects (name, type) VALUES (?, ?)",(data['name'], data['type']))
        db.commit()
        return jsonify({"message": "Subject added successfully"}), 201
    else:
        cursor = db.cursor()
        cursor.execute("SELECT id, name, type FROM subjects")
        subjects = [dict(row) for row in cursor.fetchall()]
        return jsonify(subjects)

@app.route('/api/subject_assignments', methods=['POST'])
def assign_subject():
    data = request.get_json()
    db = get_db()
    db.execute(
        "INSERT OR IGNORE INTO subject_assignments (teacher_id, subject_id) VALUES (?, ?)",
        (data['teacher_id'], data['subject_id'])
    )
    db.commit()
    return jsonify({"message": "Subject assigned successfully"}), 201

@app.route('/api/teacher_subjects/<username>', methods=['GET'])
def get_teacher_subjects(username):
    cursor = get_db().cursor()
    cursor.execute("""
        SELECT s.id, s.name, s.type
        FROM subjects s
        JOIN subject_assignments sa ON s.id = sa.subject_id
        JOIN users u ON u.id = sa.teacher_id
        WHERE u.username = ?
    """, (username,))
    subjects = [dict(row) for row in cursor.fetchall()]
    return jsonify(subjects)

if __name__ == '__main__':
    app.run(debug=True)