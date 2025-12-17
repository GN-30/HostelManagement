import React, { useEffect, useState } from "react";

function HostelsPage() {
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    address: "",
    gender: "MIXED",
    totalCapacity: "",
  });

  useEffect(() => {
    fetchHostels();
  }, []);

  async function fetchHostels() {
    try {
      setLoading(true);
      const res = await fetch("/api/hostels");
      if (!res.ok) {
        throw new Error("Failed to fetch hostels");
      }
      const data = await res.json();
      setHostels(data);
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
      const res = await fetch("/api/hostels", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          totalCapacity: formData.totalCapacity
            ? parseInt(formData.totalCapacity)
            : null,
        }),
      });
      if (!res.ok) {
        throw new Error("Failed to create hostel");
      }
      const newHostel = await res.json();
      setHostels([...hostels, newHostel]);
      setFormData({
        name: "",
        code: "",
        address: "",
        gender: "MIXED",
        totalCapacity: "",
      });
      setShowForm(false);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ maxWidth: "960px", margin: "0 auto", padding: "20px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h2 style={{ fontSize: "24px", margin: 0 }}>Hostels</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            padding: "8px 16px",
            backgroundColor: "#3b82f6",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "14px",
          }}
        >
          {showForm ? "Cancel" : "+ Add Hostel"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          style={{
            background: "white",
            padding: "20px",
            borderRadius: "8px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            marginBottom: "20px",
          }}
        >
          <h3 style={{ marginTop: 0, marginBottom: "16px" }}>Add New Hostel</h3>
          <div style={{ display: "grid", gap: "12px" }}>
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "14px",
                  fontWeight: "500",
                }}
              >
                Hostel Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                style={{
                  width: "100%",
                  padding: "8px",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  fontSize: "14px",
                }}
                placeholder="e.g., Boys Hostel A"
              />
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "14px",
                  fontWeight: "500",
                }}
              >
                Code *
              </label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={(e) =>
                  setFormData({ ...formData, code: e.target.value })
                }
                style={{
                  width: "100%",
                  padding: "8px",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  fontSize: "14px",
                }}
                placeholder="e.g., BHA"
              />
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "14px",
                  fontWeight: "500",
                }}
              >
                Address
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                style={{
                  width: "100%",
                  padding: "8px",
                  border: "1px solid #d1d5db",
                  borderRadius: "6px",
                  fontSize: "14px",
                }}
                placeholder="e.g., Campus North"
              />
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "4px",
                    fontSize: "14px",
                    fontWeight: "500",
                  }}
                >
                  Gender
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) =>
                    setFormData({ ...formData, gender: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #d1d5db",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="MIXED">Mixed</option>
                </select>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "4px",
                    fontSize: "14px",
                    fontWeight: "500",
                  }}
                >
                  Total Capacity
                </label>
                <input
                  type="number"
                  value={formData.totalCapacity}
                  onChange={(e) =>
                    setFormData({ ...formData, totalCapacity: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #d1d5db",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                  placeholder="e.g., 200"
                />
              </div>
            </div>
            <button
              type="submit"
              style={{
                padding: "10px 20px",
                backgroundColor: "#10b981",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "500",
                marginTop: "8px",
              }}
            >
              Create Hostel
            </button>
          </div>
        </form>
      )}

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {!loading && !error && hostels.length === 0 && !showForm && (
        <div style={{ textAlign: "center", color: "#6b7280", padding: "40px" }}>
          <p style={{ marginBottom: "16px", fontSize: "16px" }}>
            No hostels found in the database.
          </p>
          <p style={{ fontSize: "14px" }}>
            Click the <strong>"+ Add Hostel"</strong> button above to create
            your first hostel.
          </p>
        </div>
      )}
      {hostels.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: "16px",
          }}
        >
          {hostels.map((h) => (
            <div
              key={h.id}
              style={{
                background: "white",
                borderRadius: "8px",
                padding: "16px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              }}
            >
              <h3 style={{ margin: "0 0 8px", fontSize: "18px" }}>{h.name}</h3>
              <p style={{ margin: 0, color: "#6b7280" }}>
                {h.address || "No address"}
              </p>
              <p
                style={{
                  margin: "8px 0 0",
                  fontSize: "14px",
                  color: "#4b5563",
                }}
              >
                Code: {h.code} | Gender: {h.gender || "N/A"}
              </p>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: "14px",
                  color: "#4b5563",
                }}
              >
                Capacity: {h.totalCapacity ?? "N/A"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default HostelsPage;
