// backend/routes/brandRoutes.js
import express from "express";
import upload from "../middlewares/uploadMiddleware.js";
import {
  createBrand,
  deleteBrand,
  getBrands,
  getBrandById,
} from "../controllers/brandController.js";
import { protect, adminOnly } from "../middlewares/auth.js";

const router = express.Router();

router.post(
  "/createBrand",
  protect,
  adminOnly,
  upload.single("image"),
  createBrand
);
router.delete("/deleteBrand/:id", protect, adminOnly, deleteBrand);
router.get("/getBrands", getBrands);
router.get("/getBrandById/:id", getBrandById);

export default router;
