import jwt from "jsonwebtoken";

function authGuard(req, res, next) {
  const authorization = req.get("Authorization");
  const match = authorization?.match(/^Bearer\s+(\S+)$/i);
  if (!match || !process.env.JWT_SECRET) {
    return res.status(401).json({ success: false, message: "Authentication required." });
  }

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET);
    if (!payload.id || !["customer", "agent", "admin"].includes(payload.role)) {
      return res.status(401).json({ success: false, message: "Invalid or expired token." });
    }
    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired token." });
  }
}

export default authGuard;
