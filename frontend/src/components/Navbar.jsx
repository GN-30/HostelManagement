import React from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navbar() {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Hostels', icon: '🏠' },
    { path: '/rooms', label: 'Rooms', icon: '🚪' },
    { path: '/students', label: 'Students', icon: '👥' },
    { path: '/room-allocation', label: 'Room Allocation', icon: '📋' },
    { path: '/attendance', label: 'Attendance', icon: '✅' },
    { path: '/complaints', label: 'Complaints', icon: '📝' },
  ];

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '16px 24px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      marginBottom: '24px'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <Link to="/" style={{
          color: 'white',
          textDecoration: 'none',
          fontSize: '24px',
          fontWeight: 'bold'
        }}>
          🏛️ Hostel Management
        </Link>
        <div style={{
          display: 'flex',
          gap: '8px',
          flexWrap: 'wrap'
        }}>
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              style={{
                color: 'white',
                textDecoration: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                backgroundColor: location.pathname === item.path ? 'rgba(255,255,255,0.3)' : 'transparent',
                transition: 'all 0.3s',
                fontSize: '14px',
                fontWeight: location.pathname === item.path ? '600' : '400',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

