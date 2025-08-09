import { useEffect, useState } from "react";
import API from "../api/axios";
import { useCart } from "../contexts/cartContext";
import { useAuth } from "../contexts/AuthContext";

const initialAddress = {
  fullName: "",
  street: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
  phone: "",
  isDefault: true,
};

const CheckoutPage = () => {
  const { cart, fetchCart } = useCart();
  const { user } = useAuth(); // ✅ use inside component
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [newAddress, setNewAddress] = useState(initialAddress);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editIndex, setEditIndex] = useState(null);

  useEffect(() => {
    console.log(user, "USER");
  }, [user]);
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const res = await API.get("/user/me");
        const addr = res.data.addresses || [];
        setAddresses(addr);

        if (addr.length === 0) {
          setShowForm(true);
        } else {
          const defaultAddress = addr.find((a) => a.isDefault) || addr[0];
          setSelectedAddress(defaultAddress);
        }
      } catch (err) {
        console.error("Failed to load addresses", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAddresses();
  }, []);

  const handleAddressChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewAddress((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAddAddress = async () => {
    try {
      if (editIndex !== null) {
        const res = await API.put(
          `/user/update-address/${editIndex}`,
          newAddress
        );
        setAddresses(res.data.addresses);
        setSelectedAddress(
          newAddress.isDefault
            ? res.data.addresses.find((a) => a.isDefault)
            : res.data.addresses[editIndex]
        );
      } else {
        const res = await API.post("/user/add-address", newAddress);
        setAddresses(res.data.addresses);
        setSelectedAddress(
          newAddress.isDefault
            ? res.data.addresses.find((a) => a.isDefault)
            : res.data.addresses.at(-1)
        );
      }

      setShowForm(false);
      setNewAddress(initialAddress);
      setEditIndex(null);
    } catch (err) {
      alert(`Failed to save address: ${err}`);
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleCheckout = async () => {
    if (!selectedAddress)
      return alert("Please select or add a delivery address.");

    const loaded = await loadRazorpayScript();
    if (!loaded) return alert("Razorpay SDK failed to load");

    const amount = cart.items.reduce(
      (total, item) => total + item.product.salePrice * item.quantity,
      0
    );

    try {
      const orderData = await API.post("/payment/create-order", {
        amount,
      });

      const { orderId, currency } = orderData.data;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: amount * 100,
        currency,
        name: "MyStore",
        description: "Order Payment",
        order_id: orderId,
        handler: async function (response) {
          const verifyRes = await API.post("/payment/verify", {
            ...response,
            address: selectedAddress,
          });

          if (verifyRes.data.success) {
            console.log("Payment successful", verifyRes.data);
            alert("Payment successful!");
            fetchCart();
          } else {
            alert("Payment verification failed");
          }
        },
        prefill: {
          name: selectedAddress.fullName,
          email: "customer@example.com",
          contact: selectedAddress.phone,
        },
        theme: { color: "#000000" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Payment initiation failed", error);
      alert("Unable to create Razorpay order");
    }
  };

  if (loading) return <div className="p-10">Loading...</div>;
  if (!cart || cart.items.length === 0)
    return (
      <div className="p-10 text-center">
        <h2 className="text-xl">Your cart is empty.</h2>
      </div>
    );

  const total = cart.items.reduce(
    (sum, item) => sum + item.product.salePrice * item.quantity,
    0
  );

  return (
    <div className="p-6 lg:px-32">
      <h1 className="text-2xl font-bold mb-4">Checkout</h1>

      {/* Address Section */}
      <div className="mb-6">
        <h2 className="font-semibold mb-2">Delivery Address</h2>

        {addresses.length > 0 && (
          <div className="space-y-2 mb-4">
            {addresses.map((address, idx) => (
              <label
                key={idx}
                className="flex gap-2 items-start cursor-pointer justify-between"
              >
                <div className="flex gap-2 items-start">
                  <input
                    type="radio"
                    name="address"
                    checked={selectedAddress === address}
                    onChange={() => setSelectedAddress(address)}
                  />
                  <div>
                    <p className="font-medium">{address.fullName}</p>
                    <p className="text-sm text-gray-600">
                      {address.street}, {address.city}, {address.state} -{" "}
                      {address.postalCode}, {address.country}
                    </p>
                    <p className="text-sm text-gray-600">
                      Phone: {address.phone}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setNewAddress(address);
                    setShowForm(true);
                    setEditIndex(idx);
                  }}
                  className="text-blue-500 text-sm hover:underline"
                >
                  Edit
                </button>
              </label>
            ))}
          </div>
        )}

        {!showForm && (
          <button
            className="text-blue-600 hover:underline mb-4"
            onClick={() => setShowForm(true)}
          >
            + Add New Address
          </button>
        )}

        {showForm && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {[
              "fullName",
              "street",
              "city",
              "state",
              "postalCode",
              "country",
              "phone",
            ].map((field) => (
              <input
                key={field}
                type="text"
                name={field}
                placeholder={field}
                value={newAddress[field]}
                onChange={handleAddressChange}
                className="border p-2 rounded"
                required
              />
            ))}

            <label className="col-span-2 flex gap-2 items-center">
              <input
                type="checkbox"
                name="isDefault"
                checked={newAddress.isDefault}
                onChange={handleAddressChange}
              />
              Set as default address
            </label>

            <button
              onClick={handleAddAddress}
              className="col-span-2 bg-black text-white py-2 rounded"
            >
              {editIndex !== null ? "Update Address" : "Save Address"}
            </button>
          </div>
        )}
      </div>

      {/* Cart Summary */}
      <div className="mb-6">
        {cart.items.map((item) => (
          <div key={item.product._id} className="flex justify-between mb-2">
            <span>
              {item.product.title} × {item.quantity}
            </span>
            <span>₹{item.product.salePrice * item.quantity}</span>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center mb-6">
        <strong>Total</strong>
        <strong>₹{total}</strong>
      </div>

      <button
        onClick={handleCheckout}
        className="bg-black text-white px-6 py-3 rounded text-lg"
      >
        Pay Now
      </button>
    </div>
  );
};

export default CheckoutPage;
