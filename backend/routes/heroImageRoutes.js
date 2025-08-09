import express from "express";
import upload from "../middlewares/uploadMiddleware.js";
import {
  createHeroImage,
  getHeroImages,
  deleteHeroImage,
} from "../controllers/heroImageController.js";
import { adminOnly, protect } from "../middlewares/auth.js";

const router = express.Router();

router.get("/getHeroImages", protect, getHeroImages);
router.post(
  "/createHeroImage",

  protect,
  upload.single("image"),
  createHeroImage
);
router.delete("/deleteHeroImage/:id", protect, deleteHeroImage);

export default router;
