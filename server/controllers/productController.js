import Product from "../models/Product.js";

// ✅ Create a new product
export const createProduct = async (req, res) => {
  console.log("req.body:", req.body);
  console.log("req.file:", req.file);

  const { name, type, description, price, fat, stock } = req.body;
  const image = req.file?.path;

  if (!image) {
    return res.status(400).json({ error: "Image upload failed (image not received)" });
  }

  try {
    const product = await Product.create({
      name,
      type,
      description,
      price: Number(price),
      fat,
      stock: Number(stock),
      image,
    });

    res.status(201).json(product);
  } catch (err) {
    console.error("Product creation error:", err);
    res.status(500).json({ error: "Product creation failed", details: err.message });
  }
};

// ✅ Get all products (with optional filter)
export const getAllProducts = async (req, res) => {
  const { type } = req.query;

  try {
    const filter = type ? { type } : {};
    const products = await Product.find(filter);
    res.json(products);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ error: "Error fetching products" });
  }
};

// ✅ Delete a product
export const deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("Error deleting product:", err);
    res.status(400).json({ error: "Product deletion failed" });
  }
};

// ✅ Update a product
export const updateProduct = async (req, res) => {
  const updates = req.body;
  if (req.file) updates.image = req.file.path;

  try {
    const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.json(product);
  } catch (err) {
    console.error("Error updating product:", err);
    res.status(400).json({ error: "Product update failed" });
  }
};
