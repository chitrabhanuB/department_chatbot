const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const Student = require("./models/Student");
const Teacher = require("./models/Teacher");

const app = express();

app.use(cors());
app.use(express.json());

/* ---------------- DATABASE ---------------- */
mongoose.connect(process.env.MONGO_URI)
.then(async () => {
  console.log("MongoDB Connected");

  const count = await Teacher.countDocuments();

  if (count === 0) {
    await Teacher.insertMany([
      { username: "pradeep", password: "pradeep_123", name: "Pradeep Sir", subject: "gen_ai" },
      { username: "jennie", password: "jennie_123", name: "Jennie Maam", subject: "ml" },
      { username: "archana", password: "archana_123", name: "Archana Maam", subject: "cd", isClassTeacher: true },
      { username: "uday", password: "uday_123", name: "Uday Sir", subject: "oe" },
      { username: "geetha", password: "geetha_123", name: "Geetha Maam", subject: "esu" },
      { username: "harshita", password: "harshita_123", name: "Harshita Maam", subject: "cloud" }
    ]);
  }
})
.catch(err => console.log(err));

/* ---------------- LOGIN ---------------- */
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const teacher = await Teacher.findOne({ username, password });

    if (teacher) {
      return res.json({
        success: true,
        role: "teacher",
        name: teacher.name,
        subject: teacher.subject,
        isClassTeacher: teacher.isClassTeacher
      });
    }

    const student = await Student.findOne({ username, password });

    if (student) {
      return res.json({
        success: true,
        role: "student",
        name: student.name,
        username: student.username
      });
    }

    const parent = await Student.findOne({
      parentUsername: username,
      parentPassword: password
    });

    if (parent) {
      return res.json({
        success: true,
        role: "parent",
        name: parent.name,
        username: parent.parentUsername
      });
    }

    res.json({ success: false });

  } catch (err) {
    res.status(500).json({ success: false });
  }
});

/* ---------------- ADD STUDENT ---------------- */
app.post("/add-student", async (req, res) => {
  try {
    const existing = await Student.findOne({ username: req.body.username });

    if (existing) {
      return res.json({ success: false, message: "Student exists" });
    }

    const newStudent = new Student({
      ...req.body,
      marks: {
        gen_ai: 0, ml: 0, cd: 0, oe: 0, esu: 0, cloud: 0
      },
      attendance: {
        gen_ai: 0, ml: 0, cd: 0, oe: 0, esu: 0, cloud: 0
      }
    });

    await newStudent.save();

    res.json({ success: true, message: "Student added" });

  } catch (err) {
    res.status(500).json({ success: false });
  }
});

/* ---------------- GET STUDENT ---------------- */
app.get("/student/:username", async (req, res) => {
  try {
    const student = await Student.findOne({ username: req.params.username });

    if (!student) {
      return res.json({ success: false });
    }

    res.json({ success: true, student });

  } catch (err) {
    res.status(500).json({ success: false });
  }
});

/* ---------------- UPDATE MARKS ---------------- */
app.post("/update-marks", async (req, res) => {
  try {
    const { username, subject, marks, attendance } = req.body;

    const student = await Student.findOne({ username });

    if (!student) {
      return res.json({ success: false });
    }

    student.marks[subject] = marks;
    student.attendance[subject] = attendance;

    await student.save();

    res.json({ success: true, message: "Updated" });

  } catch (err) {
    res.status(500).json({ success: false });
  }
});

/* ---------------- CHATBOT (FINAL CLEAN VERSION) ---------------- */
app.post("/chat", async (req, res) => {
  try {
    const { username, role, message } = req.body;

    const msg = message.toLowerCase().trim();

    let student = null;
    let command = "";

    /* ======================================= */
    /* STUDENT LOGIN */
    /* ======================================= */
    if (role === "student") {
      student = await Student.findOne({ username });
      command = msg;
    }

    /* ======================================= */
    /* PARENT LOGIN */
    /* ======================================= */
    else if (role === "parent") {
      student = await Student.findOne({
        parentUsername: username
      });
      command = msg;
    }

    /* ======================================= */
    /* TEACHER LOGIN */
    /* Example: chitra-marks */
    /* ======================================= */
    else if (role === "teacher") {
      if (!msg.includes("-")) {
        return res.json({
          reply:
            "Use format: chitra-marks / chitra-attendance"
        });
      }

      const parts = msg.split("-");

      const targetUsername = parts[0];
      command = parts[1];

      student = await Student.findOne({
        username: targetUsername
      });
    }

    if (!student) {
      return res.json({
        reply: "Student not found"
      });
    }

    /* ======================================= */
    /* MARKS */
    /* ======================================= */
    if (command.includes("mark")) {
      return res.json({
        reply: `
Student: ${student.name}

Gen AI: ${student.marks.gen_ai}
ML: ${student.marks.ml}
CD: ${student.marks.cd}
OE: ${student.marks.oe}
ESU: ${student.marks.esu}
Cloud: ${student.marks.cloud}
        `
      });
    }

    /* ======================================= */
    /* ATTENDANCE */
    /* ======================================= */
    if (command.includes("attend")) {
      return res.json({
        reply: `
Student: ${student.name}

Gen AI: ${student.attendance.gen_ai}%
ML: ${student.attendance.ml}%
CD: ${student.attendance.cd}%
OE: ${student.attendance.oe}%
ESU: ${student.attendance.esu}%
Cloud: ${student.attendance.cloud}%
        `
      });
    }

    /* ======================================= */
    /* DETAILS */
    /* ======================================= */
    if (command.includes("detail")) {
      return res.json({
        reply: `
Name: ${student.name}
Semester: ${student.sem}
Section: ${student.section}
DOB: ${student.dob}
        `
      });
    }

    return res.json({
      reply: "Ask: marks / attendance / details"
    });

  } catch (err) {
    res.status(500).json({
      reply: "Server error"
    });
  }
});

/* ---------------- PARENT ---------------- */
app.get("/parent/:username", async (req, res) => {
  try {
    const student = await Student.findOne({
      parentUsername: req.params.username
    });

    if (!student) {
      return res.json({ success: false });
    }

    res.json({ success: true, student });

  } catch (err) {
    res.status(500).json({ success: false });
  }
});

/* ---------------- SERVER ---------------- */
app.listen(process.ensv.PORT, () => {
  console.log("Server running");
});