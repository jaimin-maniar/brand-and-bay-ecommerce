// backend/routes/categoryRoutes.js
import express from "express";
import {
  createCategory,
  getCategories,
  getCategoryById,
  deleteCategory,
} from "../controllers/categoryController.js";
import { protect, adminOnly } from "../middlewares/auth.js";
import upload from "../middlewares/uploadMiddleware.js";

const router = express.Router();

router.post(
  "/createCategory",
  protect,
  adminOnly,
  upload.single("image"),
  createCategory
);
router.get("/getCategories", getCategories);
router.get("/getCategoryById/:id", getCategoryById);
router.delete("/deleteCategory/:id", protect, adminOnly, deleteCategory);
export default router;
