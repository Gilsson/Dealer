import React from 'react';
import { AuthProvider} from './pages/AuthContext/AuthContext';
import ProtectedRoute from './pages/AuthContext/ProtectedRoute';
import AdminRoute from './pages/AuthContext/AdminRoute';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home/Home';
import Register from './pages/Register/Register';
import Basket from './pages/Basket/Basket';
import Sidebar from './pages/Sidebar/Sidebar'; // Импортируем сайдбар
import Catalog from './pages/Catalog/Catalog'
import UserDisplay from './pages/UserDisplay/UserDisplay';
import CarDetails from './pages/CarDetails/CarDetails';
import LogsPage from './pages/Logs/Logs';
import { useEffect, useState } from 'react';
import { userApi } from './pages/axios_config';
import './App.css'
import AdminPanel from './pages/Admin/AdminPanel';
import { Toaster } from 'sonner';
import Orders from './pages/Orders/Orders';
import AdminCars from './pages/Admin/AdminCars';
import axios from 'axios';
import ReviewPage from './pages/Reviews/Reviews';

function App() {
  const [user, setUser] = useState(null);
  const [redirected, setRedirected] = useState(false);
 
  const fetchUser = async () => {
    try {
      const userResponse = await axios.get('http://localhost:3001/auth/user', { withCredentials: true });
      localStorage.setItem("user", JSON.stringify(userResponse.data));
      setUser(userResponse.data);
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);
  return (
    <AuthProvider>
    <Router>
      <UserDisplay user={user} />
        <Sidebar user={user}/>
        <div className="main-content"> 
        
          <Routes>
            <Route path="/" element={<Home setCurrentUser={setUser}/>} />
            <Route path="/register" element={<Register />} />
            <Route path="/reviews" element={<ReviewPage />} action={fetchUser}/>
            <Route path="/basket/list" element={
              <Basket />
          } />
            <Route path="/orders" element={
              <Orders />
          } />
            <Route path="/catalog" element={<Catalog/>} />
            <Route path="/car/:carId" element={<CarDetails />} />
            
            <Route path="/admin" element={
              <AdminRoute><AdminPanel /></AdminRoute>} />
            <Route 
                path="/admin/logs"
                element={<AdminRoute><LogsPage /></AdminRoute>} 
            />
            <Route path="/admin/cars"
              element={<AdminRoute><AdminCars /></AdminRoute>} 
            />
          </Routes>
        </div>
    </Router>
    <Toaster closeButton position='top-center' richColors visibleToasts={3} duration={2000}/>
    </AuthProvider>
  );
}

export default App;
