import express from 'express';
import Message from '../models/Message.js';

const router = express.Router();

// Get all contact messages
router.get('/', async (req, res) => {
  try {
    const messages = await Message.find({});
    res.status(200).json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Post a new contact message
router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    const newMessage = new Message({
      name,
      email,
      message,
      date: new Date().toLocaleDateString()
    });
    const savedMessage = await newMessage.save();
    res.status(201).json(savedMessage);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reply to a message thread
router.post('/:id/reply', async (req, res) => {
  try {
    const { sender, message } = req.body;
    const msgObj = await Message.findById(req.params.id);
    if (!msgObj) return res.status(404).json({ error: 'Message not found' });

    msgObj.replies.push({ sender, message });
    const updated = await msgObj.save();
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Clear All Inbox Messages Route
router.delete('/clear/all', async (req, res) => {
  try {
    await Message.deleteMany({});
    res.status(200).json({ success: true, message: 'All inbox messages cleared successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete single message
router.delete('/:id', async (req, res) => {
  try {
    await Message.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;