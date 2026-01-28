import jwt from "jsonwebtoken";

export default function protectOptional(req, res, next) {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      const token = authHeader.split(" ")[1];

      if (!process.env.JWT_SECRET) {
        console.error("❌ JWT_SECRET missing in env");
        return next(); // fail silently
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;

    } catch (e) {
      console.warn("⚠️ Optional auth failed:", e.message);
      // DO NOT crash request
    }
  }

  next();
}
