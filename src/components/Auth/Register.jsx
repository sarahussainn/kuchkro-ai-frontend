import React, { useState } from 'react';
import api from '../../services/api';

function Register() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/auth/register', formData);
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
            setMessage('Registration successful! Redirecting...');
            setTimeout(() => window.location.href = '/dashboard', 2000);
        } catch (error) {
            setMessage(error.response?.data?.error || 'Registration failed');
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '10px' }}>
            <h2>Register</h2>
            {message && <p style={{ color: message.includes('successful') ? 'green' : 'red' }}>{message}</p>}
            <form onSubmit={handleSubmit}>
                <div>
                    <label>Full Name:</label>
                    <input type="text" name="name" placeholder="Enter your name" onChange={handleChange} required style={{ width: '100%', padding: '8px', margin: '5px 0' }} />
                </div>
                <div>
                    <label>Email:</label>
                    <input type="email" name="email" placeholder="Enter your email" onChange={handleChange} required style={{ width: '100%', padding: '8px', margin: '5px 0' }} />
                </div>
                <div>
                    <label>Password:</label>
                    <input type="password" name="password" placeholder="Enter your password" onChange={handleChange} required style={{ width: '100%', padding: '8px', margin: '5px 0' }} />
                </div>
                <button type="submit" style={{ width: '100%', padding: '10px', margin: '10px 0', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px' }}>Register</button>
            </form>
            <p>Already have an account? <a href="/login">Login</a></p>
        </div>
    );
}

export default Register;