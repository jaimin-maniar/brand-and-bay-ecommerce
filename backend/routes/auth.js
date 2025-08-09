import express from "express";
const router = express.Router();
import bcrypt from "bcrypt";
import User from "../models/User.js";
import { sendOTP } from "../utils/sendOTP.js"; // Assuming you have an email service to send OTPs
import generateToken from "../utils/token.js";
import { protect } from "../middlewares/auth.js";
export const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

// Step 1: Signup - send OTP
router.post("/signup", async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    return res
      .status(400)
      .json({ message: "Name, email and password are required" });
  }

  const existing = await User.findOne({ email });

  if (existing && existing.isVerified)
    return res.status(400).json({ message: "User already exists" });

  const hashed = await bcrypt.hash(password, 10);
  const otp = generateOTP();

  let user = existing || new User({ email });
  user.name = name; // ✅ Save name
  user.password = hashed;
  user.otp = otp;
  user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

  await user.save();
  await sendOTP(email, otp);

  res.json({ message: "OTP sent to email" });
});

// Step 2: Verify OTP and complete signup
// Step 2: Verify OTP and complete signup
router.post("/verify-signup", async (req, res) => {
  const { email, otp } = req.body;

  const user = await User.findOne({ email });
  if (!user || user.otp !== otp || user.otpExpiry < Date.now())
    return res.status(400).json({ message: "Invalid or expired OTP" });

  user.isVerified = true;
  user.otp = null;
  user.otpExpiry = null;
  await user.save();

  // ✅ Generate and set JWT token
  const token = generateToken(user);
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json({
    message: "Signup successful",
    user: {
      _id: user._id,
      email: user.email,
      name: user.name,
      isAdmin: user.isAdmin,
      isVerified: user.isVerified,
    },
  });
});

// Step 3: Login - check password and send OTP
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user || !user.isVerified)
    return res.status(400).json({ message: "User not found or not verified" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ message: "Invalid password" });

  const otp = generateOTP();
  user.otp = otp;
  user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
  await user.save();
  await sendOTP(email, otp);

  res.json({ message: "OTP sent for login verification" });
});

// Step 4: Verify login OTP
// Step 4: Verify login OTP
router.post("/verify-login", async (req, res) => {
  const { email, otp } = req.body;

  const user = await User.findOne({ email });
  if (!user || user.otp !== otp || user.otpExpiry < Date.now())
    return res.status(400).json({ message: "Invalid or expired OTP" });

  user.otp = null;
  user.otpExpiry = null;
  await user.save();

  // ✅ Generate and set JWT token
  const token = generateToken(user);
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json({
    message: "Login successful",
    user: {
      _id: user._id,
      email: user.email,
      name: user.name,
      isAdmin: user.isAdmin,
      isVerified: user.isVerified,
    },
  });
});

router.get("/me", protect, async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user });
});

// Logout: clear cookie
router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Strict",
  });
  res.json({ message: "Logged out" });
});

export default router;
