// backend/models/Product.js
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    price: { type: Number, required: true },
    salePrice: { type: Number },
    discount: { type: Number, default: 0 }, // Auto-calculated
    brand: { type: mongoose.Schema.Types.ObjectId, ref: "Brand" },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    sizes: [String],
    colors: [String],
    images: [String],
    stock: { type: Number, default: 0 },
    SKU: { type: String, unique: true },
    gender: { type: String, enum: ["male", "female", "unisex"] },

    // ✅ Flexible specifications object
    specifications: {
      type: Object,
      default: {},
    },
  },
  { timestamps: true }
);

// ✅ Automatically calculate discount before saving
productSchema.pre("save", function (next) {
  if (this.salePrice && this.price) {
    const discount = ((this.price - this.salePrice) / this.price) * 100;
    this.discount = Math.round(discount);
  } else {
    this.discount = 0;
  }
  next();
});

export default mongoose.model("Product", productSchema);
