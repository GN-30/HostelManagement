import React, { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { useAuth } from "../context/AuthContext";
import { useSelectedStudent } from "../context/SelectedStudentContext";

function AttendancePage() {
  const { user } = useAuth();
  const { selectedStudent } = useSelectedStudent();
  const studentId =
    user?.role === "ADMIN" && selectedStudent ? selectedStudent.id : user?.id;
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [stats, setStats] = useState({
    present: 0,
    absent: 0,
    late: 0,
    onLeave: 0,
    totalDays: 0,
    attendanceRate: 0,
  });
  const [students, setStudents] = useState([]);
  const [showMarkForm, setShowMarkForm] = useState(false);
  const [markFormData, setMarkFormData] = useState({
    studentId: "",
    date: new Date().toISOString().split("T")[0],
    status: "PRESENT",
    remarks: "",
  });

  async function fetchAttendance() {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/attendance/student/${studentId}`);
      if (!res.ok) {
        throw new Error("Failed to fetch attendance");
      }
      const data = await res.json();
      setAttendance(data || []);
      calculateStats(data || []);
    } catch (err) {
      console.error("Error fetching attendance:", err);
      setError(err.message);
      setAttendance([]);
    } finally {
      setLoading(false);
    }
  }

  function calculateStats(records) {
    const present = records.filter((r) => r.status === "PRESENT").length;
    const absent = records.filter((r) => r.status === "ABSENT").length;
    const late = records.filter((r) => r.status === "LATE").length;
    const onLeave = records.filter((r) => r.status === "ON_LEAVE").length;
    const totalDays = records.length;
    const attendanceRate =
      totalDays > 0 ? ((present / totalDays) * 100).toFixed(1) : 0;

    setStats({
      present,
      absent,
      late,
      onLeave,
      totalDays,
      attendanceRate,
    });
  }

  async function fetchStudents() {
    try {
      const res = await fetch("/api/students");
      if (res.ok) {
        const data = await res.json();
        setStudents(data);
      }
    } catch (err) {
      console.error("Failed to fetch students:", err);
    }
  }

  async function handleMarkAttendance(e) {
    e.preventDefault();
    try {
      const studentToMark = selectedStudent
        ? selectedStudent.id
        : markFormData.studentId;
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student: { id: parseInt(studentToMark) },
          date: markFormData.date,
          status: markFormData.status,
          remarks: markFormData.remarks || null,
        }),
      });

      if (!res.ok) throw new Error("Failed to mark attendance");
      setMarkFormData({
        studentId: "",
        date: new Date().toISOString().split("T")[0],
        status: "PRESENT",
        remarks: "",
      });
      setShowMarkForm(false);
      // Refresh attendance if viewing the marked student
      if (studentId == studentToMark) {
        fetchAttendance();
      }
    } catch (err) {
      setError(err.message);
    }
  }

  const pieData = [
    { name: "Present", value: stats.present, color: "#10b981" },
    { name: "Absent", value: stats.absent, color: "#ef4444" },
    { name: "Late", value: stats.late, color: "#f59e0b" },
    { name: "On Leave", value: stats.onLeave, color: "#6366f1" },
  ].filter((item) => item.value > 0);

  const getStatusColor = (status) => {
    switch (status) {
      case "PRESENT":
        return "#10b981";
      case "ABSENT":
        return "#ef4444";
      case "LATE":
        return "#f59e0b";
      case "ON_LEAVE":
        return "#3b82f6";
      default:
        return "#6b7280";
    }
  };

  useEffect(() => {
    if (user && studentId) {
      fetchAttendance();
    }
    if (user?.role === "ADMIN") {
      fetchStudents();
    }
  }, [selectedDate, user, studentId]);

  // Filter attendance by selected date
  const filteredAttendance = attendance.filter((a) => a.date === selectedDate);

  return (
    <div style={{ padding: "24px" }}>
      <h1
        style={{
          fontSize: "32px",
          fontWeight: "700",
          marginBottom: "8px",
          color: "#1f2937",
        }}
      >
        {user?.role === "ADMIN" && selectedStudent
          ? `${selectedStudent.name}'s Attendance`
          : "My Attendance"}
      </h1>
      <p style={{ color: "#6b7280", marginBottom: "32px" }}>
        {user?.role === "ADMIN" && selectedStudent
          ? `Viewing attendance records for ${selectedStudent.name}`
          : user?.role === "ADMIN" && !selectedStudent
          ? "Please select a student from the sidebar to view attendance"
          : "View and track your attendance records"}
      </p>
      {user?.role === "ADMIN" && !selectedStudent && (
        <div
          style={{
            padding: "40px",
            textAlign: "center",
            background: "white",
            borderRadius: "12px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            color: "#9ca3af",
          }}
        >
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>👤</div>
          <div
            style={{ fontSize: "18px", fontWeight: "600", marginBottom: "8px" }}
          >
            No Student Selected
          </div>
          <div style={{ fontSize: "14px" }}>
            Select a student from the sidebar to view their attendance records
          </div>
        </div>
      )}

      {/* Stats Cards */}
      {!loading && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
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
              style={{ fontSize: "32px", fontWeight: "700", color: "#10b981" }}
            >
              {stats.present}
            </div>
            <div style={{ color: "#6b7280", fontSize: "14px" }}>Present</div>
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
              style={{ fontSize: "32px", fontWeight: "700", color: "#ef4444" }}
            >
              {stats.absent}
            </div>
            <div style={{ color: "#6b7280", fontSize: "14px" }}>Absent</div>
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
              {stats.late}
            </div>
            <div style={{ color: "#6b7280", fontSize: "14px" }}>Late</div>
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
              style={{ fontSize: "32px", fontWeight: "700", color: "#6366f1" }}
            >
              {stats.onLeave}
            </div>
            <div style={{ color: "#6b7280", fontSize: "14px" }}>On Leave</div>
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
              style={{
                fontSize: "32px",
                fontWeight: "700",
                color: stats.attendanceRate >= 75 ? "#10b981" : "#ef4444",
              }}
            >
              {stats.attendanceRate}%
            </div>
            <div style={{ color: "#6b7280", fontSize: "14px" }}>
              Attendance Rate
            </div>
          </div>
        </div>
      )}

      {/* Pie Chart */}
      {!loading && pieData.length > 0 && (
        <div
          style={{
            background: "white",
            padding: "24px",
            borderRadius: "12px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            marginBottom: "24px",
          }}
        >
          <h2
            style={{
              fontSize: "20px",
              fontWeight: "600",
              marginBottom: "20px",
              color: "#1f2937",
            }}
          >
            Attendance Distribution
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Date Filter */}
      <div
        style={{
          background: "white",
          padding: "20px",
          borderRadius: "12px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          marginBottom: "24px",
        }}
      >
        <label
          style={{
            display: "block",
            marginBottom: "8px",
            color: "#1f2937",
            fontWeight: "600",
          }}
        >
          Filter by Date
        </label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          style={{
            padding: "10px",
            border: "2px solid #e5e7eb",
            borderRadius: "8px",
            fontSize: "16px",
            width: "250px",
          }}
        />
      </div>

      {/* Mark Attendance Form - Admin Only */}
      {user?.role === "ADMIN" && (
        <div
          style={{
            background: "white",
            padding: "24px",
            borderRadius: "12px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            <h2
              style={{
                fontSize: "20px",
                fontWeight: "600",
                margin: 0,
                color: "#1f2937",
              }}
            >
              Mark Attendance
            </h2>
            <button
              onClick={() => setShowMarkForm(!showMarkForm)}
              style={{
                padding: "8px 16px",
                background: showMarkForm ? "#ef4444" : "#10b981",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "600",
              }}
            >
              {showMarkForm ? "Cancel" : "Mark Attendance"}
            </button>
          </div>

          {showMarkForm && (
            <form onSubmit={handleMarkAttendance} style={{ marginTop: "20px" }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "16px",
                  marginBottom: "20px",
                }}
              >
                {!selectedStudent && (
                  <div>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "6px",
                        fontWeight: "600",
                        color: "#374151",
                      }}
                    >
                      Student *
                    </label>
                    <select
                      value={markFormData.studentId}
                      onChange={(e) =>
                        setMarkFormData({
                          ...markFormData,
                          studentId: e.target.value,
                        })
                      }
                      required
                      style={{
                        width: "100%",
                        padding: "10px",
                        border: "1px solid #d1d5db",
                        borderRadius: "8px",
                        fontSize: "14px",
                      }}
                    >
                      <option value="">Select Student</option>
                      {students.map((student) => (
                        <option key={student.id} value={student.id}>
                          {student.name} ({student.rollNo || "No Roll No"})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "6px",
                      fontWeight: "600",
                      color: "#374151",
                    }}
                  >
                    Date *
                  </label>
                  <input
                    type="date"
                    value={markFormData.date}
                    onChange={(e) =>
                      setMarkFormData({
                        ...markFormData,
                        date: e.target.value,
                      })
                    }
                    required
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
                    Status *
                  </label>
                  <select
                    value={markFormData.status}
                    onChange={(e) =>
                      setMarkFormData({
                        ...markFormData,
                        status: e.target.value,
                      })
                    }
                    required
                    style={{
                      width: "100%",
                      padding: "10px",
                      border: "1px solid #d1d5db",
                      borderRadius: "8px",
                      fontSize: "14px",
                    }}
                  >
                    <option value="PRESENT">Present</option>
                    <option value="ABSENT">Absent</option>
                    <option value="LATE">Late</option>
                    <option value="ON_LEAVE">On Leave</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "6px",
                    fontWeight: "600",
                    color: "#374151",
                  }}
                >
                  Remarks (Optional)
                </label>
                <textarea
                  value={markFormData.remarks}
                  onChange={(e) =>
                    setMarkFormData({
                      ...markFormData,
                      remarks: e.target.value,
                    })
                  }
                  rows="3"
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                    fontFamily: "inherit",
                  }}
                  placeholder="Add any remarks..."
                />
              </div>

              <button
                type="submit"
                style={{
                  padding: "12px 24px",
                  background:
                    "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "16px",
                  fontWeight: "600",
                }}
              >
                Submit Attendance
              </button>
            </form>
          )}
        </div>
      )}

      {/* Attendance Records */}
      <div
        style={{
          background: "white",
          padding: "24px",
          borderRadius: "12px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        }}
      >
        <h2
          style={{
            fontSize: "20px",
            fontWeight: "600",
            marginBottom: "20px",
            color: "#1f2937",
          }}
        >
          Attendance Records{" "}
          {selectedDate && `for ${new Date(selectedDate).toLocaleDateString()}`}
        </h2>

        {loading ? (
          <div
            style={{ textAlign: "center", padding: "40px", color: "#9ca3af" }}
          >
            Loading...
          </div>
        ) : error ? (
          <div
            style={{
              background: "#fee",
              color: "#c33",
              padding: "16px",
              borderRadius: "8px",
              marginBottom: "16px",
            }}
          >
            {error}
          </div>
        ) : filteredAttendance.length === 0 ? (
          <div
            style={{ textAlign: "center", padding: "40px", color: "#9ca3af" }}
          >
            No attendance records found for this date
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #e5e7eb" }}>
                  <th
                    style={{
                      padding: "12px",
                      textAlign: "left",
                      color: "#6b7280",
                      fontWeight: "600",
                    }}
                  >
                    Date
                  </th>
                  <th
                    style={{
                      padding: "12px",
                      textAlign: "left",
                      color: "#6b7280",
                      fontWeight: "600",
                    }}
                  >
                    Status
                  </th>
                  <th
                    style={{
                      padding: "12px",
                      textAlign: "left",
                      color: "#6b7280",
                      fontWeight: "600",
                    }}
                  >
                    Check In
                  </th>
                  <th
                    style={{
                      padding: "12px",
                      textAlign: "left",
                      color: "#6b7280",
                      fontWeight: "600",
                    }}
                  >
                    Check Out
                  </th>
                  <th
                    style={{
                      padding: "12px",
                      textAlign: "left",
                      color: "#6b7280",
                      fontWeight: "600",
                    }}
                  >
                    Remarks
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredAttendance.map((record) => (
                  <tr
                    key={record.id}
                    style={{ borderBottom: "1px solid #e5e7eb" }}
                  >
                    <td style={{ padding: "12px", color: "#1f2937" }}>
                      {new Date(record.date).toLocaleDateString()}
                    </td>
                    <td style={{ padding: "12px" }}>
                      <span
                        style={{
                          padding: "4px 12px",
                          borderRadius: "12px",
                          fontSize: "12px",
                          fontWeight: "600",
                          background:
                            record.status === "PRESENT"
                              ? "#d1fae5"
                              : record.status === "ABSENT"
                              ? "#fee2e2"
                              : record.status === "LATE"
                              ? "#fef3c7"
                              : "#e0e7ff",
                          color:
                            record.status === "PRESENT"
                              ? "#065f46"
                              : record.status === "ABSENT"
                              ? "#991b1b"
                              : record.status === "LATE"
                              ? "#92400e"
                              : "#3730a3",
                        }}
                      >
                        {record.status}
                      </span>
                    </td>
                    <td style={{ padding: "12px", color: "#6b7280" }}>
                      {record.checkInTime
                        ? new Date(record.checkInTime).toLocaleTimeString()
                        : "-"}
                    </td>
                    <td style={{ padding: "12px", color: "#6b7280" }}>
                      {record.checkOutTime
                        ? new Date(record.checkOutTime).toLocaleTimeString()
                        : "-"}
                    </td>
                    <td style={{ padding: "12px", color: "#6b7280" }}>
                      {record.remarks || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AttendancePage;
