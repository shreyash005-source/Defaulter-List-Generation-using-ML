// src/components/AdminManagement.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AdminManagement() {
    // State for lists fetched from the backend
    const [teachers, setTeachers] = useState([]);
    const [subjects, setSubjects] = useState([]);

    // State for the "Add Subject" form
    const [newSubjectName, setNewSubjectName] = useState('');
    const [newSubjectType, setNewSubjectType] = useState('lecture');

    // State for the "Assign Subject" form
    const [selectedTeacherId, setSelectedTeacherId] = useState('');
    const [selectedSubjectId, setSelectedSubjectId] = useState('');

    // Fetch initial data when the component loads
    useEffect(() => {
        fetchTeachers();
        fetchSubjects();
    }, []);

    const fetchTeachers = () => {
        axios.get('http://127.0.0.1:5000/api/teachers')
            .then(res => setTeachers(res.data));
    };

    const fetchSubjects = () => {
        axios.get('http://127.0.0.1:5000/api/subjects')
            .then(res => setSubjects(res.data));
    };

    const handleAddSubject = (e) => {
        e.preventDefault();
        axios.post('http://127.0.0.1:5000/api/subjects', { name: newSubjectName, type: newSubjectType })
            .then(() => {
                alert('Subject added successfully!');
                setNewSubjectName('');
                fetchSubjects(); // Refresh the subjects list
            });
    };

    const handleAssignSubject = (e) => {
        e.preventDefault();
        if (!selectedTeacherId || !selectedSubjectId) {
            alert('Please select both a teacher and a subject.');
            return;
        }
        axios.post('http://127.0.0.1:5000/api/subject_assignments', { 
            teacher_id: selectedTeacherId, 
            subject_id: selectedSubjectId 
        }).then(() => {
            alert('Subject assigned successfully!');
        });
    };

    return (
        <div>
            <h2>Admin Management</h2>
            <hr />

            {/* Section 1: Manage Subjects */}
            <section>
                <h3>Manage Subjects</h3>
                <form onSubmit={handleAddSubject}>
                    <input
                        type="text"
                        value={newSubjectName}
                        onChange={(e) => setNewSubjectName(e.target.value)}
                        placeholder="New Subject Name"
                        required
                    />
                    <select value={newSubjectType} onChange={(e) => setNewSubjectType(e.target.value)}>
                        <option value="lecture">Lecture</option>
                        <option value="lab">Lab</option>
                    </select>
                    <button type="submit">Add Subject</button>
                </form>
                <h4>Existing Subjects:</h4>
                <ul>
                    {subjects.map(subject => (
                        <li key={subject.id}>{subject.name} ({subject.type})</li>
                    ))}
                </ul>
            </section>
            <hr />

            {/* Section 2: Assign Subjects */}
            <section>
                <h3>Assign Subject to Teacher</h3>
                <form onSubmit={handleAssignSubject}>
                    <select value={selectedTeacherId} onChange={(e) => setSelectedTeacherId(e.target.value)} required>
                        <option value="">-- Select Teacher --</option>
                        {teachers.map(teacher => (
                            <option key={teacher.id} value={teacher.id}>{teacher.full_name}</option>
                        ))}
                    </select>
                    <select value={selectedSubjectId} onChange={(e) => setSelectedSubjectId(e.target.value)} required>
                        <option value="">-- Select Subject --</option>
                        {subjects.map(subject => (
                            <option key={subject.id} value={subject.id}>{subject.name}</option>
                        ))}
                    </select>
                    <button type="submit">Assign Subject</button>
                </form>
            </section>
        </div>
    );
}

export default AdminManagement;