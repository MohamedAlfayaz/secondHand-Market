import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    product_title: { type: String, required: true },
    brand: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, required: true },
    images: {
      type: [String],
      required: true
    },
    location: {
      type: String,
      required: true
    },
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
