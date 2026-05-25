import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { config } from "./config/index.js";
import { User } from "./models/User.js";
import { Product } from "./models/Product.js";

const categories = ["Electronics", "Clothing", "Home & Garden", "Sports", "Books", "Toys", "Food & Beverages", "Beauty"];

const products = [
  { name: "Wireless Bluetooth Headphones", description: "Premium noise-cancelling headphones with 30-hour battery life and superior sound quality. Perfect for music lovers and professionals.", price: 149.99, category: "Electronics", stock: 45, sku: "SKU-WBH001", status: "active", featured: true, images: [{ url: "https://picsum.photos/seed/headphones/600/600", publicId: "seed-headphones" }] },
  { name: "Organic Cotton T-Shirt", description: "Soft, breathable organic cotton t-shirt available in multiple colors. Sustainable fashion at its best.", price: 29.99, category: "Clothing", stock: 120, sku: "SKU-OCT002", status: "active", featured: false, images: [{ url: "https://picsum.photos/seed/tshirt/600/600", publicId: "seed-tshirt" }] },
  { name: "Smart Home Security Camera", description: "1080p HD security camera with night vision, motion detection, and two-way audio. Keep your home safe.", price: 89.99, category: "Electronics", stock: 0, sku: "SKU-SHC003", status: "active", featured: true, images: [{ url: "https://picsum.photos/seed/camera/600/600", publicId: "seed-camera" }] },
  { name: "Stainless Steel Water Bottle", description: "Double-walled insulated water bottle that keeps drinks cold for 24 hours or hot for 12 hours. BPA-free.", price: 34.99, category: "Sports", stock: 200, sku: "SKU-SSW004", status: "active", featured: false, images: [{ url: "https://picsum.photos/seed/bottle/600/600", publicId: "seed-bottle" }] },
  { name: "Yoga Mat Premium", description: "Extra thick non-slip yoga mat with alignment lines. Perfect for yoga, pilates, and floor exercises.", price: 49.99, category: "Sports", stock: 8, sku: "SKU-YMP005", status: "active", featured: false, images: [{ url: "https://picsum.photos/seed/yogamat/600/600", publicId: "seed-yogamat" }] },
  { name: "LED Desk Lamp", description: "Adjustable LED desk lamp with 5 brightness levels and 3 color modes. USB charging port included.", price: 44.99, category: "Home & Garden", stock: 67, sku: "SKU-LDL006", status: "active", featured: false, images: [{ url: "https://picsum.photos/seed/desklamp/600/600", publicId: "seed-desklamp" }] },
  { name: "Mechanical Keyboard", description: "RGB mechanical keyboard with hot-swappable switches. Premium typing experience for gamers and writers.", price: 129.99, category: "Electronics", stock: 32, sku: "SKU-MKB007", status: "active", featured: true, images: [{ url: "https://picsum.photos/seed/keyboard/600/600", publicId: "seed-keyboard" }] },
  { name: "Running Shoes Pro", description: "Lightweight running shoes with responsive cushioning and breathable mesh upper. Built for performance.", price: 119.99, category: "Sports", stock: 5, sku: "SKU-RSP008", status: "active", featured: false, images: [{ url: "https://picsum.photos/seed/shoes/600/600", publicId: "seed-shoes" }] },
  { name: "Ceramic Plant Pot Set", description: "Set of 3 minimalist ceramic plant pots with bamboo trays. Perfect for indoor plants and succulents.", price: 39.99, category: "Home & Garden", stock: 85, sku: "SKU-CPP009", status: "active", featured: false, images: [{ url: "https://picsum.photos/seed/plantpot/600/600", publicId: "seed-plantpot" }] },
  { name: "Wireless Charging Pad", description: "Fast wireless charging pad compatible with all Qi-enabled devices. Sleek minimalist design.", price: 24.99, category: "Electronics", stock: 0, sku: "SKU-WCP010", status: "active", featured: false, images: [{ url: "https://picsum.photos/seed/charger/600/600", publicId: "seed-charger" }] },
  { name: "Leather Messenger Bag", description: "Handcrafted genuine leather messenger bag with padded laptop compartment. Classic and professional.", price: 159.99, category: "Clothing", stock: 15, sku: "SKU-LMB011", status: "active", featured: true, images: [{ url: "https://picsum.photos/seed/bag/600/600", publicId: "seed-bag" }] },
  { name: "Aromatherapy Diffuser", description: "Ultrasonic essential oil diffuser with color-changing LED lights and auto shut-off feature.", price: 39.99, category: "Home & Garden", stock: 42, sku: "SKU-ARD012", status: "active", featured: false, images: [{ url: "https://picsum.photos/seed/diffuser/600/600", publicId: "seed-diffuser" }] },
  { name: "Fitness Tracker Watch", description: "Advanced fitness tracker with heart rate monitor, GPS, sleep tracking, and 7-day battery life.", price: 79.99, category: "Electronics", stock: 28, sku: "SKU-FTW013", status: "inactive", featured: false, images: [{ url: "https://picsum.photos/seed/watch/600/600", publicId: "seed-watch" }] },
  { name: "Bamboo Cutting Board", description: "Premium bamboo cutting board with juice grooves and handles. Eco-friendly and durable.", price: 29.99, category: "Home & Garden", stock: 95, sku: "SKU-BCB014", status: "active", featured: false, images: [{ url: "https://picsum.photos/seed/cuttingboard/600/600", publicId: "seed-cuttingboard" }] },
  { name: "Portable Bluetooth Speaker", description: "Waterproof portable speaker with 360-degree sound and 20-hour battery. Perfect for outdoor adventures.", price: 69.99, category: "Electronics", stock: 3, sku: "SKU-PBS015", status: "active", featured: false, images: [{ url: "https://picsum.photos/seed/speaker/600/600", publicId: "seed-speaker" }] },
];

async function seed() {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log("Connected to MongoDB");

    await User.deleteMany({});
    await Product.deleteMany({});

    const user = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: "password123",
      role: "admin",
    });
    console.log(`Created admin user: ${user.email}`);

    const createdProducts = await Product.insertMany(products);
    console.log(`Created ${createdProducts.length} products`);

    console.log("\nSeed complete!");
    console.log("Login credentials: admin@example.com / password123");

    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
}

seed();
