import React, { useState } from "react";
import axios from "../api/axios";
import { motion, AnimatePresence } from "framer-motion";

const Signup = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    otp: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSignup = async () => {
    const { name, email, password } = formData;
    if (!name || !email || !password) {
      setMessage("All fields are required");
      return;
    }

    try {
      const res = await axios.post("/auth/signup", { name, email, password });
      setMessage(res.data.message);
      setStep(2);
    } catch (err) {
      setMessage(err.response?.data?.message || "Signup failed");
    }
  };

  const handleVerify = async () => {
    const { email, otp } = formData;

    if (!otp) {
      setMessage("Please enter the OTP");
      return;
    }

    try {
      const res = await axios.post("/auth/verify-signup", { email, otp });
      setMessage(res.data.message);
    } catch (err) {
      setMessage(err.response?.data?.message || "OTP verification failed");
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-20 p-6 bg-white rounded-2xl shadow-lg">
      <h2 className="text-2xl font-bold text-center mb-6">Signup</h2>

      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              onChange={handleChange}
              value={formData.name}
              className="w-full mb-4 px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              onChange={handleChange}
              value={formData.email}
              className="w-full mb-4 px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              onChange={handleChange}
              value={formData.password}
              className="w-full mb-4 px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
            />

            <button
              onClick={handleSignup}
              className="w-full bg-blue-500 text-white py-2 rounded-xl hover:bg-blue-600 transition"
            >
              Send OTP
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="step2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <p className="mb-2 text-gray-600 text-center">
              Enter the OTP sent to your email
            </p>

            <input
              type="text"
              name="otp"
              placeholder="OTP"
              onChange={handleChange}
              value={formData.otp}
              className="w-full mb-4 px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
            />

            <button
              onClick={handleVerify}
              className="w-full bg-green-500 text-white py-2 rounded-xl hover:bg-green-600 transition"
            >
              Verify & Complete Signup
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {message && (
        <p className="mt-4 text-sm text-red-600 text-center">{message}</p>
      )}
    </div>
  );
};

export default Signup;
