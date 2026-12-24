export type Role = 'admin' | 'seller' | 'user';
export type SellerStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export const ROLE_LABELS: Record<Role, string> = { admin: 'Admin', seller: 'Seller', user: 'Buyer' };

export const isRole = (value: unknown): value is Role => value === 'admin' || value === 'seller' || value === 'user';

export const dashboardPath = (role: Role): string => `/dashboard/${role}`;
