import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";

import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import imageRoutes from "./routes/imageRoutes.js";

import Admin from "./models/Admin.js";
import bcrypt from "bcryptjs";

const app = express();

/* =========================
   🔥 BULLETPROOF CORS
   ========================= */

// ✅ This works for localhost + Render + Vercel
app.use(
  cors({
    origin: true, // 🔥 allow ALL origins
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ✅ Explicit preflight support (Node 22 safe)
app.options(/.*/, cors());

/* ========================= */

app.use(express.json());

connectDB();

/* =========================
   🔥 FORCE ADMIN (NO DOUBT)
   ========================= */

async function seedAdmin() {
  const email = "admin@example.com";
  const password = "Admin@123";

  try {
    const passwordHash = await bcrypt.hash(password, 10);

    await Admin.findOneAndUpdate(
      { email },
      { email, passwordHash },
      { upsert: true }
    );

    console.log("======================================");
    console.log("✅ ADMIN READY");
    console.log("Email: admin@example.com");
    console.log("Password: Admin@123");
    console.log("======================================");
  } catch (err) {
    console.error("❌ ADMIN SEED ERROR:", err.message);
  }
}

seedAdmin();

/* =========================
   ROUTES
   ========================= */

app.use("/api/admin", adminRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/images", imageRoutes);

app.get("/", (req, res) => {
  res.send("API is running...");
});


// ⚠️ TEMP ADMIN RESET (REMOVE AFTER USE)
app.get("/__reset-admin", async (req, res) => {
  try {
    const email = "admin@example.com";
    const newPassword = "Admin@123";

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await Admin.findOneAndUpdate(
      { email },
      { passwordHash },
      { upsert: true }
    );

    res.send("✅ Admin password reset to Admin@123");
  } catch (err) {
    res.status(500).send(err.message);
  }
});




const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});