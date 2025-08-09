// backend/controllers/brandController.js
import Brand from "../models/Brand.js";
import cloudinary from "../utils/cloudinary.js";

export const createBrand = async (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: "No image file uploaded" });
  }
  const streamUpload = (fileBuffer) =>
    new Promise((resolve, reject) => {
      const stream = cloudinary.v2.uploader.upload_stream(
        { folder: "brands" },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );
      stream.end(fileBuffer); // ✅ this is the correct way
    });

  try {
    const result = await streamUpload(file.buffer);

    const brand = await Brand.create({
      name: req.body.name,
      image: result.secure_url,
      public_id: result.public_id,
    });

    res.status(201).json(brand);
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteBrand = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);

    if (!brand) return res.status(404).json({ error: "Brand not found" });

    // Delete image from Cloudinary
    await cloudinary.uploader.destroy(brand.public_id);

    // Delete brand from DB
    await brand.deleteOne();

    res.status(200).json({ message: "Brand deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getBrands = async (req, res) => {
  try {
    const brands = await Brand.find();
    res.status(200).json(brands);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
export const getBrandById = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);
    if (!brand) return res.status(404).json({ error: "Brand not found" });
    res.status(200).json(brand);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
