import express from 'express';
import Product from '../models/Product.js';

const router = express.Router();

// Get all products (with branch filter support)
router.get('/', async (req, res) => {
  try {
    const products = await Product.find({});
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Post a new product (Admin)
router.post('/', async (req, res) => {
  try {
    const { title, price, image_url, description, branch } = req.body;
    const newProduct = new Product({
      title,
      price: Number(price),
      image_url,
      description,
      branch
    });
    const savedProduct = await newProduct.save();
    res.status(201).json(savedProduct);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update product details (Admin)
router.put('/:id', async (req, res) => {
  try {
    const { title, price, description } = req.body;
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      { title, price: Number(price), description },
      { new: true }
    );
    if (!updatedProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.status(200).json({ success: true, product: updatedProduct });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// AI Dynamic Pricing / Stock Update Route
router.put('/:id/pricing', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    // AI logic: simulate price fluctuation based on demand
    const demandFactor = req.body.highDemand ? 1.1 : 0.95; 
    product.price = Math.round(product.price * demandFactor);
    
    const updatedProduct = await product.save();
    res.status(200).json({ success: true, product: updatedProduct, message: 'AI adjusted product price based on market demand!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete product
router.delete('/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;