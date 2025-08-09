import express from 'express';
import upload from '../middlewares/upload.js';
import {
  createProduct,
  getAllProducts,
  deleteProduct,
  updateProduct,
} from '../controllers/productController.js';

const router = express.Router();

router.post('/', upload.single('image'), createProduct);      // Admin
router.get('/', getAllProducts);                              // All users
router.delete('/:id', deleteProduct);                         // Admin
router.put('/:id', upload.single('image'), updateProduct);    // Admin

export default router;
