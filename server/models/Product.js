import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['milk', 'paneer', 'ghee'], required: true },
  description: String,
  price: Number,
  fat: String,
  stock: Number,
  image: String,
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
