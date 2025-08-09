import { useState, useEffect } from "react";
import API from "../api/axios";

const ProductForm = () => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    salePrice: "",
    brand: "",
    category: "",
    sizes: [],
    colors: [],
    specifications: {}, // Keep this as an object, not array
    images: [],
    stock: 0,
    SKU: "",
    gender: "",
  });

  const [specKey, setSpecKey] = useState("");
  const [specValue, setSpecValue] = useState("");

  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [selectedColor, setSelectedColor] = useState("#000000");
  const [error, setError] = useState("");

  // Fetch brands & categories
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // Specifications - FIXED
  const addSpecification = () => {
    if (specKey && specValue) {
      setForm((prev) => ({
        ...prev,
        specifications: {
          ...prev.specifications,
          [specKey]: specValue, // Store as key-value pairs in object
        },
      }));
      setSpecKey("");
      setSpecValue("");
    }
  };

  const removeSpecification = (key) => {
    const newSpecs = { ...form.specifications };
    delete newSpecs[key];
    setForm({ ...form, specifications: newSpecs });
  };

  // Colors
  const handleColorChange = (e) => {
    setSelectedColor(e.target.value); // only update the preview
  };

  const addColor = () => {
    if (selectedColor && !form.colors.includes(selectedColor)) {
      setForm({ ...form, colors: [...form.colors, selectedColor] });
    }
  };

  const removeColor = (color) => {
    setForm({ ...form, colors: form.colors.filter((c) => c !== color) });
  };

  // Images
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + form.images.length > 5) {
      alert("You can upload a maximum of 5 images.");
      return;
    }

    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setImagePreviews([...imagePreviews, ...newPreviews]);
    setForm({ ...form, images: [...form.images, ...files] });
  };

  const removeImage = (index) => {
    const newImages = [...form.images];
    const newPreviews = [...imagePreviews];
    newImages.splice(index, 1);
    newPreviews.splice(index, 1);
    setForm({ ...form, images: newImages });
    setImagePreviews(newPreviews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.images.length === 0) {
      setError("Please upload at least one image.");
      return;
    }
    if (form.sizes.length === 0) {
      setError("Please select at least one size.");
      return;
    }
    if (form.colors.length === 0) {
      setError("Please add at least one color.");
      return;
    }
    if (Object.keys(form.specifications).length === 0) {
      setError("Please add at least one specification.");
      return;
    }
    if (form.stock < 0) {
      setError("Stock cannot be negative.");
      return;
    }
    if (!form.SKU) {
      setError("SKU is required.");
      return;
    }
    if (
      !form.title ||
      !form.description ||
      !form.price ||
      !form.brand ||
      !form.category
    ) {
      setError("Please fill in all required fields.");
      return;
    }
    try {
      const formData = new FormData();

      // Append each field correctly
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("price", form.price);
      formData.append("salePrice", form.salePrice);
      formData.append("brand", form.brand);
      formData.append("category", form.category);
      formData.append("stock", form.stock);
      formData.append("SKU", form.SKU);
      formData.append("gender", form.gender);

      form.sizes.forEach((size) => formData.append("sizes[]", size));
      form.colors.forEach((color) => formData.append("colors[]", color));

      // FIXED: Append specifications correctly
      Object.entries(form.specifications).forEach(([key, val]) => {
        formData.append(`specifications[${key}]`, val);
        console.log(formData.specifications);
      });
      console.log("=== DEBUG: Form specifications before append ===");
      console.log(form.specifications);
      console.log(
        "Number of specifications:",
        Object.keys(form.specifications).length
      );

      form.images.forEach((image) => {
        formData.append("images", image); // multiple images with same key
      });

      const response = await API.post("/products/createProduct", formData);

      alert("Product created successfully!");
      console.log("Server response:", response.data);

      // Optionally reset form
      setForm({
        title: "",
        description: "",
        price: "",
        salePrice: "",
        brand: "",
        category: "",
        sizes: [],
        colors: [],
        specifications: {},
        images: [],
        stock: 0,
        SKU: "",
      });
      setImagePreviews([]);
    } catch (error) {
      console.error("Error submitting product:", error);
      alert("Failed to create product.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-4 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold">Add New Product</h2>

      <input
        name="title"
        placeholder="Title"
        value={form.title}
        onChange={handleInputChange}
        required
        className="w-full border p-2"
      />

      <textarea
        name="description"
        placeholder="Description"
        value={form.description}
        onChange={handleInputChange}
        className="w-full border p-2"
      />

      <div className="flex gap-4">
        <input
          name="price"
          type="number"
          placeholder="Price"
          value={form.price}
          onChange={handleInputChange}
          required
          className="w-full border p-2"
        />
        <input
          name="salePrice"
          type="number"
          placeholder="Sale Price"
          value={form.salePrice}
          onChange={handleInputChange}
          className="w-full border p-2"
        />
      </div>

      <div className="flex gap-4">
        <select
          name="brand"
          value={form.brand}
          onChange={handleInputChange}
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
          name="category"
          value={form.category}
          onChange={handleInputChange}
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

      {/* Sizes */}
      <div>
        <label className="block font-medium mb-1">Available Sizes:</label>
        <div className="flex gap-4 flex-wrap">
          {["S", "M", "L", "XL", "XXL", "XXXL"].map((size) => (
            <label key={size} className="flex items-center gap-2">
              <input
                type="checkbox"
                value={size}
                checked={form.sizes.includes(size)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setForm({ ...form, sizes: [...form.sizes, size] });
                  } else {
                    setForm({
                      ...form,
                      sizes: form.sizes.filter((s) => s !== size),
                    });
                  }
                }}
              />
              {size}
            </label>
          ))}
        </div>
      </div>
      {/* Sizes */}
      <div>
  <label className="block font-medium mb-1">Available Genders:</label>
  <div className="flex gap-4 flex-wrap">
    {["male", "female", "unisex"].map((gender) => (
      <label key={gender} className="flex items-center gap-2">
        <input
          type="checkbox"
          value={gender}
          checked={form.gender?.includes(gender)} // safely check inclusion
          onChange={(e) => {
            const updatedGender = form.gender ? [...form.gender] : [];
            if (e.target.checked) {
              if (!updatedGender.includes(gender)) {
                updatedGender.push(gender);
              }
            } else {
              const index = updatedGender.indexOf(gender);
              if (index > -1) {
                updatedGender.splice(index, 1);
              }
            }
            setForm({ ...form, gender: updatedGender });
          }}
        />
        {gender.toUpperCase()}
      </label>
    ))}
  </div>
</div>

      {/* Colors */}
      <div>
        <div>
          <input
            type="color"
            onChange={handleColorChange}
            value={selectedColor}
          />
          <button
            type="button"
            onClick={addColor}
            className="bg-blue-500 text-white px-4"
          >
            Add
          </button>
        </div>
        <div className="flex gap-2 mt-2">
          {form.colors.map((color, idx) => (
            <div
              key={idx}
              className="relative w-8 h-8 rounded-full"
              style={{ backgroundColor: color }}
            >
              <button
                type="button"
                onClick={() => removeColor(color)}
                className="absolute -top-2 -right-2 bg-white text-red-500 rounded-full px-1 text-xs"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Specifications */}
      <div>
        <div className="flex gap-2">
          <input
            placeholder="Spec key"
            value={specKey}
            onChange={(e) => setSpecKey(e.target.value)}
            className="border p-2 flex-1"
          />
          <input
            placeholder="Spec value"
            value={specValue}
            onChange={(e) => setSpecValue(e.target.value)}
            className="border p-2 flex-1"
          />
          <button
            type="button"
            onClick={() => {
              addSpecification();
              console.log("form Specs", form.specifications);
            }}
            className="bg-green-500 text-white px-4"
          >
            Add
          </button>
        </div>
        <ul className="mt-2">
          {Object.entries(form.specifications).map(([key, val]) => (
            <li
              key={key}
              className="flex justify-between items-center border-b py-1"
            >
              <span>
                {key}: {val}
              </span>
              <button
                onClick={() => removeSpecification(key)}
                className="text-red-500"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Images */}
      <div>
        <input
          className="border p-2 w-full"
          type="file"
          multiple
          accept="image/*"
          onChange={handleImageChange}
        />
        <div className="flex flex-wrap gap-2 mt-2">
          {imagePreviews.map((url, idx) => (
            <div key={idx} className="relative">
              <img
                src={url}
                alt="preview"
                className="w-24 h-24 object-cover rounded"
              />
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-0 right-0 bg-white text-red-600 rounded-full px-1"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      <input
        name="stock"
        type="number"
        placeholder="Stock"
        value={form.stock}
        onChange={handleInputChange}
        className="w-full border p-2"
      />
      <input
        name="SKU"
        type="text"
        placeholder="SKU"
        value={form.SKU}
        onChange={handleInputChange}
        className="w-full border p-2"
      />

      <button type="submit" className="bg-black text-white px-6 py-2 rounded">
        Submit Product {error && <span className="text-red-500">{error}</span>}
      </button>
    </form>
  );
};

export default ProductForm;
