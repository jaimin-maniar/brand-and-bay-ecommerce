import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../api/axios"; // adjust path as needed
import { Check } from "lucide-react";
import namer from "color-namer";

const ProductDescriptionPage = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await API.get(`/products/getProducts/${id}`);
        setProduct(res.data);
      } catch (err) {
        console.error("Failed to fetch product", err);
      }
    };
    fetchProduct();
  }, [id]);

  const getColorName = (hex) => {
    try {
      const named = namer(hex, { pick: ["pantone", "ntc", "roygbiv"] });
      return named.pantone[0]?.name || named.ntc[0]?.name || hex;
    } catch {
      return hex;
    }
  };

  if (!product) return <div className="text-center mt-10">Loading...</div>;

  const {
    title,
    description,
    price,
    salePrice,
    discount,
    sizes,
    colors,
    images,
    stock,
    gender,
    specifications,
  } = product;

  return (
    <div className="max-w-5xl mx-auto p-4 grid md:grid-cols-2 gap-8">
      {/* Images */}
      <div>
        <img
          src={images[currentImage]}
          alt={title}
          className="w-full aspect-[3/4] object-cover rounded-xl shadow"
        />
        <div className="flex gap-2 mt-4">
          {images.map((img, idx) => (
            <img
              key={idx}
              src={img}
              alt={`thumb-${idx}`}
              onClick={() => setCurrentImage(idx)}
              className={`w-16 h-16 rounded-lg object-cover cursor-pointer border ${
                idx === currentImage ? "border-black" : "border-gray-300"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Info */}
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-gray-700">{description}</p>

        <div className="text-lg font-semibold space-x-2">
          {salePrice ? (
            <>
              <span className="text-red-600">₹{salePrice}</span>
              <span className="line-through text-gray-500">₹{price}</span>
              <span className="text-green-600">({discount}% OFF)</span>
            </>
          ) : (
            <span>₹{price}</span>
          )}
        </div>

        <div>
          <span className="font-medium">Available Sizes:</span>
          <div className="flex gap-2 mt-1">
            {sizes.map((size, i) => (
              <span
                key={i}
                className="px-3 py-1 border border-gray-300 rounded-full text-sm"
              >
                {size}
              </span>
            ))}
          </div>
        </div>

        <div>
          <span className="font-medium">Colors:</span>
          <div className="flex gap-3 mt-2 items-center">
            {colors.map((hex, i) => (
              <div key={i} className="text-center text-xs">
                <div
                  className="w-6 h-6 rounded-full border border-gray-300 mx-auto"
                  style={{ backgroundColor: hex }}
                  title={getColorName(hex)}
                />
                <span>{getColorName(hex)}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <span className="font-medium">Gender:</span>{" "}
          <span className="capitalize">{gender}</span>
        </div>

        <div>
          <span className="font-medium">Stock Status:</span>{" "}
          <span className={stock > 0 ? "text-green-600" : "text-red-600"}>
            {stock > 0 ? "In Stock" : "Out of Stock"}
          </span>
        </div>

        {Object.keys(specifications).length > 0 && (
          <div>
            <span className="font-medium">Specifications:</span>
            <ul className="list-disc list-inside text-sm mt-1">
              {Object.entries(specifications).map(([key, value]) => (
                <li key={key}>
                  <strong>{key}:</strong>{" "}
                  {typeof value === "object" ? JSON.stringify(value) : value}
                </li>
              ))}
            </ul>
          </div>
        )}

        <button
          disabled={stock === 0}
          className={`mt-4 w-full py-2 px-4 rounded-full font-semibold text-white transition ${
            stock === 0
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-black hover:bg-gray-800"
          }`}
        >
          {stock > 0 ? "Add to Cart" : "Out of Stock"}
        </button>
      </div>
    </div>
  );
};

export default ProductDescriptionPage;
