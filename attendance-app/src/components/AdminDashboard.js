import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import UploadCSV from './UploadCSV';

function AdminDashboard() {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const loggedInUser = sessionStorage.getItem('user');
        if (loggedInUser) {
            setUser(JSON.parse(loggedInUser));
        } else {
            navigate('/login');
        }
    }, [navigate]);

    const handleLogout = () => {
        sessionStorage.removeItem('user');
        navigate('/login');
    };

    if (!user) {
        return <p>Loading...</p>;
    }

    return (
        <div>
            <h1>Welcome, {user.full_name || user.username}!</h1>
            <p>Your role is: {user.role}</p>
            <button onClick={handleLogout}>Logout</button>
            <hr />

            {/* Admin role gets both management and records tools */}
            {user.role === 'admin' && (
                <>
                    <div>
                        <h3>Admin Tools</h3>
                        <Link to="/admin-management">
                            <button>Manage Subjects & Teachers</button>
                        </Link>
                    </div>
                    <div>
                        <h3>HOD Panel</h3>
                        <UploadCSV />
                    </div>
                    <hr />
                </>
            )}

            {/* Class Teacher gets only the records tool */}
            {(user.role === 'admin' || user.role === 'class_teacher') && (
                <div>
                    <h3>Attendance Records</h3>
                    <Link to="/view-attendance">
                        <button>View Attendance Records</button>
                    </Link>
                    <hr />
                </div>
            )}
            
            {/* Subject Teacher gets the session tool */}
            {/* --- THIS IS THE CORRECTED LINE --- */}
            {user.role === 'teacher' && (
                <div>
                    <h3>Teacher Panel</h3>
                    <p>Select your subject and time to start taking attendance.</p>
                    <Link to="/session-details">
                        <button>Start New Session</button>
                    </Link>
                </div>
            )}
        </div>
    );
}

export default AdminDashboard;