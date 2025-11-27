import React from 'react';
import { Link } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = ({ user }) => {
  return (
    <nav className="sidebar">
      <h2 className="sidebar-header">CARRENT</h2>
      <ul>
        <li>
          <Link to="/">
            <span className="icon">🏠</span> Home
          </Link>
        </li>
        <li>
          <Link to="/catalog">
            <span className="icon">🚗</span> Catalog
          </Link>
        </li>
        {!user && (
          <li>
            <Link to="/register">
              <span className="icon">📝</span> Register
            </Link>
          </li>
        )}
        {user && (
          <li>
            <Link to="/reviews">
              <span className="icon">⭐</span> Reviews
            </Link>
          </li>
        )}
        {user && (
          <li>
            <Link to="/basket/list">
              <span className="icon">🛒</span> Basket
            </Link>
          </li>
        )}
        {user && (
          <li>
            <Link to="/orders">
              <span className="icon">📦</span> Orders
            </Link>
          </li>
        )}
        {user?.role === 2 && (
          <>
            <li>
              <Link to="/admin">
                <span className="icon">⚙️</span> Admin
              </Link>
            </li>
            <li>
              <Link to="/admin/cars">
                <span className="icon">➕</span> Cars
              </Link>
            </li>
            <li>
            <Link to="/admin/logs">
              <span className="icon">📜</span> Logs
            </Link>
          </li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Sidebar;