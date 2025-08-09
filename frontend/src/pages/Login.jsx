import React, { useState } from "react";
import API from "../api/axios";
import { useAuth } from "../contexts/AuthContext.jsx";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect } from "react";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const { handleVerifiedLogin, user } = useAuth();

  const handleLogin = async () => {
    try {
      await API.post("/auth/login", { email, password });
      alert("OTP sent for login");
      setStep(2);
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  const handleVerify = async () => {
    try {
      const res = await API.post("/auth/verify-login", { email, otp });
      console.log("Login Verification Response:", res);
      handleVerifiedLogin(res.data.user);
      console.log("User Data:", res.data.user);
      alert("Login success!");
      setEmail("");
      setPassword("");
      setOtp("");
      setStep(1);
    } catch (err) {
      alert("Invalid OTP");
    }
  };
  useEffect(() => {
    console.log(user, "Updated User");
  }, [user]);
  return (
    <div className="max-w-sm mx-auto mt-20 p-6 bg-white rounded-2xl shadow-lg">
      <h2 className="text-2xl font-bold text-center mb-6">Login</h2>

      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: 0.3 }}
          >
            <input
              className="w-full mb-3 px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
              placeholder="Email"
              onChange={(e) => setEmail(e.target.value)}
              value={email}
            />
            <input
              type="password"
              className="w-full mb-4 px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
              placeholder="Password"
              onChange={(e) => setPassword(e.target.value)}
              value={password}
            />
            <button
              onClick={handleLogin}
              className="w-full bg-blue-500 text-white py-2 rounded-xl hover:bg-blue-600 transition"
            >
              Login
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
          >
            <input
              className="w-full mb-4 px-4 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
              placeholder="Enter OTP"
              onChange={(e) => setOtp(e.target.value)}
              value={otp}
            />
            <button
              onClick={handleVerify}
              className="w-full bg-green-500 text-white py-2 rounded-xl hover:bg-green-600 transition"
            >
              Verify
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Login;
