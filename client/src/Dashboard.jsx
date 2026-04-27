import { useState, useEffect } from "react";
import axios from "axios";

function Dashboard({ user, setUser }) {
  const API = "http://localhost:5000";

  const logout = () => setUser(null);

  /* ===================================================== */
  /* STATES */
  /* ===================================================== */
  const [studentData, setStudentData] = useState(null);
  const [chat, setChat] = useState([]);
  const [input, setInput] = useState("");
  const [notice, setNotice] = useState("");

  const [form, setForm] = useState({
    username: "",
    password: "",
    parentUsername: "",
    parentPassword: "",
    name: "",
    dob: "",
    sem: "",
    section: ""
  });

  const [updateForm, setUpdateForm] = useState({
    username: "",
    marks: "",
    attendance: ""
  });

  /* ===================================================== */
  /* FETCH STUDENT DATA */
  /* ===================================================== */
  const fetchStudent = async () => {
    try {
      if (user.role === "student") {
        const res = await axios.get(`${API}/student/${user.username}`);
        if (res.data.success) setStudentData(res.data.student);
      }

      if (user.role === "parent") {
        const res = await axios.get(`${API}/parent/${user.username}`);
        if (res.data.success) setStudentData(res.data.student);
      }
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchStudent();
  }, [user]);

  /* ===================================================== */
  /* ADD STUDENT */
  /* ===================================================== */
  const addStudent = async () => {
    try {
      const res = await axios.post(`${API}/add-student`, form);
      alert(res.data.message);
    } catch {
      alert("Error adding student");
    }
  };

  /* ===================================================== */
  /* ADD NOTICE */
  /* ===================================================== */
  const addNotice = async () => {
    if (!notice.trim()) {
      alert("Enter notice");
      return;
    }

    try {
      const res = await axios.post(`${API}/add-notice`, {
        notice
      });

      alert(res.data.message);
      setNotice("");
    } catch {
      alert("Failed to add notice");
    }
  };

  /* ===================================================== */
  /* UPDATE MARKS */
  /* ===================================================== */
  const updateMarks = async () => {
    try {
      const res = await axios.post(`${API}/update-marks`, {
        username: updateForm.username,
        subject: user.subject,
        marks: Number(updateForm.marks),
        attendance: Number(updateForm.attendance)
      });

      alert(res.data.message);
    } catch {
      alert("Update failed");
    }
  };

  /* ===================================================== */
  /* CHATBOT SECURITY RULES */
  /* ===================================================== */
  const sendMessage = async () => {
    if (!input.trim()) return;

    const msg = input.toLowerCase().trim();

    setChat((prev) => [...prev, { sender: "user", text: input }]);
    setInput("");

    try {
      let finalMsg = msg;

      /* STUDENT RULES */
      if (user.role === "student") {
        const allowed = user.username.toLowerCase();

        if (msg.includes("-")) {
          const askedName = msg.split("-")[0];

          if (askedName !== allowed) {
            setChat((prev) => [
              ...prev,
              {
                sender: "bot",
                text: "Access Denied. You can view only your own details."
              }
            ]);
            return;
          }
        } else {
          finalMsg = `${allowed}-${msg}`;
        }
      }

      /* PARENT RULES */
      if (user.role === "parent" && studentData) {
        const child = studentData.username.toLowerCase();

        if (msg.includes("-")) {
          const askedName = msg.split("-")[0];

          if (askedName !== child) {
            setChat((prev) => [
              ...prev,
              {
                sender: "bot",
                text: "Access Denied. You can view only your child's details."
              }
            ]);
            return;
          }
        } else {
          finalMsg = `${child}-${msg}`;
        }
      }

      /* TEACHER RULES */
      if (user.role === "teacher") {
        if (!msg.includes("-")) {
          setChat((prev) => [
            ...prev,
            {
              sender: "bot",
              text: "Use format: chitra-marks / geetanjali-attendance"
            }
          ]);
          return;
        }
      }

      /* SEND TO BACKEND */
      const res = await axios.post(`${API}/chat`, {
        username: user.username,
        role: user.role,
        message: finalMsg
      });

      setChat((prev) => [
        ...prev,
        {
          sender: "bot",
          text: res.data.reply
        }
      ]);
    } catch {
      setChat((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Server error"
        }
      ]);
    }
  };

  /* ===================================================== */
  /* CHAT TITLE */
  /* ===================================================== */
  const getTitle = () => {
    if (user.role === "teacher") return "Teacher Chatbot";
    if (user.role === "student") return "Student Chatbot";
    return "Parent Chatbot";
  };

  return (
    <div className="dashboard">
      {/* TOPBAR */}
      <div className="topbar">
        <h2>🎓 BMSIT Chatbot</h2>
        <button onClick={logout}>Logout</button>
      </div>

      <h3>Welcome, {user.name}</h3>

      {/* CLASS TEACHER */}
      {user.role === "teacher" && user.isClassTeacher && (
        <div className="box">
          <h3>Class Teacher Panel</h3>

          <input
            placeholder="Student Username"
            onChange={(e) =>
              setForm({ ...form, username: e.target.value })
            }
          />

          <input
            placeholder="Password"
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
          />

          <input
            placeholder="Parent Username"
            onChange={(e) =>
              setForm({
                ...form,
                parentUsername: e.target.value
              })
            }
          />

          <input
            placeholder="Parent Password"
            onChange={(e) =>
              setForm({
                ...form,
                parentPassword: e.target.value
              })
            }
          />

          <input
            placeholder="Name"
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
          />

          <input
            placeholder="DOB"
            onChange={(e) =>
              setForm({ ...form, dob: e.target.value })
            }
          />

          <input
            placeholder="Semester"
            onChange={(e) =>
              setForm({ ...form, sem: e.target.value })
            }
          />

          <input
            placeholder="Section"
            onChange={(e) =>
              setForm({ ...form, section: e.target.value })
            }
          />

          <button onClick={addStudent}>Add Student</button>

          <hr />

          <h3>Post Notice</h3>

          <input
            value={notice}
            placeholder="Enter Notice"
            onChange={(e) => setNotice(e.target.value)}
          />

          <button onClick={addNotice}>Add Notice</button>
        </div>
      )}

      {/* SUBJECT TEACHER */}
      {user.role === "teacher" && !user.isClassTeacher && (
        <div className="box">
          <h3>Teacher Panel</h3>
          <p>Subject: {user.subject}</p>

          <input
            placeholder="Student Username"
            onChange={(e) =>
              setUpdateForm({
                ...updateForm,
                username: e.target.value
              })
            }
          />

          <input
            placeholder="Marks"
            onChange={(e) =>
              setUpdateForm({
                ...updateForm,
                marks: e.target.value
              })
            }
          />

          <input
            placeholder="Attendance"
            onChange={(e) =>
              setUpdateForm({
                ...updateForm,
                attendance: e.target.value
              })
            }
          />

          <button onClick={updateMarks}>Update</button>
        </div>
      )}

      {/* STUDENT */}
      {user.role === "student" && studentData && (
        <div className="box">
          <h3>Student Dashboard</h3>
          <p>Name: {studentData.name}</p>
          <p>Sem: {studentData.sem}</p>
          <p>Section: {studentData.section}</p>
        </div>
      )}

      {/* PARENT */}
      {user.role === "parent" && studentData && (
        <div className="box">
          <h3>Parent Dashboard</h3>
          <p>Name: {studentData.name}</p>
          <p>Sem: {studentData.sem}</p>
          <p>Section: {studentData.section}</p>
        </div>
      )}

      {/* COMMON CHATBOT */}
      <div className="box">
        <h3>{getTitle()}</h3>

        <div
          style={{
            height: "220px",
            overflowY: "auto",
            border: "1px solid #ccc",
            padding: "10px",
            marginBottom: "10px"
          }}
        >
          {chat.map((c, i) => (
            <p key={i}>
              <b>{c.sender === "user" ? "You" : "Bot"}:</b> {c.text}
            </p>
          ))}
        </div>

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Example: chitra-marks"
        />

        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

export default Dashboard;