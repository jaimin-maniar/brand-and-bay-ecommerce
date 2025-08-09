import { useEffect, useState } from "react";
import API from "../api/axios";
import dayjs from "dayjs";

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await API.get("/orders/my"); // make sure backend route is /orders/me
        setOrders(res.data);
      } catch (err) {
        console.error("Failed to fetch orders", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);
  useEffect(() => {
    console.log(orders, "ORDERs");
  }, [orders]);
  if (loading) return <div className="p-10">Loading your orders...</div>;

  if (orders.length === 0)
    return (
      <div className="p-10 text-center">
        <h2 className="text-xl font-semibold">
          You haven’t placed any orders yet.
        </h2>
      </div>
    );

  return (
    <div className="p-6 lg:px-32">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>

      <div className="space-y-6">
        {orders.map((order) => (
          <div
            key={order._id}
            className="border border-gray-300 rounded p-4 shadow-sm"
          >
            <div className="mb-2 text-sm text-gray-600">
              <span className="font-semibold">Order ID:</span> {order._id}
            </div>

            <div className="mb-2 text-sm text-gray-600">
              <span className="font-semibold">Status:</span> {order.status}
            </div>

            <div className="mb-2 text-sm text-gray-600">
              <span className="font-semibold">Payment ID:</span>{" "}
              {order.razorpayPaymentId}
            </div>

            <div className="mb-4 text-sm text-gray-600">
              <span className="font-semibold">Placed On:</span>{" "}
              {dayjs(order.createdAt).format("DD MMM YYYY, h:mm A")}
            </div>

            <div className="mb-4">
              <h3 className="font-semibold">Items:</h3>
              <ul className="list-disc pl-5 text-sm text-gray-700">
                {order.items.map((item, index) => (
                  <li key={index} className="flex items-center gap-4">
                    <img
                      src={item.product?.images[0]}
                      alt={item.product?.title}
                      className="w-16 h-16 object-cover rounded border"
                    />
                    <div className="text-sm text-gray-700">
                      <p>
                        {item.product?.title || "Product"} × {item.quantity}
                      </p>
                      <p className="text-xs text-gray-500">
                        ₹{item.price * item.quantity}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mb-2">
              <h3 className="font-semibold">Shipping Address:</h3>
              <p className="text-sm text-gray-700">
                {order.address.fullName}, {order.address.street},{" "}
                {order.address.city}, {order.address.state} -{" "}
                {order.address.postalCode}, {order.address.country} <br />
                Phone: {order.address.phone}
              </p>
            </div>

            <div className="mt-4 text-right font-bold text-lg">
              Total: ₹{order.amount}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrdersPage;
