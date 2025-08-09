// backend/controllers/productController.js
import Product from "../models/Product.js";
import cloudinary from "cloudinary";
import mongoose from "mongoose";
import Category from "../models/Category.js";
import Brand from "../models/Brand.js";

// @desc    Create a new product
// @route   POST /api/products
// @access  Admin
import { uploadToCloudinary } from "../utils/cloudinary.js";
export const createProduct = async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      salePrice,
      brand,
      category,
      sizes,
      colors,
      stock,
      SKU,
      gender,
      specifications = {}, // Initialize as empty object if not provided
    } = req.body;

    const sizeArray = Array.isArray(sizes) ? sizes : [sizes].filter(Boolean);
    const colorArray = Array.isArray(colors)
      ? colors
      : [colors].filter(Boolean);

    Object.keys(req.body).forEach((key) => {
      if (key.startsWith("specifications[")) {
        const specKey = key.match(/specifications\[(.*)\]/)[1];
        specifications[specKey] = req.body[key];
      }
    });

    // Upload images
    const uploadedImages = [];
    for (let file of req.files) {
      const imageUrl = await uploadToCloudinary(file.buffer);
      uploadedImages.push(imageUrl);
    }

    const newProduct = new Product({
      title,
      description,
      price,
      salePrice,
      brand,
      category,
      sizes: sizeArray,
      colors: colorArray,
      specifications,
      images: uploadedImages,
      stock,
      SKU,
      gender,
    });

    await newProduct.save();

    res.status(201).json({ message: "Product created", product: newProduct });
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all products
// @route   GET /api/products
// @access  Public

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "brand category"
    );
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (error) {
    console.error("Get Product Error:", error);
    res.status(500).json({ message: "Server error while fetching product" });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id

export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const {
      title,
      description,
      price,
      salePrice,
      brand,
      category,
      sizes,
      colors,
      stock,
      specifications,
      SKU,
      gender,
    } = req.body;

    let existingImages = [];

    // Parse existingImages sent from frontend (array of image objects or public_ids)
    try {
      existingImages = JSON.parse(req.body.existingImages || "[]");
    } catch (err) {
      console.warn("Could not parse existingImages:", err.message);
    }

    // Validate sale price
    if (salePrice && price < 0 && parseFloat(salePrice) >= parseFloat(price)) {
      return res
        .status(400)
        .json({ message: "Sale price must be less than original price" });
    }

    // 🔥 Step 1: Delete removed images from Cloudinary
    const oldImages = product.images || [];
    const existingPublicIds = existingImages.map((img) =>
      typeof img === "string" ? img : img.public_id
    );

    const imagesToDelete = oldImages.filter(
      (img) => img.public_id && !existingPublicIds.includes(img.public_id)
    );

    for (const img of imagesToDelete) {
      try {
        await cloudinary.uploader.destroy(img.public_id);
        console.log(`Deleted Cloudinary image: ${img.public_id}`);
      } catch (err) {
        console.warn(`Error deleting image ${img.public_id}:`, err.message);
      }
    }

    // 🔼 Step 2: Upload new images
    const uploadedImages = [];

    if (req.files && Array.isArray(req.files)) {
      for (const file of req.files) {
        const image = await uploadToCloudinary(file.buffer);
        uploadedImages.push(image);
      }
    }

    // ✅ Step 3: Update fields
    product.title = title ?? product.title;
    product.description = description ?? product.description;
    product.price = price ?? product.price;
    product.salePrice = salePrice ?? product.salePrice;
    product.brand = brand ?? product.brand;
    product.category = category ?? product.category;
    product.sizes = sizes ? JSON.parse(sizes) : product.sizes;
    product.colors = colors ? JSON.parse(colors) : product.colors;
    product.stock = stock ?? product.stock;
    product.gender = gender ?? product.gender;
    product.specifications = specifications
      ? JSON.parse(specifications)
      : product.specifications;
    product.SKU = SKU ?? product.SKU;

    // 📦 Step 4: Update images: existing kept + newly uploaded
    product.images = [...existingImages, ...uploadedImages];

    await product.save();
    res.json(product);
  } catch (error) {
    console.error("Update Product Error:", error);
    res.status(500).json({
      message: error.message || "Server error while updating product",
    });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Admin
export const deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Delete Product Error:", error);
    res.status(500).json({ message: "Server error while deleting product" });
  }
};

export const getProducts = async (req, res) => {
  try {
    const {
      search,
      brand,
      category,
      size,
      color,
      minPrice,
      maxPrice,
      minDiscount,
      maxDiscount,
      page = 1,
      limit = 10,
      sort,
      SKU,
      gender,
    } = req.query;

    const filter = {};
    // Text search on title
    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }

    // Multi-select filtering (comma-separated) with ObjectId conversion

    if (brand) {
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(brand);

      if (isObjectId) {
        filter.brand = brand; // Use ObjectId directly
      } else {
        const normalized = brand.replace(/-/g, " ").toLowerCase();

        const matchedBrand = await Brand.findOne({
          name: { $regex: new RegExp(`^${normalized}$`, "i") },
        });

        if (matchedBrand) {
          filter.brand = matchedBrand._id;
        }
      }
    }

    if (gender) {
      filter.gender = gender;
    }

    if (category) {
      // Check if category looks like a MongoDB ObjectId (24 hex characters)
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(category);

      if (isObjectId) {
        // Use directly as ID
        filter.category = category;
      } else {
        // Treat as slug or name
        const normalized = category.replace(/-/g, " ").toLowerCase();

        const matchedCategory = await Category.findOne({
          name: { $regex: new RegExp(`^${normalized}$`, "i") },
        });

        if (matchedCategory) {
          filter.category = matchedCategory._id;
        }
      }
    }

    // For string arrays (sizes, colors), no ObjectId conversion needed
    if (size) {
      filter.sizes = { $in: size.split(",") };
    }

    if (color) {
      filter.colors = { $in: color.split(",") };
    }

    // Price range filtering
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // Discount range filtering
    if (minDiscount || maxDiscount) {
      filter.discount = {};
      if (minDiscount) filter.discount.$gte = Number(minDiscount);
      if (maxDiscount) filter.discount.$lte = Number(maxDiscount);
    }

    // SKU exact match
    if (SKU) {
      filter.SKU = SKU;
    }

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);

    // Sorting: sort=price:asc or sort=createdAt:desc
    let sortBy = { createdAt: -1 }; // default
    if (sort) {
      const [field, order] = sort.split(":");
      sortBy = { [field]: order === "asc" ? 1 : -1 };
    }

    // Total count for pagination
    const total = await Product.countDocuments(filter);

    // Fetch products
    const products = await Product.find(filter)
      .populate("brand category")
      .sort(sortBy)
      .skip(skip)
      .limit(Number(limit));

    // Send response
    res.json({
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Get Products Error:", error);
    res.status(500).json({
      message: "Server error while fetching products",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};
