

// const express = require("express");
// const mongoose = require("mongoose");
// const cors = require("cors");
// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");
// require("dotenv").config();

// const app = express();
// app.use(cors());
// app.use(express.json());

// // ===== User Schema =====
// const userSchema = new mongoose.Schema({
//   username: { type: String, required: true, unique: true },
//   password: { type: String, required: true }
// });
// const User = mongoose.model("User", userSchema);

// // ===== Token Helpers =====
// function generateAccessToken(user) {
//   return jwt.sign(
//     { id: user._id, username: user.username },
//     process.env.JWT_SECRET,
//     { expiresIn: "1h" } // short-lived
//   );
// }

// function generateRefreshToken(user) {
//   return jwt.sign(
//     { id: user._id, username: user.username },
//     process.env.REFRESH_SECRET,
//     { expiresIn: "7d" } // long-lived
//   );
// }

// // ===== Middleware to protect routes =====
// function authMiddleware(req, res, next) {
//   const authHeader = req.headers["authorization"];
//   console.log(`request:${authHeader}`);
//   const token = authHeader && authHeader.split(" ")[1]; // Bearer <token>
//   if (!token) return res.sendStatus(401);

//   jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
//     if (err) return res.status(403).json({ error: "Token expired or invalid" });
//     req.user = user;
//     next();
//   });
// }

// // ===== Routes =====

// // Register
// app.post("/register", async (req, res) => {
//   try {
//     const { username, password } = req.body;

//     const existing = await User.findOne({ username });
//     if (existing) return res.status(400).json({ message: "User exists" });

//     const hashed = await bcrypt.hash(password, 10);
//     const newUser = new User({ username, password: hashed });
//     await newUser.save();

//     res.status(201).json({ message: "User registered" });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // Login
// app.post("/login", async (req, res) => {
//   const { username, password } = req.body;

//   const user = await User.findOne({ username });
//   if (!user) return res.status(400).json({ message: "Invalid credentials" });

//   const isMatch = await bcrypt.compare(password, user.password);
//   if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

//   const accessToken = generateAccessToken(user);
//   const refreshToken = generateRefreshToken(user);

//   res.json({ accessToken, refreshToken });
// });

// // Refresh token
// app.post("/refresh", (req, res) => {
//   const { refreshToken } = req.body;
//   if (!refreshToken) return res.status(401).json({ error: "No token" });

//   jwt.verify(refreshToken, process.env.REFRESH_SECRET, (err, user) => {
//     if (err) return res.status(403).json({ error: "Invalid refresh token" });
//     const newAccessToken = generateAccessToken(user);
//     res.json({ accessToken: newAccessToken });
//   });
// });

// // Protected route
// app.get("/profile", authMiddleware, (req, res) => {
//   res.json({ message: `Welcome ${req.user.username}`, user: req.user });
// });

// // ===== MongoDB Connect =====
// mongoose.connect(process.env.MONGODB_URI)
//   .then(() => {
//     console.log("✅ MongoDB connected");
//     const PORT = process.env.PORT || 5000;
//     app.listen(PORT, () => console.log(`🚀 Server running on ${PORT}`));
//   })
//   .catch(err => console.error("❌ DB error:", err));




const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());
// app.use(cors({
//   origin: "http://localhost:3000", // change to deployed frontend URL
//   credentials: true
// }));

// ===== User Schema =====
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  refreshToken: { type: String } // store refresh token
});
const User = mongoose.model("User", userSchema);

// ===== Token Helpers =====
function generateAccessToken(user) {
  return jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
}

function generateRefreshToken(user) {
  return jwt.sign(
    { id: user._id, username: user.username },
    process.env.REFRESH_SECRET,
    { expiresIn: "7d" }
  );
}

// ===== Middleware to protect routes =====
function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Token expired or invalid" });
    req.user = user;
    next();
  });
}

// ===== Routes =====
app.get("/", (req, res)=>{
  res.send('hey, I am Yuvraj');
})

// Register
app.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    const existing = await User.findOne({ username });
    if (existing) return res.status(400).json({ message: "User already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const newUser = new User({ username, password: hashed });
    await newUser.save();

    res.status(201).json({ message: "✅ User registered successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshToken = refreshToken;
    await user.save();

    res.json({ accessToken, refreshToken });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Refresh token
app.post("/refresh", async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ error: "No token" });

    const user = await User.findOne({ refreshToken });
    if (!user) return res.status(403).json({ error: "Invalid refresh token" });

    jwt.verify(refreshToken, process.env.REFRESH_SECRET, (err, decoded) => {
      if (err) return res.status(403).json({ error: "Invalid refresh token" });
      const newAccessToken = generateAccessToken(user);
      res.json({ accessToken: newAccessToken });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Logout (invalidate refresh token)
app.post("/logout", async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: "No token" });

    const user = await User.findOne({ refreshToken });
    if (user) {
      user.refreshToken = null;
      await user.save();
    }
    res.json({ message: "✅ Logged out successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Protected route
app.get("/profile", authMiddleware, (req, res) => {
  res.json({ message: `Welcome ${req.user.username}`, user: req.user });
});

// ===== MongoDB Connect =====
mongoose.connect(process.env.MONGODB_URI, {
  // Connection pooling configs
  maxPoolSize: 10,   // maximum number of connections in pool
  minPoolSize: 2     // minimum number of connections kept alive
})
.then(() => {
  console.log("✅ MongoDB connected");
  const PORT = 5000;
  app.listen(PORT, () => console.log(`🚀 Server running on ${PORT}`));
})
.catch(err => console.error("❌ DB error:", err));
