// backend/routes/productRoutes.js
import express from "express";
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import upload from "../middlewares/uploadMiddleware.js";
const router = express.Router();

router.post(
  "/createProduct",
  protect,
  upload.array("images", 5),
  createProduct
);
router.get("/getProducts", getProducts);
router.get("/getProducts/:id", getProductById);
router.put(
  "/update/:id",
  protect,
  adminOnly,
  upload.array("images", 5),
  updateProduct
);
router.delete("/getProducts/:id", protect, adminOnly, deleteProduct);

export default router;
