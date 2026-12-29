export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  brand: string;
  productType: string;
  flavors: string[];
  price: number;
  compareAt?: number;
  rating: number;
  reviewCount: number;
  image: string;
  gallery: string[];
  badge?: "Sale" | "New";
  inStock: boolean;
  onSale: boolean;
  description: string;
  saleEndsAt?: string;
};

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  image: string;
  date: string;
  category: string;
  comments: number;
  shares: number;
};

export type Testimonial = {
  name: string;
  role: string;
  quote: string;
  rating: number;
  avatar: string;
};

export type CartItem = {
  productId: string;
  quantity: number;
  flavor: string;
};
