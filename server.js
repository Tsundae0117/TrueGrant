const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const crypto = require("crypto");
const User = require("./User");

const app = express();

// --- 1. CRITICAL MIDDLEWARE (Fixes the 'undefined' error) ---
app.use(cors());
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));

// --- 2. UTILITY FUNCTIONS ---

// Calculate Age from "mm/dd/yyyy"
function calculateAge(dobString) {
  const birthDate = new Date(dobString);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

// Eligibility Check Logic
const runEligibilityCheck = (income, age) => {
  return (income < 50000 && age >= 18) ? "Eligible" : "Ineligible";
};

// --- 3. ROUTES ---

// [CREATE] Submit Application
app.post("/api/apply", async (req, res) => {
  try {
    const userData = req.body;

    // Safety Check: Ensure data exists before reading 'dob'
    if (!userData || !userData.dob || !userData.income) {
      return res.status(400).json({ error: "Missing required fields (Name, DOB, or Income)" });
    }

    // 1. Logic Calculations
    const age = calculateAge(userData.dob);
    const status = runEligibilityCheck(userData.income, age);
    
    // 2. Duplicate & Fraud Checks
    const existingID = await User.findOne({ idNumber: userData.idNumber });
    const isDuplicate = !!existingID;
    const isFraud = (userData.income > 10000000) || (existingID && existingID.name !== userData.name);

    // 3. Mock Blockchain Transaction
    const txHash = "tx_" + crypto.randomBytes(4).toString("hex");

    // 4. Save to MongoDB
    const newUser = await User.create({
      ...userData,
      age: age,
      status: status,
      isDuplicate: isDuplicate,
      isFraud: isFraud,
      blockchainTx: txHash
    });

    res.status(201).json({ message: "Processed Successfully", data: newUser });

  } catch (error) {
    console.error("❌ Server Error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// [READ] View All Applications
app.get("/api/applications", async (req, res) => {
  try {
    const allApps = await User.find().sort({ createdAt: -1 });
    res.json(allApps);
  } catch (error) {
    res.status(500).json({ error: "Fetch failed" });
  }
});

// [DELETE] Remove by MongoDB ID
app.delete("/api/applications/:id", async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Delete failed" });
  }
});

// --- 4. DATABASE CONNECTION ---
const MONGO_URI = "mongodb://24ug1bycs101_db_user:u_LFdX_Fyf926gA@ac-cakcld1-shard-00-00.azksbdz.mongodb.net:27017,ac-cakcld1-shard-00-01.azksbdz.mongodb.net:27017,ac-cakcld1-shard-00-02.azksbdz.mongodb.net:27017/?ssl=true&replicaSet=atlas-hv9roj-shard-0&authSource=admin&appName=Cluster0"; 

mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected & Ready"))
  .catch(err => console.log("❌ DB Error:", err));

// --- 5. START SERVER ---
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 MASTER SERVER RUNNING: http://localhost:${PORT}`);
});