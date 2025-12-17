import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useSelectedStudent } from "../context/SelectedStudentContext";

function ComplaintsPage() {
  const { user } = useAuth();
  const { selectedStudent } = useSelectedStudent();
  const studentId =
    user?.role === "ADMIN" && selectedStudent ? selectedStudent.id : user?.id;
  const [complaints, setComplaints] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [formData, setFormData] = useState({
    roomId: "",
    title: "",
    description: "",
    category: "",
  });

  useEffect(() => {
    if (user && studentId) {
      fetchComplaints();
      fetchRooms();
    }
  }, [filterStatus, user, studentId]);

  async function fetchComplaints() {
    try {
      setLoading(true);
      setError(null);
      let url = `/api/complaints/student/${studentId}`;
      if (filterStatus !== "ALL") {
        // Filter by status client-side for student's own complaints
        const allComplaints = await fetch(
          `/api/complaints/student/${studentId}`
        ).then((r) => r.json());
        const filtered = allComplaints.filter((c) => c.status === filterStatus);
        setComplaints(filtered || []);
        setLoading(false);
        return;
      }
      console.log("Fetching complaints from:", url);
      const res = await fetch(url);
      console.log("Complaints response status:", res.status);
      if (!res.ok) {
        const errorText = await res.text();
        console.error("Failed to fetch complaints:", res.status, errorText);
        throw new Error(
          `Failed to fetch complaints: ${errorText || res.statusText}`
        );
      }
      const data = await res.json();
      console.log("Fetched complaints:", data);
      setComplaints(data || []);
    } catch (err) {
      console.error("Error fetching complaints:", err);
      setError(err.message);
      setComplaints([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  }

  async function fetchRooms() {
    try {
      const res = await fetch("/api/rooms");
      if (res.ok) {
        const data = await res.json();
        setRooms(data);
      }
    } catch (err) {
      console.error("Failed to fetch rooms:", err);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student: { id: studentId },
          room: formData.roomId ? { id: parseInt(formData.roomId) } : null,
          title: formData.title,
          description: formData.description || null,
          category: formData.category || null,
        }),
      });

      if (!res.ok) throw new Error("Failed to create complaint");
      await fetchComplaints();
      setFormData({ roomId: "", title: "", description: "", category: "" });
      setShowForm(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdateStatus(id, newStatus) {
    try {
      const res = await fetch(`/api/complaints/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) throw new Error("Failed to update complaint");
      await fetchComplaints();
    } catch (err) {
      setError(err.message);
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "OPEN":
        return "#3b82f6";
      case "IN_PROGRESS":
        return "#f59e0b";
      case "RESOLVED":
        return "#10b981";
      case "CLOSED":
        return "#6b7280";
      default:
        return "#6b7280";
    }
  };

  const stats = {
    open: (complaints || []).filter((c) => c.status === "OPEN").length,
    inProgress: (complaints || []).filter((c) => c.status === "IN_PROGRESS")
      .length,
    resolved: (complaints || []).filter((c) => c.status === "RESOLVED").length,
    closed: (complaints || []).filter((c) => c.status === "CLOSED").length,
  };

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "24px",
        }}
      >
        <h1
          style={{
            fontSize: "32px",
            fontWeight: "700",
            color: "#111827",
            margin: 0,
          }}
        >
          {user?.role === "ADMIN" && selectedStudent
            ? `${selectedStudent.name}'s Complaints`
            : "My Complaints"}
        </h1>
        {user?.role !== "ADMIN" && (
          <button
            onClick={() => setShowForm(!showForm)}
            style={{
              padding: "12px 24px",
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "16px",
              fontWeight: "600",
              boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            }}
          >
            {showForm ? "✕ Cancel" : "+ New Complaint"}
          </button>
        )}
        {user?.role === "ADMIN" && !selectedStudent && (
          <div
            style={{
              padding: "12px 24px",
              background: "#fef3c7",
              color: "#92400e",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "500",
            }}
          >
            Please select a student from the sidebar to view or create
            complaints
          </div>
        )}
      </div>

      {!loading && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              background: "white",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <div
              style={{ fontSize: "32px", fontWeight: "700", color: "#3b82f6" }}
            >
              {stats.open}
            </div>
            <div style={{ color: "#6b7280", fontSize: "14px" }}>Open</div>
          </div>
          <div
            style={{
              background: "white",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <div
              style={{ fontSize: "32px", fontWeight: "700", color: "#f59e0b" }}
            >
              {stats.inProgress}
            </div>
            <div style={{ color: "#6b7280", fontSize: "14px" }}>
              In Progress
            </div>
          </div>
          <div
            style={{
              background: "white",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <div
              style={{ fontSize: "32px", fontWeight: "700", color: "#10b981" }}
            >
              {stats.resolved}
            </div>
            <div style={{ color: "#6b7280", fontSize: "14px" }}>Resolved</div>
          </div>
          <div
            style={{
              background: "white",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <div
              style={{ fontSize: "32px", fontWeight: "700", color: "#6b7280" }}
            >
              {stats.closed}
            </div>
            <div style={{ color: "#6b7280", fontSize: "14px" }}>Closed</div>
          </div>
        </div>
      )}

      <div
        style={{
          marginBottom: "24px",
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
        }}
      >
        {["ALL", "OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].map((status) => (
          <button
            key={status}
            onClick={() => {
              setFilterStatus(status);
            }}
            style={{
              padding: "8px 16px",
              background: filterStatus === status ? "#667eea" : "white",
              color: filterStatus === status ? "white" : "#374151",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: filterStatus === status ? "600" : "400",
              transition: "all 0.2s",
            }}
          >
            {status === "IN_PROGRESS"
              ? "In Progress"
              : status.replace("_", " ")}
          </button>
        ))}
      </div>

      {showForm && (
        <div
          style={{
            background: "white",
            padding: "24px",
            borderRadius: "12px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            marginBottom: "24px",
          }}
        >
          <h2 style={{ marginTop: 0, marginBottom: "20px", color: "#111827" }}>
            Create New Complaint
          </h2>
          <form
            onSubmit={handleSubmit}
            style={{ display: "grid", gap: "16px" }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    color: "#374151",
                  }}
                >
                  Room (Optional)
                </label>
                <select
                  value={formData.roomId}
                  onChange={(e) =>
                    setFormData({ ...formData, roomId: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                >
                  <option value="">No Specific Room</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.hostel?.name} - Room {r.roomNo}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "6px",
                  fontWeight: "600",
                  color: "#374151",
                }}
              >
                Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                style={{
                  width: "100%",
                  padding: "10px",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "14px",
                }}
                placeholder="Brief description of the complaint"
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    color: "#374151",
                  }}
                >
                  Category
                </label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                  placeholder="e.g., Cleaning, Electrical, Noise"
                />
              </div>
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "6px",
                  fontWeight: "600",
                  color: "#374151",
                }}
              >
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows="4"
                style={{
                  width: "100%",
                  padding: "10px",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontFamily: "inherit",
                }}
                placeholder="Detailed description of the complaint"
              />
            </div>

            <button
              type="submit"
              style={{
                padding: "12px 24px",
                background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "16px",
                fontWeight: "600",
                marginTop: "8px",
              }}
            >
              Submit Complaint
            </button>
          </form>
        </div>
      )}

      {loading && (
        <p style={{ textAlign: "center", padding: "40px" }}>
          Loading complaints...
        </p>
      )}
      {error && (
        <p
          style={{
            color: "#ef4444",
            padding: "16px",
            background: "#fee2e2",
            borderRadius: "8px",
            marginBottom: "16px",
          }}
        >
          {error}
        </p>
      )}

      {user?.role === "ADMIN" && !selectedStudent && !loading && (
        <div style={{ textAlign: "center", padding: "60px", color: "#6b7280" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>👤</div>
          <p
            style={{ fontSize: "18px", marginBottom: "8px", fontWeight: "600" }}
          >
            No Student Selected
          </p>
          <p>Select a student from the sidebar to view their complaints</p>
        </div>
      )}

      {!loading &&
        user?.role !== "ADMIN" &&
        (!complaints || complaints.length === 0) &&
        !showForm && (
          <div
            style={{ textAlign: "center", padding: "60px", color: "#6b7280" }}
          >
            <p style={{ fontSize: "18px", marginBottom: "8px" }}>
              No complaints found
            </p>
            <p>Click "New Complaint" to create a complaint</p>
          </div>
        )}

      {!loading &&
        user?.role === "ADMIN" &&
        selectedStudent &&
        (!complaints || complaints.length === 0) &&
        !showForm && (
          <div
            style={{ textAlign: "center", padding: "60px", color: "#6b7280" }}
          >
            <p style={{ fontSize: "18px", marginBottom: "8px" }}>
              No complaints found for {selectedStudent.name}
            </p>
            <p>Click "New Complaint" to create one</p>
          </div>
        )}

      {!loading && complaints.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))",
            gap: "20px",
          }}
        >
          {complaints.map((complaint) => (
            <div
              key={complaint.id}
              style={{
                background: "white",
                borderRadius: "12px",
                padding: "20px",
                boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                borderLeft: `4px solid ${getStatusColor(complaint.status)}`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "start",
                  marginBottom: "12px",
                }}
              >
                <div>
                  <h3
                    style={{
                      margin: 0,
                      fontSize: "18px",
                      fontWeight: "700",
                      color: "#111827",
                    }}
                  >
                    {complaint.title}
                  </h3>
                  <p
                    style={{
                      margin: "4px 0",
                      color: "#6b7280",
                      fontSize: "14px",
                    }}
                  >
                    By: {complaint.student?.name} (
                    {complaint.student?.rollNo || "No Roll No"})
                  </p>
                </div>
                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: "12px",
                    fontSize: "12px",
                    fontWeight: "600",
                    background: getStatusColor(complaint.status) + "20",
                    color: getStatusColor(complaint.status),
                  }}
                >
                  {complaint.status}
                </span>
              </div>

              {complaint.room && (
                <p
                  style={{
                    margin: "4px 0",
                    color: "#6b7280",
                    fontSize: "14px",
                  }}
                >
                  <strong>Room:</strong> {complaint.room.hostel?.name} - Room{" "}
                  {complaint.room.roomNo}
                </p>
              )}

              {complaint.category && (
                <p
                  style={{
                    margin: "4px 0",
                    color: "#6b7280",
                    fontSize: "14px",
                  }}
                >
                  <strong>Category:</strong> {complaint.category}
                </p>
              )}

              {complaint.description && (
                <p
                  style={{
                    margin: "8px 0",
                    color: "#374151",
                    fontSize: "14px",
                    lineHeight: "1.5",
                  }}
                >
                  {complaint.description}
                </p>
              )}

              <p
                style={{ margin: "8px 0", color: "#9ca3af", fontSize: "12px" }}
              >
                Created:{" "}
                {complaint.createdAt
                  ? new Date(complaint.createdAt).toLocaleString()
                  : "N/A"}
              </p>

              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  marginTop: "12px",
                  flexWrap: "wrap",
                }}
              >
                {complaint.status === "OPEN" && (
                  <button
                    onClick={() =>
                      handleUpdateStatus(complaint.id, "IN_PROGRESS")
                    }
                    style={{
                      padding: "6px 12px",
                      background: "#f59e0b",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "12px",
                      fontWeight: "600",
                    }}
                  >
                    Mark In Progress
                  </button>
                )}
                {complaint.status === "IN_PROGRESS" && (
                  <button
                    onClick={() => handleUpdateStatus(complaint.id, "RESOLVED")}
                    style={{
                      padding: "6px 12px",
                      background: "#10b981",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "12px",
                      fontWeight: "600",
                    }}
                  >
                    Mark Resolved
                  </button>
                )}
                {complaint.status === "RESOLVED" && (
                  <button
                    onClick={() => handleUpdateStatus(complaint.id, "CLOSED")}
                    style={{
                      padding: "6px 12px",
                      background: "#6b7280",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontSize: "12px",
                      fontWeight: "600",
                    }}
                  >
                    Close
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ComplaintsPage;
