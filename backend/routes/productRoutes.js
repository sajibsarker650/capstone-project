import express from 'express';
import Product from '../models/Product.js';

const router = express.Router();

const BRANCHES = [
  'Gazipur Main Branch',
  'Uttara Hub',
  'Gulshan Express',
  'Daffodil Smart Outlet'
];

// Helper: Extract stock count for a specific branch from a Mongoose Map or plain object
const getBranchStock = (stockByBranch, branchName) => {
  if (!stockByBranch) return 0;
  if (typeof stockByBranch.get === 'function') {
    return stockByBranch.get(branchName) ?? 0;
  }
  return stockByBranch[branchName] ?? 0;
};

// Helper: Find other branches where the product is currently in stock
const getAvailableBranches = (stockByBranch, excludeBranch = '') => {
  const list = [];
  for (const b of BRANCHES) {
    if (b === excludeBranch) continue;
    const qty = getBranchStock(stockByBranch, b);
    if (qty > 0) {
      list.push({ branch: b, stock: qty });
    }
  }
  return list;
};

// Get all products (supports branch, category, and maxPrice filters)
router.get('/', async (req, res) => {
  try {
    const {
      branch = 'Gazipur Main Branch',
      category,
      maxPrice,
      includeOutOfStock = 'false'
    } = req.query;

    const products = await Product.find({}).sort({ id: 1, createdAt: 1 });

    let formatted = products.map((doc) => {
      const obj = doc.toObject();
      const currentBranchStock = getBranchStock(doc.stockByBranch, branch);

      // Convert Mongoose Map to a plain object for safe JSON serialization
      const stockObj = {};
      for (const b of BRANCHES) {
        stockObj[b] = getBranchStock(doc.stockByBranch, b);
      }

      return {
        ...obj,
        branch,
        stock: currentBranchStock,
        stockByBranch: stockObj,
        availableInBranches: getAvailableBranches(doc.stockByBranch, branch)
      };
    });

    // Exclude out-of-stock items for the selected branch unless includeOutOfStock is true
    if (includeOutOfStock !== 'true') {
      formatted = formatted.filter((item) => item.stock > 0);
    }

    // Filter by category
    if (category && category !== 'All') {
      formatted = formatted.filter(
        (item) => item.category?.toLowerCase() === category.toLowerCase()
      );
    }

    // Filter by maximum price cap
    if (maxPrice && Number(maxPrice) > 0) {
      formatted = formatted.filter((item) => item.price <= Number(maxPrice));
    }

    res.status(200).json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a new product (Admin)
router.post('/', async (req, res) => {
  try {
    const {
      title,
      price,
      image_url,
      description,
      category = 'General',
      comparisonGroup = 'general',
      unit = '1 unit',
      branch = 'Gazipur Main Branch',
      stock = 10,
      stockByBranch
    } = req.body;

    const initialStockMap = {};
    for (const b of BRANCHES) {
      initialStockMap[b] = stockByBranch?.[b] ?? (b === branch ? Number(stock) : 0);
    }

    const nextId = (await Product.countDocuments()) + 1;

    const newProduct = new Product({
      id: req.body.id || nextId,
      title,
      price: Number(price),
      image_url,
      description,
      category,
      comparisonGroup,
      unit,
      stockByBranch: initialStockMap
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
    const { title, price, description, category, comparisonGroup } = req.body;
    const updateFields = {
      ...(title !== undefined && { title }),
      ...(price !== undefined && { price: Number(price) }),
      ...(description !== undefined && { description }),
      ...(category !== undefined && { category }),
      ...(comparisonGroup !== undefined && { comparisonGroup })
    };

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      updateFields,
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

// Dynamic Pricing Adjustment Route
router.put('/:id/pricing', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const demandFactor = req.body.highDemand ? 1.1 : 0.95;
    product.price = Math.round(product.price * demandFactor);

    const updatedProduct = await product.save();
    res.status(200).json({
      success: true,
      product: updatedProduct,
      message: 'Adjusted product price based on market demand.'
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a product (Admin)
router.delete('/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;