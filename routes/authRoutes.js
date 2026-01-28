import express from "express";
import { googleLogin, getLikedImages } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public Routes
// Endpoint: POST /api/auth/google
router.post("/google", googleLogin);

// Protected Routes (Require Token)
// Endpoint: GET /api/auth/me/likes
router.get("/me/likes", protect, getLikedImages);

export default router;