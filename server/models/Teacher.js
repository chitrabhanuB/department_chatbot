const mongoose = require("mongoose");

const teacherSchema = new mongoose.Schema({
  username: String,
  password: String,
  name: String,
  subject: String,
  isClassTeacher: { type: Boolean, default: false }
});

module.exports = mongoose.model("Teacher", teacherSchema);