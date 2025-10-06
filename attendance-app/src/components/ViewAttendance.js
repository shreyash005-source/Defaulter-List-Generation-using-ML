// src/components/ViewAttendance.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';

function ViewAttendance() {
    // This state will hold our data grouped by date and subject
    const [groupedRecords, setGroupedRecords] = useState({});
    const [showOnlyAbsentees, setShowOnlyAbsentees] = useState(false);

    useEffect(() => {
        axios.get('http://127.0.0.1:5000/get_attendance_records')
            .then(response => {
                const records = response.data;
                // Group the flat list of records into a nested object
                const grouped = records.reduce((acc, record) => {
                    const { date, subject } = record;
                    if (!acc[date]) {
                        acc[date] = {};
                    }
                    if (!acc[date][subject]) {
                        acc[date][subject] = [];
                    }
                    acc[date][subject].push(record);
                    return acc;
                }, {});
                setGroupedRecords(grouped);
            })
            .catch(error => console.error("Error fetching attendance records:", error));
    }, []);

    const toggleAbsentees = () => {
        setShowOnlyAbsentees(!showOnlyAbsentees);
    };

    return (
        <div>
            <h2>View Attendance Records</h2>
            <label>
                <input
                    type="checkbox"
                    checked={showOnlyAbsentees}
                    onChange={toggleAbsentees}
                />
                Show Only Absentees
            </label>
            <hr />

            {Object.keys(groupedRecords).map(date => (
                <div key={date} style={{ marginBottom: '30px' }}>
                    <h3>Date: {date}</h3>
                    {Object.keys(groupedRecords[date]).map(subject => {
                        // Filter records based on the checkbox
                        const recordsForSession = groupedRecords[date][subject];
                        const filteredList = showOnlyAbsentees
                            ? recordsForSession.filter(r => r.status === 'A')
                            : recordsForSession;
                        
                        // Get the time from the first record of the session
                        const sessionTime = recordsForSession[0]?.time || 'N/A';

                        return (
                            <div key={subject} style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '10px' }}>
                                <h4>Subject: {subject} (Time: {sessionTime})</h4>
                                <table border="1" style={{ width: '100%' }}>
                                    <thead>
                                        <tr>
                                            <th>Roll No</th>
                                            <th>Student ID</th>
                                            <th>Name</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredList.map((record, index) => (
                                            <tr key={index} style={{ backgroundColor: record.status === 'A' ? '#ffdddd' : 'white' }}>
                                                <td>{record.roll}</td>
                                                <td>{record.student_id}</td>
                                                <td>{record.name}</td>
                                                <td>{record.status === 'P' ? 'Present' : 'Absent'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        );
                    })}
                </div>
            ))}
        </div>
    );
}

export default ViewAttendance;