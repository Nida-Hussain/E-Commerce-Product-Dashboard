export interface User {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "user";
}

export interface ProductImage {
  url: string;
  publicId: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  images: ProductImage[];
  status: "active" | "inactive";
  featured: boolean;
  sku: string;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ProductsResponse {
  products: Product[];
  pagination: Pagination;
}

export interface ProductStats {
  totalProducts: number;
  outOfStock: number;
  lowStock: number;
  featured: number;
  totalValue: number;
  categoryStats: { _id: string; count: number }[];
  monthlyStats: { _id: { month: number; year: number }; count: number }[];
}
