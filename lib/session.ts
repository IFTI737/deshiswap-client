import 'server-only';

import { cache } from 'react';
import { ObjectId } from 'mongodb';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { auth } from './auth';
import { mongoDb } from './mongodb';
import { dashboardPath, isRole, type Role, type SellerStatus } from './roles';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  sellerStatus: SellerStatus | null;
}

/**
 * Better Auth confirms the session. The role and ban status are then read from the user
 * document, so a change made by an admin works immediately.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;

  const user = await mongoDb.collection('users').findOne({ _id: new ObjectId(session.user.id) });
  if (!user || user.isBanned || !isRole(user.role)) return null;

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    role: user.role,
    sellerStatus: user.sellerStatus ?? null,
  };
});

/** Guard for private pages. The Express API checks the same rules again on every request. */
export const requireUser = async (...roles: Role[]): Promise<SessionUser> => {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (roles.length > 0 && !roles.includes(user.role)) redirect('/unauthorized');
  return user;
};

/** Selling pages. Pending, rejected and suspended sellers see a status page instead. */
export const requireApprovedSeller = async (): Promise<SessionUser> => {
  const user = await requireUser('seller');
  if (user.sellerStatus !== 'approved') redirect('/dashboard/seller/status');
  return user;
};

export const redirectToDashboard = async (): Promise<never> => redirect(dashboardPath((await requireUser()).role));
