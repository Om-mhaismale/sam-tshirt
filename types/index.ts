export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url?: string;
  instagram_post_url: string;
  total_stock: number;
  sold_qty: number;
  available: number;
  status: "In Stock" | "Sold Out";
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id: string;
  quantity: number;
}

export interface OrderResult {
  success: boolean;
  failed: string[]; // product ids that failed
  message?: string;
}
