import React, { useState, useEffect } from "react";
import API from "../api/axios";

const SIZE_OPTIONS = ["S", "M", "L", "XL", "XXL"];

const EditProductForm = ({ product, onSubmit }) => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    salePrice: "",
    brand: "",
    category: "",
    images: [],
    stock: "",
    sizes: [],
    colors: [],
    specifications: [],
    SKU: "",
    gender: "",
  });

  const [newColor, setNewColor] = useState("");
  const [newSpec, setNewSpec] = useState({ key: "", value: "" });
  const [imagePreviews, setImagePreviews] = useState([]);
  const [existingImages, setExistingImages] = useState(product?.images || []);
  const [newImages, setNewImages] = useState([]);

  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    if (product) {
      const specs = (() => {
        const raw = product.specifications;
        if (Array.isArray(raw)) return raw;
        if (typeof raw === "object" && raw !== null) {
          return Object.entries(raw).map(([key, value]) => ({
            key,
            value,
          }));
        }
        return [];
      })();

      setForm({
        title: product.title || "",
        description: product.description || "",
        price: product.price || "",
        salePrice: product.salePrice || "",
        brand: product.brand?._id || "",
        category: product.category?._id || "",
        images: product.images || [],
        stock: product.stock || "",
        sizes: Array.isArray(product.sizes) ? product.sizes : [],
        colors: Array.isArray(product.colors) ? product.colors : [],
        specifications: specs,
        SKU: product.SKU || "",
        gender: product.gender || "",
      });
    }
  }, [product]);

  useEffect(() => {
    console.log("Updated form:", form);
  }, [form]);
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await API.get("/brands/getBrands");
        setBrands(response.data);
      } catch (error) {
        console.error("Error fetching brands:", error);
      }
    };

    const fetchCategories = async () => {
      try {
        const response = await API.get("/categories/getCategories");
        setCategories(response.data);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchBrands();
    fetchCategories();
  }, []);
  const handleCheckboxChange = (size) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size],
    }));
  };

  const handleAddColor = () => {
    if (newColor && !form.colors.includes(newColor)) {
      setForm((prev) => ({
        ...prev,
        colors: [...prev.colors, newColor],
      }));
    }
    setNewColor("");
  };

  const handleRemoveColor = (color) => {
    setForm((prev) => ({
      ...prev,
      colors: prev.colors.filter((c) => c !== color),
    }));
  };

  const handleAddSpec = () => {
    if (newSpec.key && newSpec.value) {
      setForm((prev) => ({
        ...prev,
        specifications: [...prev.specifications, { ...newSpec }],
      }));
      setNewSpec({ key: "", value: "" });
    }
  };

  const handleSpecChange = (index, field, value) => {
    const updatedSpecs = [...form.specifications];
    updatedSpecs[index][field] = value;
    setForm((prev) => ({ ...prev, specifications: updatedSpecs }));
  };

  const handleRemoveSpec = (index) => {
    const updatedSpecs = [...form.specifications];
    updatedSpecs.splice(index, 1);
    setForm((prev) => ({ ...prev, specifications: updatedSpecs }));
  };
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + existingImages.length + newImages.length > 5) {
      alert("You can upload a maximum of 5 images.");
      return;
    }

    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setNewImages((prev) => [...prev, ...files]);
    setImagePreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeImage = (index, isExisting = false) => {
    if (isExisting) {
      const updated = [...existingImages];
      updated.splice(index, 1);
      setExistingImages(updated);
    } else {
      const updatedNew = [...newImages];
      const updatedPreviews = [...imagePreviews];
      updatedNew.splice(index, 1);
      updatedPreviews.splice(index, 1);
      setNewImages(updatedNew);
      setImagePreviews(updatedPreviews);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();

    // Simple fields
    formData.append("title", form.title);
    formData.append("description", form.description);
    formData.append("price", form.price);
    formData.append("salePrice", form.salePrice);
    formData.append("brand", form.brand);
    formData.append("category", form.category);
    formData.append("stock", form.stock);
    formData.append("SKU", form.SKU);
    formData.append("gender", form.gender);

    // 🔁 Arrays + objects as JSON strings
    formData.append("sizes", JSON.stringify(form.sizes));
    formData.append("colors", JSON.stringify(form.colors));
    formData.append("specifications", JSON.stringify(form.specifications));

    // Images
    newImages.forEach((file) => {
      formData.append("images", file); // 'images' is field name for req.files
    });

    // Keep track of images the user did NOT remove
    formData.append("existingImages", JSON.stringify(existingImages));

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 max-w-xl mx-auto">
      <input
        type="text"
        name="title"
        value={form.title}
        onChange={handleChange}
        placeholder="Title"
        className="w-full p-2 border rounded"
      />

      <textarea
        name="description"
        value={form.description}
        onChange={handleChange}
        placeholder="Description"
        className="w-full p-2 border rounded"
      />

      <div className="flex gap-4">
        <input
          type="number"
          name="price"
          value={form.price}
          onChange={handleChange}
          placeholder="Price"
          className="w-full p-2 border rounded"
        />
        <input
          type="number"
          name="salePrice"
          value={form.salePrice}
          onChange={handleChange}
          placeholder="Sale Price"
          className="w-full p-2 border rounded"
        />
      </div>

      <div className="flex gap-4">
        <select
          name="brand"
          value={form.brand}
          onChange={handleChange}
          required
          className="w-full border p-2"
        >
          <option value="">Select Brand</option>
          {brands.map((b) => (
            <option key={b._id} value={b._id}>
              {b.name}
            </option>
          ))}
        </select>
        <select
          name="gender"
          value={form.gender}
          onChange={handleChange}
          required
          className="w-full border p-2"
        >
          <option value="">Select Gender</option>
          {["male", "female", "unisex"].map((gender) => (
            <option key={gender} value={gender}>
              {gender.toUpperCase()}
            </option>
          ))}
        </select>
        <select
          name="gender"
          value={form.gender}
          onChange={handleChange}
          required
          className="w-full border p-2"
        >
          <option value="">Select Gender</option>
          {["male", "female", "unisex"].map((gender) => (
            <option key={gender} value={gender}>
              {gender.toUpperCase()}
            </option>
          ))}
        </select>

        <select
          name="category"
          value={form.category}
          onChange={handleChange}
          required
          className="w-full border p-2"
        >
          <option value="">Select Category</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <input
        type="number"
        name="stock"
        value={form.stock}
        onChange={handleChange}
        placeholder="Stock"
        className="w-full p-2 border rounded"
      />

      {/* Sizes */}
      <div>
        <label className="block font-medium mb-1">Sizes</label>
        <div className="flex gap-4">
          {SIZE_OPTIONS.map((size) => (
            <label key={size}>
              <input
                type="checkbox"
                checked={form.sizes.includes(size)}
                onChange={() => handleCheckboxChange(size)}
              />
              <span className="ml-1">{size}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Colors */}
      <div>
        <label className="block font-medium mb-1">Colors</label>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="color"
            value={newColor}
            onChange={(e) => setNewColor(e.target.value)}
            className="w-10 h-10 border"
          />
          <button
            type="button"
            onClick={handleAddColor}
            className="bg-blue-500 text-white px-3 py-1 rounded"
          >
            Add Color
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {form.colors.map((color, idx) => (
            <div
              key={idx}
              className="w-8 h-8 rounded-full border"
              style={{ backgroundColor: color }}
              title={color}
              onClick={() => handleRemoveColor(color)}
            />
          ))}
        </div>
      </div>
      {/* Image Upload */}
      <input
        className="border p-2 w-full"
        type="file"
        multiple
        accept="image/*"
        onChange={handleImageChange}
      />
      <div className="flex flex-wrap gap-2 mt-2">
        {existingImages.map((img, idx) => (
          <div key={idx} className="relative">
            <img
              src={img.url || img}
              className="w-24 h-24 object-cover rounded"
            />
            <button
              type="button"
              onClick={() => removeImage(idx, true)}
              className="absolute top-0 right-0 bg-white text-red-600 rounded-full px-1"
            >
              ✕
            </button>
          </div>
        ))}

        {/* New image previews */}
        {imagePreviews.map((url, idx) => (
          <div key={idx} className="relative">
            <img src={url} className="w-24 h-24 object-cover rounded" />
            <button
              type="button"
              onClick={() => removeImage(idx, false)}
              className="absolute top-0 right-0 bg-white text-red-600 rounded-full px-1"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      {/* Specifications */}
      <div>
        <label className="block font-medium mb-1">Specifications</label>
        {form?.specifications?.map((spec, idx) => (
          <div key={idx} className="flex gap-2 items-center mb-2">
            <input
              type="text"
              value={spec.key}
              onChange={(e) => handleSpecChange(idx, "key", e.target.value)}
              placeholder="Key"
              className="p-1 border rounded w-1/2"
            />
            <input
              type="text"
              value={spec.value}
              onChange={(e) => handleSpecChange(idx, "value", e.target.value)}
              placeholder="Value"
              className="p-1 border rounded w-1/2"
            />
            <button
              type="button"
              onClick={() => handleRemoveSpec(idx)}
              className="text-red-600 font-bold"
            >
              ✕
            </button>
          </div>
        ))}
        <div className="flex gap-2">
          <input
            type="text"
            value={newSpec.key}
            onChange={(e) => setNewSpec({ ...newSpec, key: e.target.value })}
            placeholder="New Spec Key"
            className="p-1 border rounded w-1/2"
          />
          <input
            type="text"
            value={newSpec.value}
            onChange={(e) => setNewSpec({ ...newSpec, value: e.target.value })}
            placeholder="New Spec Value"
            className="p-1 border rounded w-1/2"
          />
          <button
            type="button"
            onClick={handleAddSpec}
            className="bg-green-500 text-white px-2 rounded"
          >
            +
          </button>
          <input
            type="text"
            name="SKU"
            value={form.SKU}
            onChange={handleChange}
            placeholder="SKU"
            className="w-full p-2 border rounded"
          />
        </div>
      </div>

      <button
        type="submit"
        className="bg-green-600 text-white px-4 py-2 rounded mt-4"
      >
        Save Changes
      </button>
    </form>
  );
};

export default EditProductForm;
