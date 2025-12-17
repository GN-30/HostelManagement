import React, { useEffect, useState } from 'react';

function RoomAllocationPage() {
  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    studentId: '',
    roomId: '',
    startDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchAssignments();
    fetchStudents();
    fetchRooms();
  }, []);

  async function fetchAssignments() {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/room-assignments');
      if (!res.ok) {
        const errorText = await res.text();
        console.error('Failed to fetch assignments:', res.status, errorText);
        throw new Error(`Failed to fetch assignments: ${errorText || res.statusText}`);
      }
      const data = await res.json();
      console.log('Fetched assignments:', data);
      setAssignments(data || []);
    } catch (err) {
      console.error('Error fetching assignments:', err);
      setError(err.message);
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  }

  async function fetchStudents() {
    try {
      const res = await fetch('/api/students');
      if (res.ok) {
        const data = await res.json();
        setStudents(data);
      }
    } catch (err) {
      console.error('Failed to fetch students:', err);
    }
  }

  async function fetchRooms() {
    try {
      const res = await fetch('/api/rooms');
      if (res.ok) {
        const data = await res.json();
        setRooms(data.filter(r => r.status !== 'FULL'));
      }
    } catch (err) {
      console.error('Failed to fetch rooms:', err);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const res = await fetch('/api/room-assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student: { id: parseInt(formData.studentId) },
          room: { id: parseInt(formData.roomId) },
          startDate: formData.startDate,
        }),
      });

      if (!res.ok) throw new Error('Failed to assign room');
      await fetchAssignments();
      await fetchRooms();
      setFormData({ studentId: '', roomId: '', startDate: new Date().toISOString().split('T')[0] });
      setShowForm(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRelease(id) {
    if (!window.confirm('Are you sure you want to release this room assignment?')) return;
    
    try {
      setError(null);
      setLoading(true);
      console.log('Releasing room assignment:', id);
      const res = await fetch(`/api/room-assignments/${id}/release`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('Release response status:', res.status);
      if (!res.ok) {
        const errorText = await res.text();
        console.error('Release failed:', res.status, errorText);
        throw new Error(`Failed to release room: ${errorText || res.statusText}`);
      }
      const result = await res.json();
      console.log('Release successful:', result);
      await fetchAssignments();
      await fetchRooms();
    } catch (err) {
      console.error('Error releasing room:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const activeAssignments = assignments.filter(a => !a.endDate);
  const pastAssignments = assignments.filter(a => a.endDate);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '700', color: '#111827', margin: 0 }}>Room Allocation</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            padding: '12px 24px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '600',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          }}
        >
          {showForm ? '✕ Cancel' : '+ Allocate Room'}
        </button>
      </div>

      {showForm && (
        <div style={{
          background: 'white',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          marginBottom: '24px',
        }}>
          <h2 style={{ marginTop: 0, marginBottom: '20px', color: '#111827' }}>Allocate Room to Student</h2>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                  Student *
                </label>
                <select
                  required
                  value={formData.studentId}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                  }}
                >
                  <option value="">Select Student</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.rollNo || 'No Roll No'})</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                  Room *
                </label>
                <select
                  required
                  value={formData.roomId}
                  onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                  }}
                >
                  <option value="">Select Room</option>
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.hostel?.name} - Room {r.roomNo} ({r.currentOccupancy || 0}/{r.capacity}) - {r.status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                Start Date *
              </label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                }}
              />
            </div>

            <button
              type="submit"
              style={{
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '600',
                marginTop: '8px',
              }}
            >
              Allocate Room
            </button>
          </form>
        </div>
      )}

      {loading && <p style={{ textAlign: 'center', padding: '40px' }}>Loading allocations...</p>}
      {error && <p style={{ color: '#ef4444', padding: '16px', background: '#fee2e2', borderRadius: '8px', marginBottom: '16px' }}>{error}</p>}

      {!loading && activeAssignments.length > 0 && (
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '16px', color: '#111827' }}>Active Allocations</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
            gap: '20px',
          }}>
            {activeAssignments.map(assignment => (
              <div
                key={assignment.id}
                style={{
                  background: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                  borderLeft: '4px solid #10b981',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#111827' }}>
                      {assignment.student?.name}
                    </h3>
                    <p style={{ margin: '4px 0', color: '#6b7280', fontSize: '14px' }}>
                      {assignment.student?.rollNo || 'No Roll No'}
                    </p>
                  </div>
                  <button
                    onClick={() => handleRelease(assignment.id)}
                    style={{
                      padding: '6px 12px',
                      background: '#ef4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: '600',
                    }}
                  >
                    Release
                  </button>
                </div>
                <p style={{ margin: '4px 0', color: '#6b7280', fontSize: '14px' }}>
                  <strong>Room:</strong> {assignment.room?.hostel?.name} - Room {assignment.room?.roomNo}
                </p>
                <p style={{ margin: '4px 0', color: '#6b7280', fontSize: '14px' }}>
                  <strong>Assigned:</strong> {assignment.startDate ? new Date(assignment.startDate).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && pastAssignments.length > 0 && (
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '16px', color: '#111827' }}>Past Allocations</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
            gap: '20px',
          }}>
            {pastAssignments.map(assignment => (
              <div
                key={assignment.id}
                style={{
                  background: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                  borderLeft: '4px solid #6b7280',
                  opacity: 0.8,
                }}
              >
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#111827' }}>
                  {assignment.student?.name}
                </h3>
                <p style={{ margin: '4px 0', color: '#6b7280', fontSize: '14px' }}>
                  <strong>Room:</strong> {assignment.room?.hostel?.name} - Room {assignment.room?.roomNo}
                </p>
                <p style={{ margin: '4px 0', color: '#6b7280', fontSize: '14px' }}>
                  <strong>Period:</strong> {assignment.startDate ? new Date(assignment.startDate).toLocaleDateString() : 'N/A'} - {assignment.endDate ? new Date(assignment.endDate).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && assignments.length === 0 && !showForm && (
        <div style={{ textAlign: 'center', padding: '60px', color: '#6b7280' }}>
          <p style={{ fontSize: '18px', marginBottom: '8px' }}>No room allocations found</p>
          <p>Click "Allocate Room" to assign a student to a room</p>
        </div>
      )}
    </div>
  );
}

export default RoomAllocationPage;

