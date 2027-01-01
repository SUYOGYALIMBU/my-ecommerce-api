import express from "express";
import jwt from "jsonwebtoken";
import {
  getDashboardStats,
  getAllProducts,
  getAllOrders,
  getAllUsers,
    deleteProduct,
      deleteUser,
} from "../controllers/adminController";

const router = express.Router();

// Inline admin check — no middleware, no chain
const requireAdmin = (req: any, res: any, next: any) => {
  console.log("🚨 requireAdmin RUNNING");

  const authHeader = req.headers.authorization;
  console.log("🔑 Header:", authHeader ? "Present" : "Missing");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
 const secret = process.env.JWT_SECRET || "";

  try {
    const decoded: any = jwt.verify(token, secret);
    console.log("🔍 Decoded token:", decoded);
    console.log("🔍 isAdmin:", decoded.isAdmin);

    if (!decoded.isAdmin) {
      return res.status(403).json({ error: "Not admin" });
    }

    req.user = decoded;
    next();
  } catch (err: any) {
    console.log("❌ JWT error:", err.message);
    return res.status(401).json({ error: "Invalid token", msg: err.message });
  }
};

router.get("/dashboard", requireAdmin, getDashboardStats);
router.get("/products", requireAdmin, getAllProducts);
router.get("/orders", requireAdmin, getAllOrders);
router.get("/users", requireAdmin, getAllUsers);
router.delete("/products/:id", deleteProduct);
router.delete("/users/:id", requireAdmin, deleteUser);  

export default router;