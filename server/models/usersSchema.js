const mongoose = require("mongoose");
const { Schema } = mongoose;

const users = new Schema({
  nama: {
    type: String,
    max: 30,
    required: true,
  },
  password: {
    type: String,
    min: 6,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
});

module.exports = mongoose.model("users", users);
