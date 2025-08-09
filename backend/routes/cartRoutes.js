import { protect } from "../middlewares/auth.js";
import express from "express";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from "../controllers/cartController.js";
const router = express.Router();

router.get("/getCart", protect, getCart);
router.post("/add", protect, addToCart);
router.put("/update", protect, updateCartItem);
router.put("/remove", protect, removeFromCart);
router.delete("/clear", protect, clearCart);

export default router;
