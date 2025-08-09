import { useEffect, useState } from "react";
import { Heart, ShoppingBag, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";

import namer from "color-namer";
import { useCart } from "../contexts/cartContext";
const ProductCard = ({ product }) => {
  const {
    title,
    price,
    salePrice,
    discount,
    sizes,
    colors,
    images,
    stock,
    _id,
  } = product;
  const { addToCart } = useCart();

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [showTick, setShowTick] = useState(false);
  const navigate = useNavigate();
  const slugify = (str) => {
    str
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [images]);

  // Get creative color names using color-namer with pantone and other color sets
  const getCreativeColorName = (hex) => {
    try {
      const namedColors = namer(hex, { pick: ["pantone", "ntc", "roygbiv"] });

      // Prioritize pantone colors for more creative names
      if (namedColors.pantone && namedColors.pantone.length > 0) {
        return namedColors.pantone[0].name;
      }

      // Fall back to ntc (Name That Color) for unique names
      if (namedColors.ntc && namedColors.ntc.length > 0) {
        return namedColors.ntc[0].name;
      }

      // Final fallback to roygbiv
      if (namedColors.roygbiv && namedColors.roygbiv.length > 0) {
        return namedColors.roygbiv[0].name;
      }

      return hex;
    } catch {
      return hex;
    }
  };

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    if (stock === 0) return;
    setLoading(true);
    try {
      addToCart(_id);
      alert("Added to cart");
    } catch (err) {
      console.error("Cart error:", err.response?.data || err.message);
      alert("Failed to add to cart");
    } finally {
      setLoading(false);
    }
  };

  const handleWishlistToggle = (e) => {
    e.stopPropagation();
    setIsInWishlist(!isInWishlist);
    // Add your wishlist API call here
  };

  const handleProductClick = () => {
    const slug = slugify(product.title);
    navigate(`/products/${product._id}/${slug}`);
  };

  const displayPrice = salePrice ? (
    <>
      <span className="text-red-600 font-semibold">₹{salePrice}</span>
      <span className="line-through text-gray-500 ml-2">₹{price}</span>
    </>
  ) : (
    <span className="text-black font-semibold">₹{price}</span>
  );

  const isOutOfStock = stock === 0;

  return (
    <div className="group cursor-pointer relative" onClick={handleProductClick}>
      {/* Product Image */}
      <div
        className={`relative overflow-hidden bg-gray-50 mb-3 transition-all duration-500 group-hover:shadow-2xl group-hover:shadow-blue-100 ${
          isOutOfStock ? "grayscale opacity-75" : ""
        }`}
      >
        <img
          src={images[currentImageIndex]}
          alt={title}
          className={`w-full aspect-[3/4] object-cover transition-all duration-700 ${
            isOutOfStock
              ? "grayscale"
              : "group-hover:scale-110 group-hover:rotate-1"
          }`}
        />

        {/* Animated Border Effect */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col space-y-1">
          {discount > 0 && (
            <span className="bg-red-600 text-white text-xs px-2 py-1 font-medium animate-pulse">
              {discount}% OFF
            </span>
          )}
        </div>

        {/* Quick Actions */}
        <div className="absolute top-3 right-3 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-110">
          <button
            onClick={handleWishlistToggle}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 transform hover:scale-125 ${
              isInWishlist
                ? "bg-red-600 text-white shadow-lg"
                : "bg-white text-gray-700 hover:bg-gray-100 shadow-md"
            }`}
          >
            <Heart
              className={`w-5 h-5 transition-all duration-300 ${
                isInWishlist ? "fill-current" : ""
              }`}
            />
          </button>
        </div>

        {/* Quick Add Button */}

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute bottom-0 left-0 right-0 bg-gray-600 bg-opacity-90 text-white text-center py-2">
            <span className="text-sm font-medium">OUT OF STOCK</span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div
        className={`space-y-1 transition-all duration-300 ${
          isOutOfStock ? "opacity-60" : ""
        }`}
      >
        <h3 className="text-sm text-gray-900 line-clamp-2 leading-tight group-hover:text-black transition-colors duration-300">
          {title}
        </h3>

        {/* Price */}
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-900">
            {displayPrice}
          </span>
        </div>

        {/* Colors */}
        <div className="flex items-center space-x-1 pt-1">
          {colors.slice(0, 4).map((color, index) => (
            <div
              key={index}
              className="w-4 h-4 rounded-full border border-gray-200 transition-all duration-300 hover:scale-125 hover:border-gray-400"
              style={{ backgroundColor: color }}
              title={getCreativeColorName(color)}
            />
          ))}
          {colors.length > 4 && (
            <span className="text-xs text-gray-500 ml-1">
              +{colors.length - 4}
            </span>
          )}
        </div>

        {/* Sizes and Add to Cart Icon */}
        <div className="text-xs text-gray-500 pt-1 flex items-center justify-between">
          <span>Sizes: {sizes.join(", ")}</span>

          {!isOutOfStock && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (loading || showTick) return;
                setLoading(true);
                addToCart(_id)
                  .then(() => {
                    setShowTick(true);
                    setTimeout(() => setShowTick(false), 2000);
                  })
                  .catch((err) => {
                    console.error(
                      "Cart error:",
                      err.response?.data || err.message
                    );
                    alert("Failed to add to cart");
                  })
                  .finally(() => setLoading(false));
              }}
              title="Add to cart"
              className="ml-2"
            >
              {showTick ? (
                <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center transition-all duration-300">
                  <Check className="w-3 h-3 text-white" />
                </div>
              ) : (
                <ShoppingBag className="w-5 h-5 text-black transition-transform duration-300 hover:scale-110" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Floating Animation Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-blue-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-ping transition-all duration-1000 delay-100"></div>
        <div className="absolute top-3/4 right-1/4 w-2 h-2 bg-pink-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-ping transition-all duration-1000 delay-300"></div>
        <div className="absolute top-1/2 left-3/4 w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-ping transition-all duration-1000 delay-500"></div>
      </div>
    </div>
  );
};

export default ProductCard;
