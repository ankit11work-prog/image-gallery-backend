import express from "express";
import multer from "multer";
import {
  uploadImage,
  getImages,
  deleteImage,
  editImage,
  toggleLike,
} from "../controllers/imageController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import protectOptional from "../middleware/protectOptional.js";

const upload = multer({ dest: "uploads/" });
const router = express.Router();

// 🔥 PUBLIC FEED (Next.js)
router.get("/", protectOptional, getImages);

// 🔥 USER LIKE
router.post("/:id/like", protect, toggleLike);

// 🔥 ADMIN ROUTES
router.post("/", protect, adminOnly, upload.single("image"), uploadImage);
router.put("/:id", protect, adminOnly, editImage);
router.delete("/:id", protect, adminOnly, deleteImage);

export default router;
