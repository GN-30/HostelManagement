import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelectedStudent } from "../context/SelectedStudentContext";

function StudentsPage() {
  const navigate = useNavigate();
  const { setSelectedStudent } = useSelectedStudent();
  const [students, setStudents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    rollNo: "",
    department: "",
    yearOfStudy: "",
    gender: "MALE",
    contact: "",
    guardianName: "",
    guardianPhone: "",
    currentRoomId: "",
  });

  useEffect(() => {
    fetchStudents();
    fetchRooms();
  }, []);

  async function fetchStudents() {
    try {
      setLoading(true);
      const res = await fetch("/api/students");
      if (!res.ok) throw new Error("Failed to fetch students");
      const data = await res.json();
      setStudents(data);
      setError(null);
    } catch (err) {
      setError(err.message);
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
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          yearOfStudy: formData.yearOfStudy
            ? parseInt(formData.yearOfStudy)
            : null,
          currentRoom: formData.currentRoomId
            ? { id: parseInt(formData.currentRoomId) }
            : null,
        }),
      });

      if (!res.ok) throw new Error("Failed to create student");
      const data = await res.json();

      // Show credentials
      setCreatedCredentials({
        name: data.student.name,
        email: data.email,
        password: data.password,
      });

      await fetchStudents();
      setFormData({
        name: "",
        rollNo: "",
        department: "",
        yearOfStudy: "",
        gender: "MALE",
        contact: "",
        guardianName: "",
        guardianPhone: "",
        currentRoomId: "",
      });
      setShowForm(false);
    } catch (err) {
      setError(err.message);
    }
  }

  function handleStudentClick(student) {
    setSelectedStudent(student);
    navigate("/dashboard");
  }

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
          Student Profiles
        </h1>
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
          {showForm ? "✕ Cancel" : "+ Add Student"}
        </button>
      </div>

      {createdCredentials && (
        <div
          style={{
            background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
            padding: "24px",
            borderRadius: "12px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            marginBottom: "24px",
            color: "white",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "start",
              marginBottom: "16px",
            }}
          >
            <h2 style={{ margin: 0, fontSize: "20px", fontWeight: "700" }}>
              ✅ Student Created Successfully!
            </h2>
            <button
              onClick={() => setCreatedCredentials(null)}
              style={{
                background: "rgba(255,255,255,0.2)",
                border: "none",
                borderRadius: "50%",
                width: "28px",
                height: "28px",
                color: "white",
                cursor: "pointer",
                fontSize: "18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              ×
            </button>
          </div>
          <div
            style={{
              background: "rgba(255,255,255,0.15)",
              padding: "16px",
              borderRadius: "8px",
            }}
          >
            <p style={{ margin: "0 0 12px 0", fontWeight: "600" }}>
              Login Credentials for {createdCredentials.name}:
            </p>
            <div style={{ display: "grid", gap: "8px" }}>
              <div>
                <strong>Username/Email:</strong> {createdCredentials.email}
              </div>
              <div>
                <strong>Password:</strong> {createdCredentials.password}
              </div>
            </div>
            <p style={{ margin: "12px 0 0 0", fontSize: "14px", opacity: 0.9 }}>
              ⚠️ Please save these credentials. The student will use them to
              login.
            </p>
          </div>
        </div>
      )}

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
            Add New Student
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
                  Name *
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
                    padding: "10px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                />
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
                  Roll Number
                </label>
                <input
                  type="text"
                  value={formData.rollNo}
                  onChange={(e) =>
                    setFormData({ ...formData, rollNo: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                />
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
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
                  Department
                </label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) =>
                    setFormData({ ...formData, department: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                />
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
                  Year of Study
                </label>
                <input
                  type="number"
                  value={formData.yearOfStudy}
                  onChange={(e) =>
                    setFormData({ ...formData, yearOfStudy: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                />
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
                  Gender
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) =>
                    setFormData({ ...formData, gender: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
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
                  Contact
                </label>
                <input
                  type="text"
                  value={formData.contact}
                  onChange={(e) =>
                    setFormData({ ...formData, contact: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                />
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
                  Current Room
                </label>
                <select
                  value={formData.currentRoomId}
                  onChange={(e) =>
                    setFormData({ ...formData, currentRoomId: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                >
                  <option value="">No Room Assigned</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.hostel?.name} - Room {r.roomNo}
                    </option>
                  ))}
                </select>
              </div>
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
                  Guardian Name
                </label>
                <input
                  type="text"
                  value={formData.guardianName}
                  onChange={(e) =>
                    setFormData({ ...formData, guardianName: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                />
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
                  Guardian Phone
                </label>
                <input
                  type="text"
                  value={formData.guardianPhone}
                  onChange={(e) =>
                    setFormData({ ...formData, guardianPhone: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                  }}
                />
              </div>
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
              Create Student
            </button>
          </form>
        </div>
      )}

      {loading && (
        <p style={{ textAlign: "center", padding: "40px" }}>
          Loading students...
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

      {!loading && !error && students.length === 0 && !showForm && (
        <div style={{ textAlign: "center", padding: "60px", color: "#6b7280" }}>
          <p style={{ fontSize: "18px", marginBottom: "8px" }}>
            No students found
          </p>
          <p>Click "Add Student" to create your first student profile</p>
        </div>
      )}

      {!loading && students.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
            gap: "20px",
          }}
        >
          {students.map((student) => (
            <div
              key={student.id}
              style={{
                background: "white",
                borderRadius: "12px",
                padding: "20px",
                boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                borderTop: "4px solid #667eea",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "12px",
                }}
              >
                <h3
                  style={{
                    margin: 0,
                    fontSize: "20px",
                    fontWeight: "700",
                    color: "#667eea",
                    cursor: "pointer",
                    textDecoration: "underline",
                    transition: "color 0.2s",
                  }}
                  onClick={() => handleStudentClick(student)}
                  onMouseEnter={(e) => (e.target.style.color = "#764ba2")}
                  onMouseLeave={(e) => (e.target.style.color = "#667eea")}
                  title="Click to view student dashboard"
                >
                  {student.name}
                </h3>
                <button
                  onClick={() => handleDeleteStudent(student.id)}
                  style={{
                    padding: "6px 12px",
                    background: "#ef4444",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "12px",
                    fontWeight: "600",
                  }}
                  title="Delete student"
                >
                  🗑️ Delete
                </button>
              </div>
              <div style={{ display: "grid", gap: "8px" }}>
                <p style={{ margin: 0, color: "#6b7280", fontSize: "14px" }}>
                  <strong>Roll No:</strong> {student.rollNo || "N/A"}
                </p>
                <p style={{ margin: 0, color: "#6b7280", fontSize: "14px" }}>
                  <strong>Department:</strong> {student.department || "N/A"}
                </p>
                <p style={{ margin: 0, color: "#6b7280", fontSize: "14px" }}>
                  <strong>Year:</strong> {student.yearOfStudy || "N/A"} |{" "}
                  <strong>Gender:</strong> {student.gender || "N/A"}
                </p>
                <p style={{ margin: 0, color: "#6b7280", fontSize: "14px" }}>
                  <strong>Room:</strong>{" "}
                  {student.currentRoom
                    ? `${student.currentRoom.hostel?.name} - Room ${student.currentRoom.roomNo}`
                    : "Not Assigned"}
                </p>
                <p style={{ margin: 0, color: "#6b7280", fontSize: "14px" }}>
                  <strong>Contact:</strong> {student.contact || "N/A"}
                </p>
                {student.guardianName && (
                  <p style={{ margin: 0, color: "#6b7280", fontSize: "14px" }}>
                    <strong>Guardian:</strong> {student.guardianName} (
                    {student.guardianPhone || "N/A"})
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default StudentsPage;
