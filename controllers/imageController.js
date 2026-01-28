import Image from "../models/Image.js";
import User from "../models/User.js";
import Admin from "../models/Admin.js";

// @desc    Upload a new image (Admin Only)
export const uploadImage = async (req, res) => {
  try {
    const cloudinary = (await import("../config/cloudinary.js")).default;

    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    if (!file.mimetype.startsWith("image/")) {
      return res.status(400).json({ message: "Invalid file type. Only images are allowed." });
    }

    const result = await cloudinary.uploader.upload(file.path);
    const admin = await Admin.findById(req.user.id);

    const image = await Image.create({
      imageUrl: result.secure_url,
      cloudinaryId: result.public_id,
      title: req.body.title,
      uploadedBy: admin?.email || "admin",
      likeCount: 0,
      uploadedDate: new Date(),
    });

    res.status(201).json(image);
  } catch (error) {
    console.error("UPLOAD ERROR:", error);
    res.status(500).json({ message: "Upload failed", error: error.message });
  }
};

// @desc    Get all images with Search, Pagination, and SAFE likedByMe logic
export const getImages = async (req, res) => {
  try {
    const { sort, search, page = 1, limit = 9 } = req.query;

    let sortOption = { uploadedDate: -1 };
    if (sort === "oldest") sortOption = { uploadedDate: 1 };
    if (sort === "popular") sortOption = { likeCount: -1 };

    const query = {};
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    let images = await Image.find(query)
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    // 🔥 FIX #5: SAFE GUARD IN getImages
    let userId = req.user?.id;
    if (userId) {
      const user = await User.findById(userId);
      
      if (!user) {
        images = images.map((img) => ({
          ...img,
          likedByMe: false,
        }));
      } else {
        const likedSet = new Set(
          user.likedImages.map((id) => id.toString())
        );

        images = images.map((img) => ({
          ...img,
          likedByMe: likedSet.has(img._id.toString()),
        }));
      }
    } else {
      images = images.map((img) => ({
        ...img,
        likedByMe: false,
      }));
    }

    res.json(images);
  } catch (error) {
    console.error("GET IMAGES ERROR:", error);
    res.status(500).json({ message: "Error fetching images", error: error.message });
  }
};

// @desc    Update image title
export const editImage = async (req, res) => {
  try {
    const { title } = req.body;
    const image = await Image.findById(req.params.id);
    
    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    image.title = title;
    await image.save();

    res.json(image);
  } catch (error) {
    console.error("EDIT IMAGE ERROR:", error);
    res.status(500).json({ message: "Update failed", error: error.message });
  }
};

// @desc    Delete image and clean up Cloudinary storage
export const deleteImage = async (req, res) => {
  try {
    const cloudinary = (await import("../config/cloudinary.js")).default;
    const image = await Image.findById(req.params.id);
    
    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    if (image.cloudinaryId) {
      await cloudinary.uploader.destroy(image.cloudinaryId);
    }

    await image.deleteOne();
    res.json({ message: "Image deleted successfully" });
  } catch (error) {
    console.error("DELETE IMAGE ERROR:", error);
    res.status(500).json({ message: "Deletion failed", error: error.message });
  }
};

// 🔥 FIX #4: SAFE GUARD AGAINST NULL USER in toggleLike
export const toggleLike = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const image = await Image.findById(req.params.id);

    if (!user) {
      return res.status(401).json({ message: "User not found or invalid token" });
    }

    if (!image) {
      return res.status(404).json({ message: "Image not found" });
    }

    const liked = user.likedImages.includes(image._id);

    if (liked) {
      user.likedImages.pull(image._id);
      image.likeCount = Math.max(0, image.likeCount - 1);
    } else {
      user.likedImages.push(image._id);
      image.likeCount += 1;
    }

    await user.save();
    await image.save();

    res.json({ liked: !liked, likeCount: image.likeCount });
  } catch (error) {
    console.error("LIKE ERROR:", error.message);
    res.status(500).json({ message: "Toggle like failed", error: error.message });
  }
};