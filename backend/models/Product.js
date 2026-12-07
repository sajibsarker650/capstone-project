import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    title: { type: String, required: true },
    price: { type: Number, required: true },
    image_url: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    comparisonGroup: { type: String, required: true },
    unit: { type: String, default: '1 unit' },
    stockByBranch: {
      type: Map,
      of: Number,
      required: true
    }
  },
  { timestamps: true }
);

const Product = mongoose.model('Product', productSchema);
export default Product;