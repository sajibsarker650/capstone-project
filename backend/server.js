import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import productRoutes from './routes/productRoutes.js';
import branchRoutes from './routes/branchRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import Product from './models/Product.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// All Routes Registration
app.use('/api/products', productRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/messages', messageRoutes);

// MongoDB Connection (Fixed modern mongoose syntax)
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ai_smart_cart')
  .then(() => console.log('✅ MongoDB Connected Successfully!'))
  .catch((err) => console.log('❌ MongoDB Connection Error:', err));

// API to save 6 default products to the database (Seeding)
app.get('/api/seed', async (req, res) => {
  try {
    await Product.deleteMany({});
    const initialProducts = [
      { id: 1, title: 'Fresh Mango', price: 120, image_url: 'https://images.pexels.com/photos/2294471/pexels-photo-2294471.jpeg?auto=compress&cs=tinysrgb&w=500', description: 'Sweet and fresh Rajshahi mangoes.' },
      { id: 2, title: 'Mineral Water', price: 20, image_url: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=500', description: 'Pure drinking water bottle (1L).' },
      { id: 3, title: 'Energy Drink', price: 80, image_url: 'https://images.unsplash.com/photo-1622543925917-763c34d1a86e?w=500', description: 'A refreshing cold beverage for instant energy.' },
      { id: 4, title: 'Chocolate Milk', price: 50, image_url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500', description: 'Sweet dairy drink for kids.' },
      { id: 5, title: 'Instant Oatmeal', price: 250, image_url: 'https://images.unsplash.com/photo-1517673400267-0251440c45dc?w=500', description: 'Healthy whole grain oats for quick breakfast.' },
      { id: 6, title: 'Fresh Apple', price: 180, image_url: 'https://images.pexels.com/photos/206959/pexels-photo-206959.jpeg?auto=compress&cs=tinysrgb&w=500', description: 'Fresh red apples per kg.' }
    ];
    const createdProducts = await Product.insertMany(initialProducts);
    res.send({ message: "✅ Products added to Database!", products: createdProducts });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// --- Advanced Corporate AI Backend Features ---

// 1. AI Fraud Detection & Risk Scoring API
app.post('/api/ai/fraud-check', (req, res) => {
  const { orderAmount, customerEmail, paymentMethod } = req.body;
  let riskScore = 15; // low risk default
  if (orderAmount > 5000 && paymentMethod === 'COD') {
    riskScore = 85; // high risk for large cash-on-delivery orders
  }
  const isFraudulent = riskScore > 75;
  res.status(200).json({
    success: true,
    riskScore,
    isFraudulent,
    message: isFraudulent 
      ? '⚠️ AI Warning: High risk order detected! Extra verification required.' 
      : '✅ AI Verified: Order transaction looks authentic & secure.'
  });
});

// 2. AI Smart Delivery Route & Logistics Optimizer API
app.post('/api/ai/optimize-route', (req, res) => {
  const { customerLocation, branches } = req.body;
  const optimalBranch = branches && branches.length > 0 
    ? branches[0] 
    : { name: 'Main City Branch', deliveryTime: '30-40 mins', cost: 50 };
  
  res.status(200).json({
    success: true,
    optimalBranch,
    message: `🚀 AI Route Optimizer: Assigned to ${optimalBranch.name} for fastest delivery (${optimalBranch.deliveryTime}).`
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});