const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


// 🔹 SIGNUP (Students Only)
exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (email === process.env.WARDEN_EMAIL) {
      return res.status(403).json({ message: "Warden cannot signup" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: "student",
    });

    await newUser.save();

    res.status(201).json({
      message: "Student registered successfully",
    });

  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 🔥 1. Find user (student or warden)
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "Invalid email" });
    }

    // 🔥 2. Compare password (bcrypt)
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // 🔥 3. Prepare user data
    const userData = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role, // 🔥 student or warden
    };

    // 🔥 4. Generate JWT
    const token = jwt.sign(
      {
        id: userData.id,
        role: userData.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // 🔥 5. Send response
    res.status(200).json({
      message: "Login successful",
      token,
      user: userData,
    });

  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
