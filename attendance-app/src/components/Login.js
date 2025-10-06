// src/components/Login.js

import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        // Prevents the page from refreshing on form submission
        e.preventDefault(); 
        
        try {
            const response = await axios.post('http://127.0.0.1:5000/login', {
                username,
                password
            });
            
            // This code runs ONLY if the login is successful
            if (response.data && response.data.user) {
                sessionStorage.setItem('user', JSON.stringify(response.data.user));
                navigate('/dashboard'); // Navigate to the main dashboard
            } else {
                 // Handles unexpected successful responses that don't have user data
                alert('Login failed: Invalid response from server.');
            }

        } catch (error) {
            // This code runs if the server reports an error (like wrong credentials)
            alert('Login failed! Please check your credentials.');
            console.error("Login error:", error);
        }
    };

    return (
        <div>
            <h2>Login</h2>
            {/* Using a <form> is better for accessibility */}
            <form onSubmit={handleLogin}>
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                />
                <br /><br />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <br /><br />
                <button type="submit">Login</button>
            </form>
        </div>
    );
}

export default Login;