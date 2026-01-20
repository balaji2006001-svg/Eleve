// ================= STARTUP LOG =================
console.log("SERVER.JS STARTED");

// ================= SAFETY NET =================
process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION:", err);
  process.exit(1);
});

process.on("unhandledRejection", (err) => {
  console.error("UNHANDLED PROMISE REJECTION:", err);
  process.exit(1);
});

// ================= IMPORTS =================
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ================= APP =================
const app = express();

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ================= CONFIG =================
const PORT = process.env.PORT || 5000;
const JWT_SECRET = "your-secret-key-change-this";

// ================= DATABASE =================
const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "root",
  database: "ecommerce",
  waitForConnections: true,
  connectionLimit: 10,
});

// ================= HEALTH CHECK =================
app.get("/", (req, res) => {
  res.send("Backend API is running successfully");
});

// ================= PRODUCTS =================
app.get("/api/products", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM products");
    res.json(
      rows.map((p) => ({
        ...p,
        price: Number(p.price),
      }))
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= AUTH =================
app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;

  const [existing] = await pool.query(
    "SELECT id FROM users WHERE email = ?",
    [email]
  );

  if (existing.length) {
    return res.status(400).json({ error: "Email already exists" });
  }

  const hashed = await bcrypt.hash(password, 10);

  const [result] = await pool.query(
    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
    [name, email, hashed]
  );

  const token = jwt.sign(
    { id: result.insertId },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({
    user: { id: result.insertId, name, email },
    token,
  });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  const [rows] = await pool.query(
    "SELECT * FROM users WHERE email = ?",
    [email]
  );

  if (!rows.length) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const user = rows[0];
  const valid = await bcrypt.compare(password, user.password);

  if (!valid) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign(
    { id: user.id },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({
    user: { id: user.id, name: user.name, email },
    token,
  });
});

// ================= CART HELPERS =================
async function getOrCreateCart(userId) {
  console.log("GET OR CREATE CART FOR USER ID:", userId);
  if (!userId) throw new Error("User ID is required");

  const [rows] = await pool.query(
    "SELECT id FROM carts WHERE user_id = ?",
    [userId]
  );

  if (rows.length) return rows[0].id;

  const [result] = await pool.query(
    "INSERT INTO carts (user_id) VALUES (?)",
    [userId]
  );

  return result.insertId;
}

// ================= CART =================
app.get("/api/cart/:userId", async (req, res) => {
  try {
    const cartId = await getOrCreateCart(req.params.userId);

    const [items] = await pool.query(
      `
      SELECT 
        p.id,
        p.name,
        p.price,
        p.image_url,
        ci.quantity
      FROM cart_items ci
      JOIN products p ON p.id = ci.product_id
      WHERE ci.cart_id = ?
      `,
      [cartId]
    );

    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ ADD TO CART (MAIN)
app.post("/api/cart/item", async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    const normalizedProductId =
      typeof productId === "object" ? productId.id : productId;

    const cartId = await getOrCreateCart(userId);

    await pool.query(
      `
      INSERT INTO cart_items (cart_id, product_id, quantity)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE quantity = quantity + ?
      `,
      [cartId, normalizedProductId, quantity, quantity]
    );

    res.json({ message: "Item added to cart" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/cart/update", async (req, res) => {
  const { userId, productId, quantity } = req.body;
  const cartId = await getOrCreateCart(userId);

  await pool.query(
    "UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND product_id = ?",
    [quantity, cartId, productId]
  );

  res.json({ message: "Cart updated" });
});

app.delete("/api/cart/remove", async (req, res) => {
  const { userId, productId } = req.body;
  const cartId = await getOrCreateCart(userId);

  await pool.query(
    "DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?",
    [cartId, productId]
  );

  res.json({ message: "Item removed" });
});

// ================= START SERVER =================
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// ================= ORDERS =================
app.post("/api/orders", async (req, res) => {
  try {
    const { userId, items, total, shippingAddress } = req.body;

    if (!userId || !items || items.length === 0) {
      return res.status(400).json({ error: "Invalid order data" });
    }

    // 1️⃣ Create order
    const [orderResult] = await pool.query(
      `
      INSERT INTO orders (user_id, total, shipping_address, status)
      VALUES (?, ?, ?, ?)
      `,
      [userId, total, JSON.stringify(shippingAddress), "pending"]
    );

    const orderId = orderResult.insertId;

    // 2️⃣ Insert order items
    for (const item of items) {
      await pool.query(
        `
        INSERT INTO order_items (order_id, product_id, quantity, price)
        VALUES (?, ?, ?, ?)
        `,
        [orderId, item.productId, item.quantity, item.price]
      );
    }

    // 3️⃣ Clear cart
    const [cartRows] = await pool.query(
      "SELECT id FROM carts WHERE user_id = ?",
      [userId]
    );

    if (cartRows.length > 0) {
      await pool.query(
        "DELETE FROM cart_items WHERE cart_id = ?",
        [cartRows[0].id]
      );
    }

    res.json({
      success: true,
      orderId,
      message: "Order placed successfully",
    });
  } catch (err) {
    console.error("ORDER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// ================= CART HELPERS =================
async function getOrCreateCart(userId) {
  if (!userId) throw new Error("userId is required");

  const [rows] = await pool.query(
    "SELECT id FROM carts WHERE user_id = ?",
    [userId]
  );

  if (rows.length > 0) return rows[0].id;

  const [result] = await pool.query(
    "INSERT INTO carts (user_id) VALUES (?)",
    [userId]
  );

  return result.insertId;
}

// ================= CART ROUTES =================

// GET CART
app.get("/api/cart/:userId", async (req, res) => {
  try {
    const cartId = await getOrCreateCart(req.params.userId);

    const [items] = await pool.query(
      `
      SELECT 
        p.id,
        p.name,
        p.price,
        p.image_url,
        ci.quantity
      FROM cart_items ci
      JOIN products p ON p.id = ci.product_id
      WHERE ci.cart_id = ?
      `,
      [cartId]
    );

    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ ADD TO CART (THIS FIXES YOUR 404)
app.post("/api/cart/add", async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    if (!userId || !productId) {
      return res.status(400).json({ error: "Missing data" });
    }

    const cartId = await getOrCreateCart(userId);

    await pool.query(
      `
      INSERT INTO cart_items (cart_id, product_id, quantity)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE quantity = quantity + ?
      `,
      [cartId, productId.id, quantity || 1, quantity || 1]
    );

    res.json({ message: "Item added to cart" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// UPDATE QUANTITY
app.put("/api/cart/update", async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;
    const cartId = await getOrCreateCart(userId);

    await pool.query(
      "UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND product_id = ?",
      [quantity, cartId, productId]
    );

    res.json({ message: "Cart updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// REMOVE ITEM
app.delete("/api/cart/remove", async (req, res) => {
  try {
    const { userId, productId } = req.body;
    const cartId = await getOrCreateCart(userId);

    await pool.query(
      "DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?",
      [cartId, productId]
    );

    res.json({ message: "Item removed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


