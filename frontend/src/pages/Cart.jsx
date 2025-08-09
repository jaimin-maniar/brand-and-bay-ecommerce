import { useEffect, useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";
import { useCart } from "../contexts/cartContext";
const CartPage = () => {
  const navigate = useNavigate();
  const { cart, loading, fetchCart, updateQuantity, removeItem, clearCart } =
    useCart();

  useEffect(() => {
    fetchCart();
  }, []);

  if (loading) return <div className="p-10">Loading cart...</div>;
  if (!cart || cart.items.length === 0)
    return (
      <div className="p-10 text-center">
        <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
        <button
          onClick={() => navigate("/collection")}
          className="bg-black text-white px-4 py-2 rounded-full mt-4"
        >
          Browse Products
        </button>
      </div>
    );

  const total = cart.items.reduce(
    (sum, item) => sum + item.product.salePrice * item.quantity,
    0
  );

  return (
    <div className="p-6 lg:px-32">
      <h1 className="text-2xl font-bold mb-6">Your Shopping Cart</h1>

      <div className="space-y-6">
        {cart.items.map((item) => (
          <div
            key={item.product._id}
            className="flex items-center justify-between border-b pb-4"
          >
            <div className="flex gap-4 items-center">
              <img
                src={item.product.images?.[0]}
                alt={item.product.title}
                className="w-20 h-20 object-cover rounded"
              />
              <div>
                <h2 className="font-semibold">{item.product.title}</h2>
                <p className="text-sm text-gray-500">
                  ₹{item.product.salePrice}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) =>
                  updateQuantity(item.product._id, parseInt(e.target.value))
                }
                className="w-16 border px-2 py-1 rounded"
              />
              <button
                onClick={() => removeItem(item.product._id)}
                className="text-red-500 hover:underline"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Total + Actions */}
      <div className="mt-10 flex justify-between items-center">
        <div className="text-xl font-semibold">Total: ₹{total}</div>
        <div className="flex gap-4">
          <button
            onClick={clearCart}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
          >
            Clear Cart
          </button>
          <button
            className="px-4 py-2 bg-black text-white rounded"
            onClick={() => navigate("/checkout")}
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
