import React, { useState, useEffect } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { useAuth } from "../context/AuthContext";
import { useSelectedStudent } from "../context/SelectedStudentContext";

function StudentDashboard() {
  const { user } = useAuth();
  const { selectedStudent } = useSelectedStudent();
  const studentId =
    user?.role === "ADMIN" && selectedStudent ? selectedStudent.id : user?.id;
  const [student, setStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    present: 0,
    absent: 0,
    late: 0,
    onLeave: 0,
    totalDays: 0,
    attendanceRate: 0,
  });

  useEffect(() => {
    if (user && studentId) {
      fetchStudentData();
      fetchAttendanceData();
    }
  }, [user, studentId, selectedStudent]);

  const handleRefresh = () => {
    if (user && studentId) {
      fetchStudentData();
      fetchAttendanceData();
    }
  };

  async function fetchStudentData() {
    try {
      const res = await fetch(`/api/students/${studentId}`);
      if (res.ok) {
        const data = await res.json();
        setStudent(data);
      } else {
        console.error("Failed to fetch student data:", res.status);
      }
    } catch (err) {
      console.error("Failed to fetch student:", err);
    }
  }

  async function fetchAttendanceData() {
    try {
      setLoading(true);
      const res = await fetch(`/api/attendance/student/${studentId}`);
      if (res.ok) {
        const data = await res.json();
        setAttendance(data || []);
        calculateStats(data || []);
      }
    } catch (err) {
      console.error("Failed to fetch attendance:", err);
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

  const pieData = [
    { name: "Present", value: stats.present, color: "#10b981" },
    { name: "Absent", value: stats.absent, color: "#ef4444" },
    { name: "Late", value: stats.late, color: "#f59e0b" },
    { name: "On Leave", value: stats.onLeave, color: "#6366f1" },
  ].filter((item) => item.value > 0);

  // Monthly attendance data for bar chart
  const monthlyData = attendance.reduce((acc, record) => {
    const month = new Date(record.date).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
    if (!acc[month]) {
      acc[month] = { present: 0, absent: 0, late: 0, onLeave: 0 };
    }
    if (record.status === "PRESENT") acc[month].present++;
    else if (record.status === "ABSENT") acc[month].absent++;
    else if (record.status === "LATE") acc[month].late++;
    else if (record.status === "ON_LEAVE") acc[month].onLeave++;
    return acc;
  }, {});

  const barChartData = Object.entries(monthlyData).map(([month, data]) => ({
    month,
    present: data.present,
    absent: data.absent,
    late: data.late,
    onLeave: data.onLeave,
  }));

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <div style={{ fontSize: "18px", color: "#666" }}>Loading...</div>
      </div>
    );
  }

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
          ? `${selectedStudent.name}'s Dashboard`
          : "Student Dashboard"}
      </h1>
      <p style={{ color: "#6b7280", marginBottom: "32px" }}>
        {user?.role === "ADMIN" && selectedStudent
          ? `Viewing dashboard for ${selectedStudent.name}`
          : `Welcome back, ${student?.name || user?.name}!`}
      </p>

      {/* Student Info Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "20px",
          marginBottom: "32px",
        }}
      >
        <div
          style={{
            background: "white",
            padding: "24px",
            borderRadius: "12px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          }}
        >
          <div
            style={{ color: "#6b7280", fontSize: "14px", marginBottom: "8px" }}
          >
            Roll Number
          </div>
          <div
            style={{ fontSize: "24px", fontWeight: "700", color: "#1f2937" }}
          >
            {student?.rollNo || "N/A"}
          </div>
        </div>

        <div
          style={{
            background: "white",
            padding: "24px",
            borderRadius: "12px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          }}
        >
          <div
            style={{ color: "#6b7280", fontSize: "14px", marginBottom: "8px" }}
          >
            Email
          </div>
          <div
            style={{ fontSize: "16px", fontWeight: "600", color: "#1f2937" }}
          >
            {student?.email || user?.email}
          </div>
        </div>

        <div
          style={{
            background: "white",
            padding: "24px",
            borderRadius: "12px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          }}
        >
          <div
            style={{ color: "#6b7280", fontSize: "14px", marginBottom: "8px" }}
          >
            Room
          </div>
          <div
            style={{ fontSize: "20px", fontWeight: "700", color: "#1f2937" }}
          >
            {student?.currentRoom
              ? `${student.currentRoom.roomNo} - ${
                  student.currentRoom.hostel?.name || ""
                }`
              : "Not Assigned"}
          </div>
        </div>

        <div
          style={{
            background: "white",
            padding: "24px",
            borderRadius: "12px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          }}
        >
          <div
            style={{ color: "#6b7280", fontSize: "14px", marginBottom: "8px" }}
          >
            Attendance Rate
          </div>
          <div
            style={{
              fontSize: "32px",
              fontWeight: "700",
              color: stats.attendanceRate >= 75 ? "#10b981" : "#ef4444",
            }}
          >
            {stats.attendanceRate}%
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: "24px",
          marginBottom: "32px",
        }}
      >
        {/* Pie Chart */}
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
            Attendance Overview
          </h2>
          {pieData.length > 0 ? (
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
          ) : (
            <div
              style={{ textAlign: "center", padding: "40px", color: "#9ca3af" }}
            >
              No attendance data available
            </div>
          )}
        </div>

        {/* Bar Chart */}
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
            Monthly Attendance Trend
          </h2>
          {barChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="present" fill="#10b981" name="Present" />
                <Bar dataKey="absent" fill="#ef4444" name="Absent" />
                <Bar dataKey="late" fill="#f59e0b" name="Late" />
                <Bar dataKey="onLeave" fill="#6366f1" name="On Leave" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div
              style={{ textAlign: "center", padding: "40px", color: "#9ca3af" }}
            >
              No monthly data available
            </div>
          )}
        </div>
      </div>

      {/* Recent Attendance */}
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
          Recent Attendance Records
        </h2>
        {attendance.length > 0 ? (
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
                    Remarks
                  </th>
                </tr>
              </thead>
              <tbody>
                {attendance.slice(0, 10).map((record) => (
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
                      {record.remarks || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div
            style={{ textAlign: "center", padding: "40px", color: "#9ca3af" }}
          >
            No attendance records found
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentDashboard;
