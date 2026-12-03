// ===========================================================================
// Autentikasi admin.
// - Akun disimpan di data/users.json (password di-hash dengan scrypt + salt).
// - Sesi memakai cookie bertanda tangan HMAC (stateless, tahan restart).
// Tidak membutuhkan dependensi eksternal — semua pakai modul bawaan Node.
// ===========================================================================
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const SECRET_FILE = path.join(DATA_DIR, ".auth-secret");

export const SESSION_COOKIE = "hg_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 hari
export const SESSION_MAX_AGE = Math.floor(SESSION_TTL_MS / 1000);

type StoredUser = {
  username: string;
  salt: string;
  hash: string;
  createdAt: string;
};

export type PublicUser = { username: string; createdAt: string };

// --------------------------------------------------------------------------
// Penyimpanan akun
// --------------------------------------------------------------------------
async function readUsers(): Promise<StoredUser[]> {
  try {
    const raw = await fs.readFile(USERS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : [];
  } catch {
    return [];
  }
}

async function writeUsers(users: StoredUser[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
}

export async function hasUsers(): Promise<boolean> {
  return (await readUsers()).length > 0;
}

export async function listUsers(): Promise<PublicUser[]> {
  return (await readUsers()).map((u) => ({ username: u.username, createdAt: u.createdAt }));
}

function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

export async function createUser(usernameRaw: string, password: string): Promise<void> {
  const username = normalizeUsername(usernameRaw);
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    throw new Error("Username harus 3–32 karakter (huruf kecil, angka, titik, strip, underscore).");
  }
  if (password.length < 6) {
    throw new Error("Kata sandi minimal 6 karakter.");
  }
  const users = await readUsers();
  if (users.some((u) => u.username === username)) {
    throw new Error("Username sudah digunakan.");
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = hashPassword(password, salt);
  users.push({ username, salt, hash, createdAt: new Date().toISOString() });
  await writeUsers(users);
}

export async function verifyUser(usernameRaw: string, password: string): Promise<boolean> {
  const username = normalizeUsername(usernameRaw);
  const users = await readUsers();
  const user = users.find((u) => u.username === username);
  if (!user) return false;
  const candidate = Buffer.from(hashPassword(password, user.salt), "hex");
  const expected = Buffer.from(user.hash, "hex");
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

// --------------------------------------------------------------------------
// Sesi (cookie bertanda tangan)
// --------------------------------------------------------------------------
async function getSecret(): Promise<string> {
  const fromEnv = process.env.AUTH_SECRET;
  if (fromEnv && fromEnv.length >= 16) return fromEnv;
  try {
    const stored = (await fs.readFile(SECRET_FILE, "utf-8")).trim();
    if (stored) return stored;
  } catch {
    // belum ada — buat baru di bawah
  }
  const generated = crypto.randomBytes(32).toString("hex");
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(SECRET_FILE, generated, "utf-8");
  return generated;
}

function sign(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

export async function createSessionToken(usernameRaw: string): Promise<string> {
  const username = normalizeUsername(usernameRaw);
  const payload = Buffer.from(
    JSON.stringify({ u: username, exp: Date.now() + SESSION_TTL_MS }),
  ).toString("base64url");
  const secret = await getSecret();
  return `${payload}.${sign(payload, secret)}`;
}

export async function verifySessionToken(token: string | null | undefined): Promise<string | null> {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const secret = await getSecret();
  const expected = sign(payload, secret);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
      u?: string;
      exp?: number;
    };
    if (!data.u || typeof data.exp !== "number" || data.exp < Date.now()) return null;
    return data.u;
  } catch {
    return null;
  }
}
