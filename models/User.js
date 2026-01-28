import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  googleId: { type: String, required: true, unique: true },
  name: String,
  email: String,
  role: { type: String, default: "user" }, // 🔥 ADD THIS
  likedImages: [{ type: mongoose.Schema.Types.ObjectId, ref: "Image" }],
});

export default mongoose.model("User", userSchema);
