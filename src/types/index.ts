export type Role = "buyer" | "seller" | "admin";

export type Product = {
  _id: string;
  name: string;
  shortDescription?: string;
  description?: string;
  category: string;
  thumbnail: string;
  previewImages?: string[];
  price: number;
  discountPrice?: number;
  sellerName?: string;
  seller?: { _id: string; name: string; image?: string; storeName?: string; portfolio?: string; description?: string };
  sellerId?: string;
  averageRating?: number;
  reviewCount?: number;
  rating?: number;
  licenseType?: "Personal Use" | "Commercial Use";
  fileType?: string;
  fileSize?: string;
  tags?: string[];
  livePreviewUrl?: string;
  totalSales?: number;
  createdAt?: string;
  updatedAt?: string;
  status?: "pending" | "approved" | "rejected" | "archived";
  rejectionReason?: string;
  isPurchasable?: boolean;
};

export type CartItem = {
  productId: string;
  product: Product;
};

export type MarketplaceOrder = {
  _id: string;
  buyerEmail?: string;
  total: number;
  subtotal?: number;
  discount?: number;
  couponCode?: string;
  status: "pending" | "paid" | "cancelled";
  paymentStatus: string;
  paymentGateway?: string;
  transactionId?: string;
  paymentValidatedAt?: string;
  createdAt: string;
  items: Array<{
    productId: string;
    name: string;
    thumbnail: string;
    price: number;
    fileName?: string;
  }>;
};

export type MarketplaceReview = {
  _id: string;
  productId: string;
  productName: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  status: string;
  moderationReason?: string;
  createdAt: string;
};

export type PaginatedProducts = {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
};
