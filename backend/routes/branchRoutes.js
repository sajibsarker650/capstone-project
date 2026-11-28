import express from 'express';
import Branch from '../models/Branch.js';

const router = express.Router();

// Get all active branches
router.get('/', async (req, res) => {
    try {
        const branches = await Branch.find({ isActive: true });
        res.json(branches);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create a new branch (For Admin)
router.post('/', async (req, res) => {
    try {
        const { name, location } = req.body;
        const newBranch = new Branch({ name, location });
        const savedBranch = await newBranch.save();
        res.status(201).json(savedBranch);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;