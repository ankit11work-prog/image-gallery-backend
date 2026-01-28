import admin from "../config/firebase.js";
import User from "../models/User.js";
import Image from "../models/Image.js";
import jwt from "jsonwebtoken";

// @desc    Authenticate user via Google Firebase
export const googleLogin = async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ message: "No ID Token provided" });
    }

    console.log("🔑 Received Google ID token");

    // Verify Firebase Token
    const decodedToken = await admin.auth().verifyIdToken(idToken);

    console.log("✅ Firebase token verified:", decodedToken.email);

    // SAFE LOOKUP: Check for googleId OR email to prevent duplicates
    let user = await User.findOne({
      $or: [
        { googleId: decodedToken.uid },
        { email: decodedToken.email },
      ],
    });

    if (!user) {
      // Create user if they don't exist
      user = await User.create({
        googleId: decodedToken.uid,
        name: decodedToken.name || decodedToken.email.split("@")[0],
        email: decodedToken.email,
        role: "user",
      });
    } else {
      // Backfill googleId if the user existed by email but hadn't linked Google yet
      if (!user.googleId) {
        user.googleId = decodedToken.uid;
        await user.save();
      }
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user._id, role: user.role || "user" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("❌ Google login failed:", error.message);
    res.status(401).json({
      message: "Invalid Google Token",
      error: error.message,
    });
  }
};

// @desc    Get all images liked by the logged-in user
export const getLikedImages = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("likedImages");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user.likedImages);
  } catch (error) {
    console.error("LIKED IMAGES ERROR:", error.message);
    res.status(500).json({
      message: "Error fetching liked images",
      error: error.message,
    });
  }
};