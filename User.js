const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  // Fields from your UI screenshots
  name: { type: String, required: true },       // Full Name
  idNumber: { type: String, required: true },   // Aadhaar Number
  dob: { type: String, required: true },        // Date of Birth (mm/dd/yyyy)
  income: { type: Number, required: true },     // Annual Household Income
  state: { type: String, required: true },      // State Dropdown
  
  // Fields for System Logic
  age: Number,
  phone: String,
  status: { type: String, default: "Pending" },
  isDuplicate: { type: Boolean, default: false },
  isFraud: { type: Boolean, default: false },
  blockchainTx: String,
  
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("User", userSchema);