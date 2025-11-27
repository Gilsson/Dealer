import { useAuth } from './AuthContext';
import { Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const ProtectedRoute = ({ children }) => {
  return children;
};

export default ProtectedRoute; 