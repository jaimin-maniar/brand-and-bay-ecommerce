import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
  name: String,
  image: String, // Cloudinary secure URL
  public_id: String, // Cloudinary public_id for deletion
});

export default mongoose.model("Category", categorySchema);
