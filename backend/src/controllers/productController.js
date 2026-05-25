import { z } from "zod";
import cloudinary from "../config/cloudinary.js";
import { Product } from "../models/Product.js";

const productSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.coerce.number().min(0),
  category: z.string().min(1),
  stock: z.coerce.number().min(0).default(0),
  status: z.enum(["active", "inactive"]).default("active"),
  featured: z.coerce.boolean().default(false),
  sku: z.string().min(1),
});

const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "ecommerce-dashboard", resource_type: "image" },
      (error, result) => {
        if (error || !result) return reject(error || new Error("Upload failed"));
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
};

const deleteFromCloudinary = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Failed to delete image from Cloudinary:", error);
  }
};

export const getProducts = async (req, res) => {
  try {
    const { search, category, status, sort, page = "1", limit = "12" } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    if (category && category !== "all") {
      query.category = category;
    }

    if (status && status !== "all") {
      query.status = status;
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    let sortObj = { createdAt: -1 };
    if (sort === "price-asc") sortObj = { price: 1 };
    else if (sort === "price-desc") sortObj = { price: -1 };
    else if (sort === "name-asc") sortObj = { name: 1 };
    else if (sort === "name-desc") sortObj = { name: -1 };
    else if (sort === "stock") sortObj = { stock: 1 };

    const [products, total] = await Promise.all([
      Product.find(query).sort(sortObj).skip(skip).limit(limitNum),
      Product.countDocuments(query),
    ]);

    res.json({
      products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ message: "Product not found" });
      return;
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const createProduct = async (req, res) => {
  try {
    const data = productSchema.parse(req.body);

    const existingSku = await Product.findOne({ sku: data.sku });
    if (existingSku) {
      res.status(400).json({ message: "SKU already exists" });
      return;
    }

    let images = [];

    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      const uploadPromises = req.files.map((file) =>
        uploadToCloudinary(file.buffer)
      );
      images = await Promise.all(uploadPromises);
    }

    const product = await Product.create({ ...data, images });
    res.status(201).json(product);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ message: error.errors[0].message });
      return;
    }
    res.status(500).json({ message: "Server error" });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ message: "Product not found" });
      return;
    }

    const data = productSchema.partial().parse(req.body);

    let newImages = [];
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      const uploadPromises = req.files.map((file) =>
        uploadToCloudinary(file.buffer)
      );
      newImages = await Promise.all(uploadPromises);
    }

    let existingImages = [];
    if (req.body.existingImages) {
      try {
        existingImages = JSON.parse(req.body.existingImages);
      } catch {
        existingImages = product.images;
      }
    } else {
      existingImages = product.images;
    }

    const removedImages = product.images.filter(
      (img) => !existingImages.some((ei) => ei.publicId === img.publicId)
    );
    await Promise.all(removedImages.map((img) => deleteFromCloudinary(img.publicId)));

    const allImages = [...existingImages, ...newImages].slice(0, 8);

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { ...data, images: allImages },
      { new: true, runValidators: true }
    );

    res.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ message: error.errors[0].message });
      return;
    }
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ message: "Product not found" });
      return;
    }

    await Promise.all(product.images.map((img) => deleteFromCloudinary(img.publicId)));

    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const bulkDeleteProducts = async (req, res) => {
  try {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      res.status(400).json({ message: "No product IDs provided" });
      return;
    }

    const products = await Product.find({ _id: { $in: ids } });

    const deletePromises = products.flatMap((p) =>
      p.images.map((img) => deleteFromCloudinary(img.publicId))
    );
    await Promise.all(deletePromises);

    await Product.deleteMany({ _id: { $in: ids } });
    res.json({ message: `${ids.length} products deleted successfully` });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getProductStats = async (_req, res) => {
  try {
    const [totalProducts, outOfStock, featured, categoryStats, valueResult] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ stock: 0 }),
      Product.countDocuments({ featured: true }),
      Product.aggregate([
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      Product.aggregate([
        { $group: { _id: null, total: { $sum: { $multiply: ["$price", "$stock"] } } } },
      ]),
    ]);

    const lowStock = await Product.countDocuments({ stock: { $gt: 0, $lte: 10 } });
    const totalValue = valueResult[0]?.total || 0;

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyStats = await Product.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { month: { $month: "$createdAt" }, year: { $year: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    res.json({
      totalProducts,
      outOfStock,
      lowStock,
      featured,
      totalValue,
      categoryStats,
      monthlyStats,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getCategories = async (_req, res) => {
  try {
    const categories = await Product.distinct("category");
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
