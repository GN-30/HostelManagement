import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSelectedStudent } from '../context/SelectedStudentContext';

// Add custom scrollbar styles
const sidebarStyles = `
  .sidebar-nav::-webkit-scrollbar {
    width: 8px;
  }
  .sidebar-nav::-webkit-scrollbar-track {
    background: transparent;
  }
  .sidebar-nav::-webkit-scrollbar-thumb {
    background: rgba(255,255,255,0.3);
    border-radius: 4px;
  }
  .sidebar-nav::-webkit-scrollbar-thumb:hover {
    background: rgba(255,255,255,0.5);
  }
`;

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { selectedStudent, setSelectedStudent } = useSelectedStudent();
  const [students, setStudents] = useState([]);

  const adminNavItems = [
    { path: '/hostels', label: 'Hostels', icon: '🏠' },
    { path: '/rooms', label: 'Rooms', icon: '🚪' },
    { path: '/students', label: 'Students', icon: '👥' },
    { path: '/room-allocation', label: 'Room Allocation', icon: '📋' },
    { path: '/attendance', label: 'Attendance', icon: '✅' },
    { path: '/complaints', label: 'Complaints', icon: '📝' },
  ];

  const studentNavItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/attendance', label: 'Attendance', icon: '✅' },
    { path: '/complaints', label: 'Complaints', icon: '📝' },
  ];

  const navItems = user?.role === 'ADMIN' ? adminNavItems : studentNavItems;

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      fetchStudents();
    }
  }, [user]);

  async function fetchStudents() {
    try {
      const res = await fetch('/api/students');
      if (res.ok) {
        const data = await res.json();
        setStudents(data || []);
      }
    } catch (err) {
      console.error('Failed to fetch students:', err);
    }
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <style>{sidebarStyles}</style>
      <aside style={{
      width: '260px',
      height: '100vh',
      background: 'linear-gradient(180deg, #667eea 0%, #764ba2 100%)',
      position: 'fixed',
      left: 0,
      top: 0,
      padding: '24px 0',
      boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 1000
    }}>
      <div style={{
        padding: '24px',
        borderBottom: '1px solid rgba(255,255,255,0.2)',
        flexShrink: 0
      }}>
        <h2 style={{
          color: 'white',
          fontSize: '24px',
          fontWeight: 'bold',
          margin: 0,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          🏛️ Hostel Management
        </h2>
        {user && (
          <div style={{
            marginTop: '12px',
            color: 'rgba(255,255,255,0.9)',
            fontSize: '14px'
          }}>
            <div style={{ fontWeight: '600' }}>{user.name}</div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>{user.role}</div>
          </div>
        )}
      </div>

      {user?.role === 'ADMIN' && (
        <div style={{
          padding: '16px 24px',
          borderBottom: '1px solid rgba(255,255,255,0.2)',
          flexShrink: 0
        }}>
          <label style={{
            display: 'block',
            color: 'rgba(255,255,255,0.9)',
            fontSize: '12px',
            fontWeight: '600',
            marginBottom: '8px',
            textTransform: 'uppercase'
          }}>
            Select Student
          </label>
          <select
            value={selectedStudent?.id || ''}
            onChange={(e) => {
              const studentId = e.target.value;
              const student = students.find(s => s.id.toString() === studentId);
              setSelectedStudent(student || null);
            }}
            style={{
              width: '100%',
              padding: '8px 12px',
              background: 'rgba(255,255,255,0.15)',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '8px',
              color: 'white',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            <option value="">-- All Students --</option>
            {students.map(s => (
              <option key={s.id} value={s.id} style={{ color: '#333' }}>
                {s.name} ({s.rollNo || 'No Roll No'})
              </option>
            ))}
          </select>
          {selectedStudent && (
            <div style={{
              marginTop: '8px',
              padding: '8px',
              background: 'rgba(255,255,255,0.1)',
              borderRadius: '6px',
              fontSize: '12px',
              color: 'rgba(255,255,255,0.9)'
            }}>
              Viewing: {selectedStudent.name}
            </div>
          )}
        </div>
      )}

      <nav className="sidebar-nav" style={{
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden',
        padding: '0 12px',
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(255,255,255,0.3) transparent'
      }}>
        {navItems.map(item => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 16px',
                marginBottom: '8px',
                borderRadius: '12px',
                color: 'white',
                textDecoration: 'none',
                backgroundColor: isActive ? 'rgba(255,255,255,0.25)' : 'transparent',
                transition: 'all 0.2s',
                fontWeight: isActive ? '600' : '400',
                borderLeft: isActive ? '4px solid white' : '4px solid transparent',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              <span style={{ fontSize: '20px' }}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {user && (
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid rgba(255,255,255,0.2)',
          marginTop: 'auto',
          flexShrink: 0
        }}>
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '12px',
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '8px',
              color: 'white',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
            }}
          >
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      )}
    </aside>
    </>
  );
}

export default Sidebar;

