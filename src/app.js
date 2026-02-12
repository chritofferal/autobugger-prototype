const express = require('express');
const app = express();

app.use(express.json());

// In-memory data store
const users = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'admin' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'user' },
  { id: 3, name: 'Charlie Brown', email: 'charlie@example.com', role: 'user' },
];

const products = [
  { id: 1, name: 'Widget A', price: 29.99, stock: 100, category: 'widgets' },
  { id: 2, name: 'Gadget B', price: 49.99, stock: 50, category: 'gadgets' },
  { id: 3, name: 'Doohickey C', price: 9.99, stock: 200, category: 'widgets' },
];

const orders = [];
let nextOrderId = 1;

// ============================================
// USER ENDPOINTS
// ============================================

// Get all users
app.get('/api/users', (req, res) => {
  const { role } = req.query;
  if (role) {
    const filtered = users.filter(u => u.role === role);
    return res.json(filtered);
  }
  res.json(users);
});

// Get user by ID
app.get('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === req.params.id); // BUG 1: comparing number to string
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.json(user);
});

// Create user
app.post('/api/users', (req, res) => {
  const { name, email, role } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  // Check for duplicate email
  const existing = users.find(u => u.email === email);
  if (existing) {
    return res.status(409).json({ error: 'Email already exists' });
  }

  const newUser = {
    id: users.length + 1, // BUG 2: not safe if users are deleted — can create duplicate IDs
    name,
    email,
    role: role || 'user',
  };
  users.push(newUser);
  res.status(201).json(newUser);
});

// ============================================
// PRODUCT ENDPOINTS
// ============================================

// Get all products
app.get('/api/products', (req, res) => {
  const { category, maxPrice } = req.query;
  let result = products;

  if (category) {
    result = result.filter(p => p.category === category);
  }

  if (maxPrice) {
    result = result.filter(p => p.price <= maxPrice); // BUG 3: comparing number to string
  }

  res.json(result);
});

// Get product by ID
app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

// Update product stock
app.patch('/api/products/:id/stock', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const { quantity } = req.body;
  product.stock = product.stock + quantity; // BUG 4: no validation — can set negative stock

  res.json(product);
});

// ============================================
// ORDER ENDPOINTS
// ============================================

// Create order
app.post('/api/orders', (req, res) => {
  const { userId, items } = req.body;

  if (!userId || !items || items.length === 0) { // BUG 5: items.length crashes if items is not an array
    return res.status(400).json({ error: 'userId and items are required' });
  }

  // Validate user exists
  const user = users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  let total = 0;
  const orderItems = [];

  for (const item of items) {
    const product = products.find(p => p.id === item.productId);
    if (!product) {
      return res.status(404).json({ error: `Product ${item.productId} not found` });
    }

    if (product.stock < item.quantity) {
      return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
    }

    product.stock -= item.quantity;
    const itemTotal = product.price * item.quantity;
    total += itemTotal;

    orderItems.push({
      productId: product.id,
      productName: product.name,
      quantity: item.quantity,
      unitPrice: product.price,
      itemTotal,
    });
  }

  const order = {
    id: nextOrderId++,
    userId,
    items: orderItems,
    total: total.toFixed(2), // BUG 6: toFixed returns a string, not a number — breaks downstream calculations
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  orders.push(order);
  res.status(201).json(order);
});

// Get orders for a user
app.get('/api/orders', (req, res) => {
  const { userId } = req.query;

  if (userId) {
    const userOrders = orders.filter(o => o.userId === parseInt(userId));
    return res.json(userOrders);
  }

  res.json(orders);
});

// Calculate order summary for a user
app.get('/api/users/:id/order-summary', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const userOrders = orders.filter(o => o.userId === userId);
  const totalSpent = userOrders.reduce((sum, o) => sum + o.total, 0); // BUG 7: o.total is a string (from BUG 6), so this concatenates instead of adding

  res.json({
    userId,
    name: user.name,
    orderCount: userOrders.length,
    totalSpent,
  });
});

// ============================================
// SEARCH ENDPOINT
// ============================================

app.get('/api/search', (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({ error: 'Search query is required' });
  }

  const matchingProducts = products.filter(p =>
    p.name.toLowerCase().includes(q.toLowerCase())
  );

  const matchingUsers = users.filter(u =>
    u.name.toLowerCase().includes(q) // BUG 8: forgot to lowercase the query — case-sensitive on user search but case-insensitive on products
  );

  res.json({
    products: matchingProducts,
    users: matchingUsers,
  });
});

module.exports = app;
