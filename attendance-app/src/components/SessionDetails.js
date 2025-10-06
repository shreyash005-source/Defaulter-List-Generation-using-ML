// src/components/SessionDetails.js

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function SessionDetails() {
    const [assignedSubjects, setAssignedSubjects] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState('');
    const [selectedDivision, setSelectedDivision] = useState('A');
    const [startTime, setStartTime] = useState('15:00');
    const [endTime, setEndTime] = useState('16:00');
    const navigate = useNavigate();

    useEffect(() => {
        // Get the logged-in user's info from session storage
        const user = JSON.parse(sessionStorage.getItem('user'));
        if (user && user.username) {
            // Fetch only the subjects assigned to this specific teacher
            axios.get(`http://127.0.0.1:5000/api/teacher_subjects/${user.username}`)
                .then(res => {
                    setAssignedSubjects(res.data);
                });
        }
    }, []);

    const handleSubmit = async () => {
        if (!selectedSubject) {
            alert("Please select a subject.");
            return;
        }

        const subjectDetails = assignedSubjects.find(s => s.id === parseInt(selectedSubject));
        
        try {
            // Fetch the student list, filtering by division if it's a lab
            let studentApiUrl = "http://127.0.0.1:5000/get_students";
            if (subjectDetails.type === 'lab') {
                studentApiUrl += `?division=${selectedDivision}`;
            }

            const response = await axios.get(studentApiUrl);
            const students = response.data.students;

            if (students.length === 0) {
                alert("No students found for this selection. Please ask the admin to upload a CSV with divisions.");
                return;
            }

            navigate("/mark-attendance", {
                state: {
                    students: students,
                    sessionDetails: {
                        subject: subjectDetails.name,
                        time: `${startTime} - ${endTime}`
                    }
                }
            });

        } catch (error) {
            console.error("Failed to fetch students", error);
            alert("Error: Could not fetch student list from the server.");
        }
    };

    const selectedSubjectType = assignedSubjects.find(s => s.id === parseInt(selectedSubject))?.type;

    return (
        <div>
            <h2>Start New Attendance Session</h2>

            <label htmlFor="subject">Subject:</label>
            <select id="subject" value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} required>
                <option value="">-- Select Your Subject --</option>
                {assignedSubjects.map(subject => (
                    <option key={subject.id} value={subject.id}>{subject.name}</option>
                ))}
            </select>
            <br /><br />

            {/* Conditionally show the Division selector ONLY for labs */}
            {selectedSubjectType === 'lab' && (
                <>
                    <label htmlFor="division">Division:</label>
                    <select id="division" value={selectedDivision} onChange={(e) => setSelectedDivision(e.target.value)}>
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                    </select>
                    <br /><br />
                </>
            )}

            <label htmlFor="start-time">Start Time:</label>
            <input id="start-time" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            <br /><br />

            <label htmlFor="end-time">End Time:</label>
            <input id="end-time" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            <br /><br />

            <button onClick={handleSubmit}>Proceed to Mark Attendance</button>
        </div>
    );
}

export default SessionDetails;