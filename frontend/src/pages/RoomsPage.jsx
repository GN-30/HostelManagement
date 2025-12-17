import React, { useEffect, useState } from 'react';

function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    hostelId: '',
    roomNo: '',
    floorNo: '',
    type: 'DOUBLE',
    capacity: '',
    gender: 'MIXED',
  });

  useEffect(() => {
    fetchHostels();
    fetchRooms();
  }, []);

  async function fetchHostels() {
    try {
      const res = await fetch('/api/hostels');
      if (res.ok) {
        const data = await res.json();
        setHostels(data);
      }
    } catch (err) {
      console.error('Failed to fetch hostels:', err);
    }
  }

  async function fetchRooms() {
    try {
      setLoading(true);
      const res = await fetch('/api/rooms');
      if (!res.ok) throw new Error('Failed to fetch rooms');
      const data = await res.json();
      setRooms(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const selectedHostel = hostels.find(h => h.id === parseInt(formData.hostelId));
      if (!selectedHostel) {
        throw new Error('Please select a hostel');
      }

      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hostel: { id: parseInt(formData.hostelId) },
          roomNo: formData.roomNo,
          floorNo: formData.floorNo ? parseInt(formData.floorNo) : null,
          type: formData.type,
          capacity: parseInt(formData.capacity),
          gender: formData.gender,
        }),
      });

      if (!res.ok) throw new Error('Failed to create room');
      await fetchRooms();
      setFormData({ hostelId: '', roomNo: '', floorNo: '', type: 'DOUBLE', capacity: '', gender: 'MIXED' });
      setShowForm(false);
    } catch (err) {
      setError(err.message);
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'VACANT': return '#10b981';
      case 'PARTIAL': return '#f59e0b';
      case 'FULL': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: '700', color: '#111827', margin: 0 }}>Rooms Management</h1>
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
          {showForm ? '✕ Cancel' : '+ Add Room'}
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
          <h2 style={{ marginTop: 0, marginBottom: '20px', color: '#111827' }}>Add New Room</h2>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                  Hostel *
                </label>
                <select
                  required
                  value={formData.hostelId}
                  onChange={(e) => setFormData({ ...formData, hostelId: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                  }}
                >
                  <option value="">Select Hostel</option>
                  {hostels.map(h => (
                    <option key={h.id} value={h.id}>{h.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                  Room Number *
                </label>
                <input
                  type="text"
                  required
                  value={formData.roomNo}
                  onChange={(e) => setFormData({ ...formData, roomNo: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                  }}
                  placeholder="e.g., 101"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                  Floor Number
                </label>
                <input
                  type="number"
                  value={formData.floorNo}
                  onChange={(e) => setFormData({ ...formData, floorNo: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                  Type *
                </label>
                <select
                  required
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                  }}
                >
                  <option value="SINGLE">Single</option>
                  <option value="DOUBLE">Double</option>
                  <option value="TRIPLE">Triple</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                  Capacity *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', color: '#374151' }}>
                Gender
              </label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                }}
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="MIXED">Mixed</option>
              </select>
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
              Create Room
            </button>
          </form>
        </div>
      )}

      {loading && <p style={{ textAlign: 'center', padding: '40px' }}>Loading rooms...</p>}
      {error && <p style={{ color: '#ef4444', padding: '16px', background: '#fee2e2', borderRadius: '8px', marginBottom: '16px' }}>{error}</p>}

      {!loading && !error && rooms.length === 0 && !showForm && (
        <div style={{ textAlign: 'center', padding: '60px', color: '#6b7280' }}>
          <p style={{ fontSize: '18px', marginBottom: '8px' }}>No rooms found</p>
          <p>Click "Add Room" to create your first room</p>
        </div>
      )}

      {!loading && rooms.length > 0 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '20px',
        }}>
          {rooms.map(room => (
            <div
              key={room.id}
              style={{
                background: 'white',
                borderRadius: '12px',
                padding: '20px',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                borderLeft: `4px solid ${getStatusColor(room.status)}`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#111827' }}>
                  Room {room.roomNo}
                </h3>
                <span style={{
                  padding: '4px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '600',
                  background: getStatusColor(room.status) + '20',
                  color: getStatusColor(room.status),
                }}>
                  {room.status || 'VACANT'}
                </span>
              </div>
              <p style={{ margin: '4px 0', color: '#6b7280', fontSize: '14px' }}>
                <strong>Hostel:</strong> {room.hostel?.name || 'N/A'}
              </p>
              <p style={{ margin: '4px 0', color: '#6b7280', fontSize: '14px' }}>
                <strong>Floor:</strong> {room.floorNo || 'N/A'} | <strong>Type:</strong> {room.type || 'N/A'}
              </p>
              <p style={{ margin: '4px 0', color: '#6b7280', fontSize: '14px' }}>
                <strong>Capacity:</strong> {room.currentOccupancy || 0} / {room.capacity || 0}
              </p>
              <p style={{ margin: '4px 0', color: '#6b7280', fontSize: '14px' }}>
                <strong>Gender:</strong> {room.gender || 'N/A'}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default RoomsPage;

