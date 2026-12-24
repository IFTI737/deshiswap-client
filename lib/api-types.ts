import type { Role, SellerStatus } from './roles';

export type ListingCondition = 'new' | 'like-new' | 'used' | 'refurbished';
export type ListingStatus = 'pending' | 'approved' | 'rejected' | 'sold';
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
export type OrderPaymentStatus = 'unpaid' | 'paid' | 'failed' | 'refunded';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

type Ref<T> = (T & { _id: string }) | null;

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
  listingCount: number;
}

export interface Listing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: Ref<{ name: string; slug: string }>;
  condition: ListingCondition;
  location: string;
  sellerId: string;
  isFeatured: boolean;
  views: number;
  createdAt: string;
}

export interface ManagedListing extends Omit<Listing, 'sellerId'> {
  status: ListingStatus;
  rejectionReason: string | null;
  sellerId: Ref<{ name: string; email: string; businessName: string | null }> | string;
}

export interface PublicReview {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewerId: Ref<{ name: string; image: string | null }>;
}

export interface ListingDetails {
  listing: Listing;
  seller:
    | (Ref<{ name: string; image: string | null; businessName: string | null; businessDescription: string | null; createdAt: string }> & {
        rating: number;
        reviewCount: number;
      })
    | null;
  sellerReviews: PublicReview[];
  related: Listing[];
}

export interface OrderSummary {
  _id: string;
  listing: { title: string; image: string; condition: ListingCondition };
  amount: number;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  createdAt: string;
}

export interface Order extends OrderSummary {
  listingId: string;
  buyerId: Ref<{ name: string; email: string; phone?: string | null }>;
  sellerId: Ref<{ name: string; businessName: string | null; email?: string; phone?: string | null; image?: string | null }>;
  shippingAddress: { name: string; phone: string; address: string; city: string; note?: string };
  timeline: { status: OrderStatus; at: string }[];
  refundRequest: { status: 'requested' | 'approved' | 'rejected'; reason: string; requestedAt: string } | null;
  isReviewed?: boolean;
}

export interface OrderDetails extends Order {
  payment: { transactionId: string; amount: number; method: string; status: PaymentStatus; paidAt: string } | null;
  review: { rating: number; comment: string; createdAt: string } | null;
  isReviewed: boolean;
}

export interface Payment {
  _id: string;
  orderId: Ref<{ listing: { title: string } }>;
  buyerId: Ref<{ name: string }>;
  sellerId: Ref<{ name: string; businessName: string | null }>;
  transactionId: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  needsRefund: boolean;
  createdAt: string;
}

export interface Review {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  orderId: string;
  listingId: Ref<{ title: string; images: string[] }>;
  sellerId: Ref<{ name: string; businessName: string | null }>;
  reviewerId: Ref<{ name: string; email: string; image: string | null }>;
}

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string | null;
  address: string | null;
  role: Role;
  sellerStatus: SellerStatus | null;
  businessName: string | null;
  businessDescription: string | null;
  isBanned?: boolean;
  createdAt: string;
}

export interface UserDetails {
  user: UserProfile;
  orders: OrderSummary[];
  listings: Pick<ManagedListing, '_id' | 'title' | 'price' | 'status' | 'createdAt'>[];
  sales: OrderSummary[];
}

export interface SellerApplication {
  _id: string;
  userId: Ref<{ name: string; email: string; phone: string | null; image: string | null; role: Role }>;
  businessName: string;
  businessDescription: string;
  hasDocument: boolean;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason: string | null;
  createdAt: string;
}

export interface Notification {
  _id: string;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: string;
}

export interface BuyerStats {
  totalOrders: number;
  totalSpent: number;
  wishlistCount: number;
  monthly: { month: string; spent: number }[];
  recentOrders: OrderSummary[];
  recentReviews: { _id: string; rating: number; comment: string; createdAt: string; listingId: Ref<{ title: string }> }[];
}

export interface SellerStats {
  listings: Record<ListingStatus, number>;
  totalOrders: number;
  totalRevenue: number;
  pendingShipments: number;
  monthly: { month: string; revenue: number; orders: number }[];
  recentOrders: OrderSummary[];
}

export interface AdminStats {
  users: number;
  buyers: number;
  sellers: { total: number } & Record<SellerStatus, number>;
  listings: Record<ListingStatus, number>;
  totalOrders: number;
  totalRevenue: number;
  applications: Record<'pending' | 'approved' | 'rejected', number>;
  monthly: { month: string; revenue: number; listings: number; orders: number; applications: number; approvals: number }[];
  popularCategories: { name: string; count: number }[];
  topSellers: { sellerId: string; name: string; listings: number; orders: number; revenue: number }[];
}
