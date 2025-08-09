import Razorpay from "razorpay";
import crypto from "crypto";
import dotenv from "dotenv";
dotenv.config();
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create Razorpay Order
export const createOrder = async (req, res) => {
  try {
    const { amount } = req.body;

    const userId = req.user?.id;

    if (!amount || !userId) {
      return res.status(400).json({ error: "Amount and userId are required" });
    }

    const options = {
      amount: amount * 100, // Razorpay uses paise
      currency: "INR",
      receipt: `order_rcptid_${Math.random().toString(36).substr(2, 9)}`,
      notes: {
        userId: userId, // ✅ attach userId for tracking
      },
    };

    const order = await razorpay.orders.create(options);

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (err) {
    console.error("Order creation failed", err);
    res.status(500).json({ error: "Failed to create Razorpay order" });
  }
};

// Verify Razorpay Payment
export const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      address,
    } = req.body;

    const userId = req.user.id;

    const generated_signature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const isValid = generated_signature === razorpay_signature;

    if (!isValid) {
      return res
        .status(400)
        .json({ success: false, error: "Invalid signature" });
    }

    const userCart = await Cart.findOne({ user: userId }).populate(
      "items.product"
    );

    if (!userCart || userCart.items.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    const order = await Order.create({
      user: userId,
      items: userCart.items.map((item) => ({
        product: item.product._id,
        quantity: item.quantity,
        price: item.product.salePrice,
      })),
      address,
      amount: userCart.items.reduce(
        (sum, item) => sum + item.product.salePrice * item.quantity,
        0
      ),
      status: "Paid",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      paymentDetails: req.body, // Store full Razorpay response
    });

    res.json({ success: true, message: "Payment verified", order });
  } catch (err) {
    console.error("Payment verification failed", err);
    res.status(500).json({ error: "Verification failed" });
  }
};
