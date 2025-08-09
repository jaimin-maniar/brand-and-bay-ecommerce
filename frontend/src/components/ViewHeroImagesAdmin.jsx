import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import API from "../api/axios";

const ViewHeroImagesAdmin = () => {
  const [heroImages, setHeroImages] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const deleteHeroImage = async (id) => {
    try {
      await API.delete(`/heroImages/deleteHeroImage/${id}`);
      setHeroImages((prev) => prev.filter((heroImage) => heroImage._id !== id));
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete hero image.");
    }
  };

  useEffect(() => {
    const fetchHeroImages = async () => {
      try {
        const response = await API.get("/heroImages/getHeroImages");
        setHeroImages(response.data);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to fetch hero images.");
      } finally {
        setLoading(false);
      }
    };

    fetchHeroImages();
  }, []);
  if (loading) {
    return (
      <motion.div
        className="max-w-4xl mx-auto mt-8 p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <motion.p
          className="text-center text-gray-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          Loading...
        </motion.p>
      </motion.div>
    );
  }
  if (heroImages.length === 0 && !error) {
    return <p>No hero images found.</p>;
  }

  return (
    <motion.div
      className="max-w-4xl mx-auto mt-8 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {loading ? (
        <motion.p
          className="text-center text-gray-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          Loading...
        </motion.p>
      ) : error ? (
        <motion.p
          className="text-center text-red-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {error}
        </motion.p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {heroImages?.map((heroImage) => (
            <motion.div
              key={heroImage._id}
              className="bg-white rounded shadow p-4 flex flex-col items-center"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <img
                src={heroImage.image}
                alt={heroImage.name}
                className="w-32 h-32 object-cover rounded mb-3 border"
              />
              <p className="font-semibold text-lg mb-2">{heroImage.name}</p>
              <button
                onClick={() => deleteHeroImage(heroImage._id)}
                className="bg-red-500 text-white px-4 py-1 rounded hover:bg-red-600 transition"
              >
                Delete
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default ViewHeroImagesAdmin;
