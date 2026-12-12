const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");
const cors = require("cors");
const twilio = require("twilio");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");
const { Contact, Report, Location, SOS, SelfDefence } = require("./models/Alert");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PATCH", "DELETE"],
  },
});

const PORT = process.env.PORT || 5000;

// -------------------------
// MIDDLEWARES
// -------------------------
app.use(express.json({ limit: "10mb" }));
app.use(cors());

// -------------------------
// MONGODB CONNECTION
// -------------------------
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("❌ MONGO_URI is not set in .env");
} else {
  mongoose
    .connect(MONGO_URI)
    .then(() => console.log("✅ MongoDB Connected Successfully"))
    .catch((err) => console.error("❌ MongoDB Connection Error:", err.message));
}

// -------------------------
// TWILIO CONFIG
// -------------------------
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  try {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  } catch (err) {
    console.warn("⚠️ Twilio initialization skipped:", err.message);
  }
}
const TWILIO_NUMBER = process.env.TWILIO_NUMBER || "+14067095986";

// -------------------------
// SOCKET.IO REAL-TIME EVENTS
// -------------------------
io.on("connection", (socket) => {
  socket.on("location:update", (data) => {
    io.emit("admin:location", data);
  });
});

// -------------------------
// HEALTH CHECK
// -------------------------
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    dbConnected: mongoose.connection.readyState === 1,
    timestamp: new Date().toISOString(),
  });
});

// -------------------------
// AUTH ROUTES
// -------------------------
const handleSignup = async (req, res) => {
  try {
    const {
      firstName,
      lastName = "",
      email,
      password,
      phone = "",
      emergencyContact = "",
      emergencyPhone = "",
    } = req.body;

    if (!firstName || !email || !password) {
      return res.status(400).json({ success: false, message: "First name, email, and password are required." });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email already exists!" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      emergencyContact,
      emergencyPhone,
    });

    await newUser.save();
    const { password: _, ...userData } = newUser.toObject();
    res.status(201).json({ success: true, message: "Account created successfully!", user: userData });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ success: false, message: "Server error during signup." });
  }
};

const handleLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid email or password." });
    }

    const { password: _, ...userData } = user.toObject();
    res.json({ success: true, message: `Logged in as ${user.email}`, user: userData });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ success: false, message: "Server error during login." });
  }
};

app.post("/signup", handleSignup);
app.post("/api/signup", handleSignup);
app.post("/login", handleLogin);
app.post("/api/login", handleLogin);

app.get("/api/profile/:email", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email.toLowerCase() }).select("-password");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, user });
  } catch (err) {
    console.error("Profile error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// -------------------------
// CONTACT ROUTES
// -------------------------
const handleContactCreate = async (req, res) => {
  try {
    const contact = await Contact.create(req.body);
    io.emit("admin:contact", contact);
    res.json({ success: true, message: "Message sent successfully!", contact });
  } catch (err) {
    console.error("Contact error:", err);
    res.status(500).json({ success: false, message: "Failed to send message!" });
  }
};

app.post("/contact", handleContactCreate);
app.post("/api/contacts", handleContactCreate);

app.get("/api/contacts", async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to load contacts" });
  }
});

// -------------------------
// SELF DEFENCE FORM
// -------------------------
const handleSelfDefenceCreate = async (req, res) => {
  try {
    const entry = await SelfDefence.create(req.body);
    io.emit("admin:selfDefence", entry);
    res.json({ success: true, message: "Self defence request submitted!", entry });
  } catch (err) {
    console.error("Self defence error:", err);
    res.status(500).json({ success: false, message: "Failed to submit request" });
  }
};

app.post("/self-defence", handleSelfDefenceCreate);
app.post("/api/self-defence", handleSelfDefenceCreate);

// -------------------------
// EMERGENCY REPORT
// -------------------------
const handleReportCreate = async (req, res) => {
  try {
    const report = await Report.create(req.body);
    io.emit("admin:report", report);
    res.json({ success: true, message: "Emergency alert sent!", report });
  } catch (err) {
    console.error("Report error:", err);
    res.status(500).json({ success: false, message: "Emergency alert failed!" });
  }
};

app.post("/report", handleReportCreate);
app.post("/api/report", handleReportCreate);

app.patch("/api/report/:id/resolve", async (req, res) => {
  try {
    const updated = await Report.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status || "resolved" },
      { new: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: "Report not found" });
    res.json({ success: true, report: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to update report" });
  }
});

// -------------------------
// LIVE LOCATION
// -------------------------
app.post("/api/location", async (req, res) => {
  try {
    const loc = await Location.create(req.body);
    io.emit("admin:location", loc);
    res.json({ success: true, location: loc });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});

app.get("/api/locations", async (req, res) => {
  try {
    const locations = await Location.find().sort({ timestamp: -1 }).limit(100);
    res.json(locations);
  } catch (err) {
    res.status(500).json([]);
  }
});

app.get("/api/live-count", async (req, res) => {
  try {
    const minutes = parseInt(req.query.minutes || "10", 10);
    const since = new Date(Date.now() - minutes * 60 * 1000);
    const users = await Location.distinct("userId", { timestamp: { $gte: since }, live: true });
    res.json({ count: users.length, users });
  } catch (err) {
    res.status(500).json({ count: 0, users: [] });
  }
});

// -------------------------
// SOS CONTACT & SMS
// -------------------------
app.post("/save-sos", async (req, res) => {
  try {
    const sos = await SOS.create({
      number: req.body.number,
      latitude: req.body.latitude ?? null,
      longitude: req.body.longitude ?? null,
    });
    io.emit("admin:sos", sos);
    res.json({ success: true, sos });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to save SOS contact" });
  }
});

app.post("/send-sos", async (req, res) => {
  try {
    const { number, latitude, longitude, name } = req.body;
    const sender = name || "USER";

    if (!number) {
      return res.status(400).json({ success: false, error: "Phone number is required" });
    }

    let body = `🚨 SOS ALERT from ${sender}! Immediate help needed!`;
    if (latitude && longitude) {
      const mapUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
      body += `\nLocation: ${mapUrl}`;
      body += `\nCoords: ${Number(latitude).toFixed(6)}, ${Number(longitude).toFixed(6)}`;
    }

    // Log SOS event in DB & notify admin dashboard in real time
    const sosRecord = await SOS.create({
      number,
      latitude: latitude ?? null,
      longitude: longitude ?? null,
    });
    io.emit("admin:sos", { ...sosRecord.toObject(), sender, urgent: true });

    if (!twilioClient) {
      return res.json({
        success: true,
        simulated: true,
        message: "SOS logged and broadcasted (Twilio credentials not configured for SMS).",
      });
    }

    await twilioClient.messages.create({
      body,
      from: TWILIO_NUMBER,
      to: number,
    });

    res.json({ success: true });
  } catch (err) {
    console.error("Twilio error:", err?.message);
    res.status(500).json({ success: false, error: err?.message || "Failed to send SMS" });
  }
});

// -------------------------
// ADMIN AUTH & DATA
// -------------------------
app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;
  const adminUser = process.env.ADMIN_USERNAME || "admin";
  const adminPass = process.env.ADMIN_PASSWORD || "1234";

  if (username === adminUser && password === adminPass) {
    return res.json({ success: true, token: "wehub-admin-session" });
  }
  return res.status(401).json({ success: false, message: "Invalid username or password" });
});

app.get("/admin/api/data", async (req, res) => {
  try {
    const [users, contacts, reports, locations, sos, selfDefence] = await Promise.all([
      User.find().select("-password").sort({ createdAt: -1 }),
      Contact.find().sort({ createdAt: -1 }),
      Report.find().sort({ date: -1 }),
      Location.find().sort({ timestamp: -1 }).limit(100),
      SOS.find().sort({ createdAt: -1 }),
      SelfDefence.find().sort({ createdAt: -1 }),
    ]);

    res.json({ users, contacts, reports, locations, sos, selfDefence });
  } catch (err) {
    console.error("Admin data error:", err);
    res.status(500).json({ message: "Admin data fetch failed" });
  }
});

// -------------------------
// SMART WOMEN SAFETY CHATBOT ENGINE
// -------------------------
const SAFETY_INTENTS = [
  {
    keywords: ["hello", "hi", "hey", "hii", "good morning", "good evening", "help me", "start"],
    reply:
      "Hello! I'm your active We-hub Safety Assistant. I can help with SOS alerts, emergency helplines (112 / 1091), live location sharing, self-defense tips, legal rights (IPC 354), or safe zones. What do you need right now?",
    actions: ["helplines", "sos"],
  },
  {
    keywords: ["danger", "unsafe", "followed", "stalker", "scared", "attack", "emergency", "help now", "trouble"],
    reply:
      "If you are in immediate danger: 1) Tap the red SOS button to alert contacts & share GPS. 2) Call 112 (Emergency) or 1091 (Women Helpline). 3) Move toward a crowded, well-lit public place like a shop or police station.",
    actions: ["sos", "siren", "helplines"],
  },
  {
    keywords: ["sos", "panic", "alert", "sms", "emergency button"],
    reply:
      "Tap the red SOS button in Quick Actions to immediately log an alert, start live GPS tracking, and notify your saved emergency contacts with a Google Maps link. You can manage your saved contacts via 'Call Help'.",
    actions: ["sos", "contacts"],
  },
  {
    keywords: ["helpline", "number", "police", "ambulance", "call", "1091", "112", "181", "1098", "domestic"],
    reply:
      "Verified 24/7 Helplines: Emergency (Police/Fire/Ambulance): 112 | Women Helpline: 1091 | Domestic Violence: 181 | Child Helpline: 1098. You can tap any number in Emergency Resources to dial directly.",
    actions: ["helplines"],
  },
  {
    keywords: ["location", "gps", "track", "share", "live", "where"],
    reply:
      "Click 'Share Location' in Quick Actions to start real-time GPS tracking. Your coordinates are continuously updated and can be sent to your emergency contacts and viewed by responders.",
    actions: ["location"],
  },
  {
    keywords: ["self", "defense", "defence", "fight", "grab", "pepper", "spray", "protect", "tips", "safety tips"],
    reply:
      "Key self-defense tips: Stay alert, project confident body language, use your voice loudly to deter threats, target vulnerable areas (eyes, nose, throat, knees) if grabbed, and escape first. Visit our Self-Defence Academy for video guides!",
    actions: ["self-defence"],
  },
  {
    keywords: ["law", "legal", "rights", "ipc", "354", "fir", "police station", "harassment", "complaint"],
    reply:
      "Under IPC Section 354, assault or criminal force against a woman is a punishable offense. You have the right to file a Zero FIR at any police station regardless of jurisdiction, and free legal aid is available via NALSA.",
    actions: ["resources"],
  },
  {
    keywords: ["map", "safe zone", "hospital", "shelter", "nearby", "zone"],
    reply:
      "Check the 'Safe Zones Near You' map in the Emergency Resources section. It detects your current GPS location and highlights nearby police stations, hospitals, and safe public spots.",
    actions: ["map"],
  },
  {
    keywords: ["siren", "alarm", "fake call", "loud", "noise"],
    reply:
      "You can use the Safety Siren or Fake Call simulator in Quick Safety Tools to deter threats or safely exit an uncomfortable situation.",
    actions: ["siren"],
  },
  {
    keywords: ["report", "incident", "submit"],
    reply:
      "Click 'Report Emergency' on the home screen to submit an incident report with your GPS coordinates, description, and contact info. It is sent immediately to the admin response dashboard.",
    actions: ["report"],
  },
  {
    keywords: ["signup", "login", "account", "register", "profile", "data", "privacy", "safe"],
    reply:
      "Click Signup/Login in the top bar to create your account. Passwords are encrypted with bcrypt, and your location is only shared when you trigger SOS or Live Location Sharing.",
    actions: [],
  },
  {
    keywords: ["pdf", "guide", "download", "manual"],
    reply:
      "You can download the complete 'We-hub Emergency Guide PDF' in the Emergency Resources section for offline safety checklists, legal rights, and emergency procedures.",
    actions: ["resources"],
  },
];

function getLocalSmartReply(message) {
  const normalized = (message || "").toLowerCase().trim();
  if (!normalized) {
    return {
      text: "Please type a message or tap one of the quick safety topics below.",
      actions: ["sos", "helplines"],
      source: "local",
    };
  }

  let bestMatch = null;
  let bestScore = 0;

  for (const intent of SAFETY_INTENTS) {
    let score = 0;
    for (const kw of intent.keywords) {
      if (normalized.includes(kw)) {
        score += kw.includes(" ") ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = intent;
    }
  }

  if (bestMatch && bestScore > 0) {
    return { text: bestMatch.reply, actions: bestMatch.actions, source: "local-ai" };
  }

  return {
    text: "I'm here 24/7 to help keep you safe. Ask me about SOS alerts, emergency helplines (112, 1091, 181), live location sharing, self-defense techniques, or legal rights under IPC 354.",
    actions: ["sos", "helplines", "self-defence"],
    source: "local-ai",
  };
}

async function generateChatbotResponse(prompt, userMessage) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  if (apiKey) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          const localMatch = getLocalSmartReply(userMessage || prompt);
          return { text, actions: localMatch.actions, source: "gemini" };
        }
      }
    } catch (err) {
      console.warn("Gemini API fallback triggered:", err.message);
    }
  }

  return getLocalSmartReply(userMessage || prompt);
}

app.post("/api/chat", async (req, res) => {
  try {
    const { message = "", history = [] } = req.body;
    const context = history
      .slice(-4)
      .map((m) => `${m.sender === "user" ? "User" : "Assistant"}: ${m.text}`)
      .join("\n");

    const systemPrompt = `You are the We-hub Women Safety Assistant. Give clear, empathetic, actionable safety advice in under 50 words. Include verified Indian helplines (112 Emergency, 1091 Women Helpline, 181 Domestic Abuse) when relevant.\n${context ? `Recent chat:\n${context}\n` : ""}User: ${message}`;

    const result = await generateChatbotResponse(systemPrompt, message);
    res.json(result);
  } catch (err) {
    console.error("Chat error:", err);
    res.json(getLocalSmartReply(req.body?.message || ""));
  }
});

app.post("/api/generate", async (req, res) => {
  try {
    const prompt = req.body.prompt || "";
    const result = await generateChatbotResponse(prompt, prompt);
    res.json({ text: result.text, actions: result.actions, source: result.source });
  } catch (err) {
    res.json({ text: getLocalSmartReply(req.body?.prompt || "").text });
  }
});

// -------------------------
// STATIC / VITE DIST SERVING
// -------------------------
const distPath = path.join(__dirname, "dist");
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api") || req.path.startsWith("/admin/api")) {
      return next();
    }
    res.sendFile(path.join(distPath, "index.html"));
  });
} else {
  app.use(express.static(path.join(__dirname, "public")));
}

// -------------------------
// START SERVER
// -------------------------
server.listen(PORT, () => {
  console.log(`🚀 We-hub Server running at http://localhost:${PORT}`);
});
