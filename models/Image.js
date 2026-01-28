import mongoose from "mongoose";

const imageSchema = new mongoose.Schema({
  imageUrl: String,
  cloudinaryId: String,          // 🔥 ADD THIS
  title: String,
  uploadedDate: { type: Date, default: Date.now },
  uploadedBy: String,
  likeCount: { type: Number, default: 0 },
});

export default mongoose.model("Image", imageSchema);
