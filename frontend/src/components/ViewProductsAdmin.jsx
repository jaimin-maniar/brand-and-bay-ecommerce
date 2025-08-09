import React, { useEffect, useState } from "react";
import axios from "axios";
import EditProductForm from "./EditProductForm";
import API from "../api/axios";

const ViewProductsAdmin = () => {
  const [products, setProducts] = useState([]);
  const [editProduct, setEditProduct] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1); // for pagination
  const [loading, setLoading] = useState(false);

  const fetchProducts = async (pageNum = 1) => {
    setLoading(true);
    try {
      const res = await API.get(
        `/products/getProducts?page=${pageNum}&limit=10`
      );
      setProducts(res.data.products);
      setTotalPages(res.data.totalPages || 1);
      setPage(pageNum);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(page);
  }, []);

  const handleUpdate = async (updatedData) => {
    try {
      console.log("Product Data", updatedData);
      await API.put(`/products/update/${editProduct._id}`, updatedData);
      alert("Product updated");
      setEditProduct(null);
      fetchProducts(page); // refresh after update
    } catch (err) {
      console.error("Update failed:", err);
      alert("Failed to update product");
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">All Products</h2>

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {products.map((product) => (
            <div
              key={product._id}
              className="border rounded-lg p-4 shadow hover:shadow-lg transition"
            >
              <h3 className="text-lg font-semibold mb-2">{product.title}</h3>
              <div className="flex gap-2 overflow-x-auto mb-3">
                {product.images.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`img-${idx}`}
                    className="w-20 h-20 object-cover border rounded"
                  />
                ))}
              </div>
              <button
                onClick={() => {
                  setEditProduct(product);
                  console.log("Editing product:", product);
                }}
                className="bg-blue-600 text-white px-3 py-1 rounded"
              >
                Edit
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="mt-6 flex justify-center items-center gap-4">
        <button
          disabled={page <= 1}
          onClick={() => fetchProducts(page - 1)}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Prev
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button
          disabled={page >= totalPages}
          onClick={() => fetchProducts(page + 1)}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>

      {/* Modal for editing */}
      {editProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow max-h-[90vh] overflow-y-auto w-full max-w-2xl relative">
            <button
              onClick={() => setEditProduct(null)}
              className="absolute top-2 right-2 text-red-600 text-xl"
            >
              ✕
            </button>
            <h2 className="text-xl font-bold mb-4">Edit Product</h2>
            <EditProductForm product={editProduct} onSubmit={handleUpdate} />
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewProductsAdmin;
