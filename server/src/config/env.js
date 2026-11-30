import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { expand } from 'dotenv-expand';

const serverRoot = path.resolve(import.meta.dirname, '../..');

function loadEnvFile(filename) {
  const filePath = path.join(serverRoot, filename);
  if (!fs.existsSync(filePath)) return;
  const result = dotenv.config({ path: filePath, override: false, quiet: true });
  expand(result);
}

// Load .env.local first (local dev overrides) then .env (base/production),
// while preserving any explicit shell or hosting platform environment variables.
if (process.env.NODE_ENV !== 'production') {
  loadEnvFile('.env.local');
}
loadEnvFile('.env');

export function normalizeOrigin(url = '') {
  return String(url).trim().replace(/\/+$/, '');
}

export function getAllowedOrigins() {
  const configured = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  const devOrigins =
    process.env.NODE_ENV !== 'production' ? ['http://localhost:5173', 'http://127.0.0.1:5173'] : [];

  return [...new Set([...configured, ...devOrigins])];
}
