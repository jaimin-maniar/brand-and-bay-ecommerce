import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const ImageCarousel = ({ images }) => {
  const [index, setIndex] = useState(0);
  const total = images.length;

  const prevImage = () => {
    setIndex((prev) => (prev - 1 + total) % total);
  };

  const nextImage = () => {
    setIndex((prev) => (prev + 1) % total);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden rounded-lg shadow-lg">
      {/* Image */}
      <img
        src={images[index]}
        alt={`Slide ${index + 1}`}
        className="w-full h-full object-cover transition-all duration-500"
      />

      {/* Prev Button */}
      <button
        onClick={prevImage}
        className="absolute top-1/2 left-4 transform -translate-y-1/2 bg-white/80 hover:bg-white text-black p-2 rounded-full shadow"
      >
        <ChevronLeft />
      </button>

      {/* Next Button */}
      <button
        onClick={nextImage}
        className="absolute top-1/2 right-4 transform -translate-y-1/2 bg-white/80 hover:bg-white text-black p-2 rounded-full shadow"
      >
        <ChevronRight />
      </button>

      {/* Indicators */}
      <div className="absolute bottom-3 w-full flex justify-center space-x-2">
        {images.map((_, i) => (
          <span
            key={i}
            className={`w-2 h-2 rounded-full ${
              i === index ? "bg-black" : "bg-gray-300"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default ImageCarousel;
