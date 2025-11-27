import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext/AuthContext';
import Loader from '../../components/Loader/Loader';

const AdminRoute = ({ children }) => {
  const { user, isAdmin, loading } = useAuth();
  if (loading) {
    return <Loader />;
  }

  if (user && isAdmin) {
    return children;
  }
  
  return <Navigate to="/" />;
};

export default AdminRoute;