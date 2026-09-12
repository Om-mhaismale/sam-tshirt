export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url?: string;
  /** All images for carousel posts; single-image posts have 1 entry; undefined if no Instagram image */
  image_urls?: string[];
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
