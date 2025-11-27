import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userApi } from '../axios_config';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext/AuthContext';
import './Register.css';

const API_URL = "http://localhost:3001";

function Register() {
    const { login } = useAuth();
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            toast.error("Passwords do not match.");
            return;
        }
        try {
            const response = await userApi.post(`${API_URL}/auth/register`, {
                first_name: firstName,
                last_name: lastName,
                email: email,
                password: password,
            }, { withCredentials: true });

            if (response.data.token) {
                toast.success("Registration successful");
                const userResponse = await userApi.get('http://localhost:3001/auth/user', { withCredentials: true });
                login(userResponse.data);
                navigate('/catalog');
            } else {
                toast.error(response.data.message || 'Registration failed.');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'An error occurred during registration.');
        }
    };

    const handleGoogle = async (response) => {
    };

    const handleGitHub = async () => {
        const clientId = 'Ov23liH7XrPrFW3GKosE';
        const redirectUri = 'http://localhost:3001/auth/github/callback';
        const githubUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user:email`;
        window.location.href = githubUrl;
    };

    useEffect(() => {
        /* global google */
        if (window.google) {
            google.accounts.id.initialize({
                client_id: "1062704431002-urs91p02utsoifiegd1s3e5i594t9kq4.apps.googleusercontent.com",
                callback: handleGoogle,
            });

            google.accounts.id.renderButton(document.getElementById("signUpDiv"), {
                theme: "outline",
                size: "large",
                text: "continue_with",
                shape: "pill",
            });
        }
    }, [handleGoogle]);


    return (
        <div className="register-page-container">
            <div className="register-card">
                <h1>Create Your Account</h1>
                <form onSubmit={handleSubmit}>
                    <div className="name-fields">
                        <div className="input-group">
                            <label htmlFor="firstName">First Name</label>
                            <input type="text" id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                        </div>
                        <div className="input-group">
                            <label htmlFor="lastName">Last Name</label>
                            <input type="text" id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                        </div>
                    </div>
                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>
                    <div className="input-group">
                        <label htmlFor="confirmPassword">Confirm Password</label>
                        <input type="password" id="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                    </div>
                    <button type="submit" className="submit-button">Create Account</button>
                </form>

                <div className="divider">Or continue with</div>

                <div className="social-login-buttons">
                    <div id="signUpDiv"></div>
                    <button onClick={handleGitHub} className="social-button">
                        GitHub
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Register;