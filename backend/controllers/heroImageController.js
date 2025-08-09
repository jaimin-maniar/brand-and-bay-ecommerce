// backend/controllers/brandController.js
import HeroImage from "../models/heroImage.js";
import cloudinary from "../utils/cloudinary.js";

export const createHeroImage = async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: "No image file uploaded" });
  }
  const streamUpload = (fileBuffer) =>
    new Promise((resolve, reject) => {
      const stream = cloudinary.v2.uploader.upload_stream(
        { folder: "heroImages" },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );
      stream.end(fileBuffer); // ✅ this is the correct way
    });

  try {
    const result = await streamUpload(file.buffer);

    const heroImage = await HeroImage.create({
      name: req.body.name,
      image: result.secure_url,
      public_id: result.public_id,
    });

    res.status(201).json(heroImage);
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteHeroImage = async (req, res) => {
  try {
    const heroImage = await HeroImage.findById(req.params.id);

    if (!heroImage)
      return res.status(404).json({ error: "Hero image not found" });

    // Delete image from Cloudinary
    await cloudinary.uploader.destroy(heroImage.public_id);

    // Delete hero image from DB
    await HeroImage.deleteOne({ _id: req.params.id });

    res.status(200).json({ message: "Hero image deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getHeroImages = async (req, res) => {
  try {
    const heroImages = await HeroImage.find();
    res.status(200).json(heroImages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
