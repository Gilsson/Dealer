import React from 'react';
import './user.css';
import { useAuth } from '../AuthContext/AuthContext';

function UserDisplay({ user }) {
    const { logout } = useAuth();

    const getAvatarInitial = (email) => {
        return email ? email.charAt(0).toUpperCase() : '?';
    };

    return (
        <div className="user-display-container">
            {user ? (
                <div className="user-info">
                    <span className="user-email">Welcome, {user.email}!</span>
                    <div className="user-avatar">
                        {getAvatarInitial(user.email)}
                    </div>
                    <button className="logout-button" onClick={logout}>
                        <span className="icon">🚪</span> Logout
                    </button>
                </div>
            ) : (
                <span className="not-logged-in">You are not logged in</span>
            )}
        </div>
    );
}

export default UserDisplay;