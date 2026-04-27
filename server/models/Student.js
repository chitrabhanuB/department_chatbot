const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  username: String,
  password: String,

  parentUsername: String,
  parentPassword: String,

  name: String,
  dob: String,
  sem: Number,
  section: String,

  attendance: {
    gen_ai: { type: Number, default: 0 },
    ml: { type: Number, default: 0 },
    cd: { type: Number, default: 0 },
    oe: { type: Number, default: 0 },
    esu: { type: Number, default: 0 },
    cloud: { type: Number, default: 0 }
  },

  marks: {
    gen_ai: { type: Number, default: 0 },
    ml: { type: Number, default: 0 },
    cd: { type: Number, default: 0 },
    oe: { type: Number, default: 0 },
    esu: { type: Number, default: 0 },
    cloud: { type: Number, default: 0 }
  }
});

module.exports = mongoose.model("Student", studentSchema);