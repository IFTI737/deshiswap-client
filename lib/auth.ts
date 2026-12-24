import 'server-only';

import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { nextCookies } from 'better-auth/next-js';
import { jwt } from 'better-auth/plugins';
import { ObjectId } from 'mongodb';
import { ensureMongoConnected, mongoClient, mongoDb } from './mongodb';
import { registrationError } from './validation';

const baseURL = (process.env.BETTER_AUTH_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

export const isGoogleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  appName: 'DeshiSwap',
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL,
  trustedOrigins: [baseURL],
  database: mongodbAdapter(mongoDb, { client: mongoClient, usePlural: true }),
  emailAndPassword: { enabled: true, minPasswordLength: 6, maxPasswordLength: 128, autoSignIn: true },
  socialProviders: isGoogleEnabled
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID as string,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
      }
    : {},
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  // Every dashboard page reads these two, so they must not hit the limit. Login and register stay limited.
  rateLimit: { customRules: { '/token': false, '/get-session': false } },
  // Profiles are changed only through our API, which validates every field.
  disabledPaths: ['/update-user', '/change-email', '/delete-user'],
  user: {
    additionalFields: {
      // input: false means a visitor can never send these, so nobody can sign up as an admin.
      role: { type: 'string', required: true, defaultValue: 'user', input: false },
      sellerStatus: { type: 'string', required: false, input: false },
      isBanned: { type: 'boolean', required: false, defaultValue: false, input: false },
      // The choice on the register page. It is turned into a role below.
      accountType: { type: 'string', required: false, input: true, returned: false },
      businessName: { type: 'string', required: false, input: true },
      businessDescription: { type: 'string', required: false, input: true },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (context) => {
      await ensureMongoConnected();
      if (context.path === '/sign-up/email') {
        const message = registrationError(context.body ?? {});
        if (message) throw new APIError('BAD_REQUEST', { message });
      }
    }),
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const isSeller = user.accountType === 'sell';
          return {
            data: { ...user, role: isSeller ? 'seller' : 'user', sellerStatus: isSeller ? 'pending' : null, isBanned: false },
          };
        },
        // A new seller goes straight into the admin's review queue.
        after: async (user) => {
          if (user.role !== 'seller') return;
          await mongoDb.collection('sellerApplications').insertOne({
            userId: new ObjectId(user.id),
            businessName: user.businessName,
            businessDescription: user.businessDescription,
            nidOrDocument: null,
            hasDocument: false,
            status: 'pending',
            rejectionReason: null,
            reviewedBy: null,
            reviewedAt: null,
            createdAt: new Date(),
          });
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = await mongoDb.collection('users').findOne({ _id: new ObjectId(session.userId) });
          if (user?.isBanned) {
            throw new APIError('FORBIDDEN', { message: 'Your account has been banned. Please contact support.' });
          }
        },
      },
    },
  },
  plugins: [
    // The Express API verifies these tokens with the public keys at /api/auth/jwks.
    jwt({
      jwt: { issuer: baseURL, audience: baseURL, expirationTime: '15m', definePayload: ({ user }) => ({ role: user.role }) },
    }),
    nextCookies(),
  ],
});
