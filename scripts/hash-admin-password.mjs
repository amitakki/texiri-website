#!/usr/bin/env node
// Prints ADMIN_PASSWORD_HASH and a fresh ADMIN_SESSION_SECRET for the website admin (/admin/): photos and settings.
// Usage: node scripts/hash-admin-password.mjs "the password"
// Put both values in Vercel → Settings → Environment Variables (Production and Preview), then redeploy.
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];
if (!password || password.length < 8) {
  console.error("Give a password of at least 8 characters: node scripts/hash-admin-password.mjs \"the password\"");
  process.exit(1);
}
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64);
console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt.toString("base64")}:${hash.toString("base64")}`);
console.log(`ADMIN_SESSION_SECRET=${randomBytes(32).toString("base64url")}`);
