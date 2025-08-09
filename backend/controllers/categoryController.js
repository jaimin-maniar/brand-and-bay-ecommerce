// backend/controllers/categoryController.js
import Category from "../models/Category.js";
import cloudinary from "../utils/cloudinary.js";

export const createCategory = async (req, res) => {
  const file = req.file;
  console.log("File received:", file);
  console.log("Request body:", req.body);

  if (!file) {
    return res.status(400).json({ error: "No image file uploaded" });
  }

  const streamUpload = (fileBuffer) =>
    new Promise((resolve, reject) => {
      const stream = cloudinary.v2.uploader.upload_stream(
        { folder: "categories" },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );
      stream.end(fileBuffer); // ✅ this is the correct way
    });

  try {
    const result = await streamUpload(file.buffer);

    const category = await Category.create({
      name: req.body.name,
      image: result.secure_url,
      public_id: result.public_id,
    });

    res.status(201).json(category);
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    res.status(500).json({ error: error.message });
  }
};
export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) return res.status(404).json({ error: "Category not found" });

    // Delete image from Cloudinary
    await cloudinary.uploader.destroy(category.public_id);

    // Delete category from DB
    await category.deleteOne();

    res.status(200).json({ message: "Category deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find();
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
export const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ error: "Category not found" });
    }
    res.status(200).json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
