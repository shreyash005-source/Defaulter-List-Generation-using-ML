import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

function MarkAttendance() {
  const navigate = useNavigate();
  const location = useLocation();

  // --- 1. GET THE SESSION DETAILS ---
  const students = location.state?.students || [];
  const sessionDetails = location.state?.sessionDetails || { subject: 'Unknown', time: '' };
  // ------------------------------------

  console.log("Students received:", students);

  const [attendance, setAttendance] = useState(
    students.map((s) => ({
      roll: s.roll,
      student_id: s.student_id,
      name: s.name,
      status: "P",
    }))
  );

  const toggleStatus = (roll) => {
    setAttendance((prev) =>
      prev.map((s) =>
        s.roll === roll ? { ...s, status: s.status === "P" ? "A" : "P" } : s
      )
    );
  };

  const handleSubmit = async () => {
    try {
      const response = await axios.post(
        "http://127.0.0.1:5000/save_attendance",
        {
          // --- 2. USE THE DYNAMIC SUBJECT ---
          subject: sessionDetails.subject,
          // ----------------------------------
          date: new Date().toISOString().split("T")[0],
          time: sessionDetails.time,
          students: attendance,
        }
      );

      alert(response.data.message);
      navigate("/dashboard");
      
    } catch (error) {
      console.error(error);
      alert("Failed to save attendance");
    }
  };

  if (students.length === 0) {
    return (
      <div>
        <h1>Mark Attendance</h1>
        <p>No student data found.</p>
        <p>
          Please go back and upload a CSV file with the correct format.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1>Mark Attendance</h1>
      {/* --- 3. DISPLAY THE SESSION DETAILS --- */}
      <h2>Subject: {sessionDetails.subject}</h2>
      <h3>Time: {sessionDetails.time}</h3>
      {/* -------------------------------------- */}
      <table border="1">
        <thead>
          <tr>
            <th>Roll No</th>
            <th>Student ID</th>
            <th>Name</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {attendance.map((student) => (
            <tr key={student.roll}>
              <td>{student.roll}</td>
              <td>{student.student_id}</td>
              <td>{student.name}</td>
              <td>
                <input
                  type="checkbox"
                  checked={student.status === "P"}
                  onChange={() => toggleStatus(student.roll)}
                />
                {student.status === "P" ? " Present" : " Absent"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={handleSubmit}>Submit Attendance</button>
    </div>
  );
}

export default MarkAttendance;