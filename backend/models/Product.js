import mongoose from 'mongoose';

// Product database structure or schema
const productSchema = new mongoose.Schema({
  id: { type: Number, required: true },
  title: { type: String, required: true },
  price: { type: Number, required: true },
  image_url: { type: String, required: true },
  description: { type: String, required: true }
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);
export default Product;