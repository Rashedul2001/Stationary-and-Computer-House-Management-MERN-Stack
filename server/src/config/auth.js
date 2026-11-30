import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { admin } from 'better-auth/plugins/admin';
import mongoose from 'mongoose';
import { getMongoDb } from './db.js';
import { getAllowedOrigins } from './env.js';
import { sendPasswordResetEmail } from './email.js';

let authInstance = null;

export function getAuth() {
  if (authInstance) return authInstance;

  const client = mongoose.connection.getClient();
  const db = getMongoDb();
  const baseURL = (process.env.BETTER_AUTH_URL || 'http://localhost:5000').trim().replace(/\/+$/, '');
  const isCrossSiteHttps = process.env.NODE_ENV === 'production' || baseURL.startsWith('https://');

  authInstance = betterAuth({
    database: mongodbAdapter(db, { client, transaction: false }),
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL,
    trustedOrigins: getAllowedOrigins(),
    advanced: isCrossSiteHttps
      ? {
          defaultCookieAttributes: {
            sameSite: 'none',
            secure: true,
          },
        }
      : undefined,
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 6,
      async sendResetPassword({ user, url }) {
        await sendPasswordResetEmail({
          to: user.email,
          url,
          userName: user.name,
        });
      },
    },
    user: {
      additionalFields: {
        role: {
          type: 'string',
          defaultValue: 'assistant',
          input: false,
        },
        imagePublicId: {
          type: 'string',
          defaultValue: '',
          input: false,
        },
      },
    },
    plugins: [
      admin({
        defaultRole: 'assistant',
        adminRoles: ['admin'],
      }),
    ],
  });

  return authInstance;
}
