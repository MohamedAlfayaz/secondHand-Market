import Product from "../models/product.model.js";

export const createProduct = async (req, res) => {
  try {
    const images = req.files.map(f => `/uploads/products/${f.filename}`);

    const product = await Product.create({
      ...req.body,
      images
    });

    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getProducts = async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json(products);
};

export const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Not found" });
  res.json(product);
};

export const updateProduct = async (req, res) => {
  const updates = req.body;

  if (req.files?.length) {
    updates.images = req.files.map(
      f => `/uploads/products/${f.filename}`
    );
  }

  const product = await Product.findByIdAndUpdate(
    req.params.id,
    updates,
    { new: true }
  );

  if (!product) return res.status(404).json({ message: "Not found" });
  res.json(product);
};

export const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: "Not found" });
  res.json({ message: "Product deleted" });
};
