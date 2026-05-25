import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export function getStockStatus(stock) {
  if (stock === 0) return { label: "Out of Stock", color: "text-red-400", bgColor: "bg-red-500/10" };
  if (stock <= 10) return { label: "Low Stock", color: "text-yellow-400", bgColor: "bg-yellow-500/10" };
  return { label: "In Stock", color: "text-emerald-400", bgColor: "bg-emerald-500/10" };
}

export function generateSKU() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "SKU-";
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
