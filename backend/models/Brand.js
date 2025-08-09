// backend/models/Brand.js
import mongoose from "mongoose";

const brandSchema = new mongoose.Schema({
  name: String,
  image: String,
  public_id: String,
});

export default mongoose.model("Brand", brandSchema);
