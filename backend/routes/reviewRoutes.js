import express from 'express';
import Review from '../models/Review.js';

const router = express.Router();

// Smart AI Auto-Reply Helper Function (Context / Sentiment Aware)
async function generateAIAutoReply(customerComment, productTitle) {
  try {
    const commentLower = customerComment.toLowerCase();
    
    // Check if review is negative / bad
    const isNegative = commentLower.includes('bad') || 
                       commentLower.includes('poor') || 
                       commentLower.includes('worst') || 
                       commentLower.includes('kharap') || 
                       commentLower.includes('faltu') ||
                       commentLower.includes('not good') ||
                       commentLower.includes('baje');

    if (isNegative) {
      return `We are extremely sorry to hear about your experience with "${productTitle}". We will review this issue and improve our service immediately. Thank you for letting us know.`;
    } else {
      return `Thank you so much for your wonderful feedback regarding "${productTitle}"! We are thrilled to hear you had a great experience.`;
    }
  } catch (error) {
    console.error("AI Auto-Reply Error:", error);
    return "Thank you for your message! How can we help you today?";
  }
}

// Get all reviews for a specific product
router.get('/:productId', async (req, res) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId });
    res.status(200).json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Post a Review & Automatically Trigger Context-Aware AI Reply
router.post('/', async (req, res) => {
  try {
    const { productId, productTitle, customerName, rating, comment } = req.body;

    const aiReplyMessage = await generateAIAutoReply(comment, productTitle || "our product");

    const newReview = new Review({
      productId,
      customerName: customerName || 'Valued Customer',
      rating,
      comment,
      replies: [
        {
          sender: 'admin',
          message: aiReplyMessage
        }
      ],
      isReadByAdmin: false,
      isReadByCustomer: true
    });

    const savedReview = await newReview.save();
    res.status(201).json(savedReview);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Unlimited Chat Reply Route (For both Admin & Customer manual typing)
router.post('/:id/reply', async (req, res) => {
  try {
    const { sender, message } = req.body;
    const reviewId = req.params.id;

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ error: 'Review/Chat not found' });
    }

    review.replies.push({
      sender: sender || 'admin',
      message: message
    });

    if (sender === 'customer') {
      review.isReadByAdmin = false;
    } else {
      review.isReadByCustomer = false;
    }

    const updatedReview = await review.save();
    res.status(200).json(updatedReview);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Clear All Reviews / Notifications Route
router.delete('/clear/all', async (req, res) => {
  try {
    await Review.deleteMany({});
    res.status(200).json({ success: true, message: 'All reviews/notifications cleared successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Single Review / Notification Route
router.delete('/:id', async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Review deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;