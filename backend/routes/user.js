// routes/user.js
import express from "express";
const router = express.Router();
import User from "../models/User.js";
import { protect } from "../middlewares/auth.js";

router.post("/add-address", protect, async (req, res) => {
  const {
    fullName,
    street,
    city,
    state,
    postalCode,
    country,
    phone,
    isDefault,
  } = req.body;

  try {
    const user = await User.findById(req.user.id);

    if (!user) return res.status(404).json({ message: "User not found" });

    if (isDefault) {
      // Unset other default addresses
      user.addresses.forEach((addr) => (addr.isDefault = false));
    }

    user.addresses.push({
      fullName,
      street,
      city,
      state,
      postalCode,
      country,
      phone,
      isDefault,
    });
    await user.save();

    res.json({
      message: "Address added successfully",
      addresses: user.addresses,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to add address", error: err.message });
  }
});
router.put("/update-address/:index", protect, async (req, res) => {
  const index = parseInt(req.params.index);
  const updateData = req.body;

  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.addresses[index]) {
      return res.status(404).json({ message: "Address not found" });
    }

    // If new address is marked default, unset others
    if (updateData.isDefault) {
      user.addresses.forEach((addr, i) => {
        if (i !== index) addr.isDefault = false;
      });
    }

    user.addresses[index] = { ...user.addresses[index]._doc, ...updateData };
    await user.save();

    res.json({ message: "Address updated", addresses: user.addresses });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error updating address", error: err.message });
  }
});

// ❌ Delete address by index
router.delete("/delete-address/:index", protect, async (req, res) => {
  const index = parseInt(req.params.index);

  try {
    const user = await User.findById(req.user.id);
    if (!user || index < 0 || index >= user.addresses.length) {
      return res.status(404).json({ message: "Address not found" });
    }

    const removed = user.addresses.splice(index, 1);
    await user.save();

    res.json({
      message: "Address deleted",
      deleted: removed[0],
      addresses: user.addresses,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error deleting address", error: err.message });
  }
});

router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ addresses: user.addresses });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch addresses", error: err.message });
  }
});

export default router;
