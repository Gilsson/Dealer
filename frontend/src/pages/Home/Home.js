import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';
import { userApi } from '../axios_config';
import { useAuth } from '../AuthContext/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';

const API_URL = "http://localhost:3001";

function Home({ setCurrentUser, isAdmin }) {
  const [email, setEmail] = useState('');
  const { login } = useAuth();
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API_URL}/auth/login`, 
        { email, password }, { withCredentials: true });
      
      if (response.status !== 200) {
        throw new Error('Login failed. Please check your credentials.');
      }
      toast.success('Успешная авторизация');
      
      const userResponse = await userApi.get('http://localhost:3001/auth/user', { withCredentials: true });
      login(userResponse.data);
      setCurrentUser(userResponse.data);
      
      if (userResponse.data.role === 2) {
        navigate('/admin');
      } else {
        navigate('/catalog');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Ошибка авторизации.');
    }
  };
  const handleGoogle = async (response) => {
    try {
      const { data } = await userApi.post(
        `${API_URL}/auth/google/`,
        { credential: response.credential },
        { 
          headers: { "Content-Type": "application/json" },
          withCredentials: true
        }
      );
      if (data?.token) {
        const userResponse = await userApi.get(`${API_URL}/auth/user`, { withCredentials: true });
        console.log(userResponse.data)
        login(userResponse.data);
        setCurrentUser(userResponse.data);
        if(!isAdmin){
          window.location.reload();
        navigate('/basket/list');
        }else{
          navigate('/admin')
        }
        
      } else {
        throw new Error(data?.message || "User data missing");
      }
    } catch (error) {
      console.log(error?.response?.data?.message || error.message);
    }
  };

  const  handleGithubLogin = async () => {
    const clientId = 'Ov23liH7XrPrFW3GKosE';
  const redirectUri = 'http://localhost:3001/auth/github/callback';
  const githubUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user:email`;
  window.location.href = githubUrl;
  console.log('hello')
  };

  useEffect(() => {
    /* global google */
    if (window.google) {
      google.accounts.id.initialize({
        client_id: "1062704431002-urs91p02utsoifiegd1s3e5i594t9kq4.apps.googleusercontent.com",
        callback: handleGoogle,
      });

      google.accounts.id.renderButton(document.getElementById("loginDiv"), {
        theme: "outline",
        size: "large",
        text: "signin_with",
        shape: "pill",
      });
    }
  }, [handleGoogle]);

  return (
    <div className="home-container">
      <div className="login-card">
        <h1>Welcome Back</h1>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
            />
          </div>
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••••••"
            />
          </div>
          <button type="submit" className="submit-button">Sign In</button>
        </form>

        <div className="divider">Or continue with</div>

        <div className="social-login-buttons">
          <div id="loginDiv"></div> 
          <button onClick={handleGithubLogin} className="social-button">
            GitHub
          </button>
        </div>
      </div>
    </div>
  );
}

export default Home;