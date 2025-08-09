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
