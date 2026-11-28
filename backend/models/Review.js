import mongoose from 'mongoose';

const replySchema = new mongoose.Schema({
    sender: { type: String, required: true }, // 'admin' ba 'customer'
    message: { type: String, required: true }
}, { timestamps: true });

const reviewSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    customerName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
    replies: [replySchema],
    isReadByAdmin: { type: Boolean, default: false }, // Admin notification-er jonno
    isReadByCustomer: { type: Boolean, default: true }  // Customer notification-er jonno
}, { timestamps: true });

export default mongoose.model('Review', reviewSchema);