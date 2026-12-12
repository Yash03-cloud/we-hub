const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, default: "", trim: true },
  email: { type: String, required: true, trim: true },
  phone: { type: String, default: "" },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  newsletter: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const reportSchema = new mongoose.Schema({
  name: { type: String, default: "Anonymous" },
  location: { type: String, default: "Unknown" },
  latitude: { type: Number, default: null },
  longitude: { type: Number, default: null },
  description: { type: String, required: true },
  contact: { type: String, default: "" },
  status: { type: String, enum: ["active", "resolved"], default: "active" },
  date: { type: Date, default: Date.now },
});

const locationSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  displayName: { type: String, default: "User" },
  latitude: { type: Number, default: null },
  longitude: { type: Number, default: null },
  event: { type: String, default: "update" },
  live: { type: Boolean, default: true },
  timestamp: { type: Date, default: Date.now },
});

const sosSchema = new mongoose.Schema({
  number: { type: String, required: true },
  latitude: { type: Number, default: null },
  longitude: { type: Number, default: null },
  createdAt: { type: Date, default: Date.now },
});

const selfDefenceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  training: { type: String, required: true },
  message: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = {
  Contact: mongoose.model("Contact", contactSchema),
  Report: mongoose.model("Report", reportSchema),
  Location: mongoose.model("Location", locationSchema),
  SOS: mongoose.model("SOS", sosSchema),
  SelfDefence: mongoose.model("SelfDefence", selfDefenceSchema),
};
