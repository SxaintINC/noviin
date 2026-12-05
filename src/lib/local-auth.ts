// ── LOCAL ACCOUNTS (fallback when Supabase isn't configured) ─────────────────
// When a build has no VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY, there is no
// auth server to talk to. Instead of pretending every password works, we keep a
// small account table in this browser: signup writes an account, sign-in checks
// the password, and mistakes fail with the same messages the live flow uses.
//
// This is a local development / preview fallback, not a security boundary.

export type LocalAccount = {
  email: string;
  name: string;
  school: string;
  role: string;
  gender: string;
  phone: string;
  country: string;
  salt: string;
  hash: string;
  createdAt: number;
};

export type LocalAuthCode =
  | "invalid_credentials"
  | "user_already_exists"
  | "user_not_found"
  | "weak_password";

export class LocalAuthError extends Error {
  code: LocalAuthCode;
  constructor(code: LocalAuthCode, message?: string) {
    super(message ?? code);
    this.name = "LocalAuthError";
    this.code = code;
  }
}

const KEY = "noviin:accounts:v1";

type Store = Record<string, LocalAccount>;

const normalize = (email: string) => email.trim().toLowerCase();

// Some embeds (a sandboxed preview iframe, private-mode Safari) throw on any
// localStorage access. Keep a copy in memory so an account created in this tab
// can still sign in for as long as the app stays loaded, and let the UI warn
// that it won't survive a reload.
let memory: Store | null = null;

export function localAccountsPersist(): boolean {
  try {
    const probe = "__noviin_storage_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

function read(): Store {
  let stored: Store = {};
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Store) : {};
    if (parsed && typeof parsed === "object") stored = parsed;
  } catch {
    stored = {};
  }
  return { ...stored, ...(memory ?? {}) };
}

function write(store: Store) {
  memory = store;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    /* storage blocked — the in-memory copy above still serves this tab */
  }
}

const newSalt = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;

// SHA-256 where the browser exposes it (https + localhost); a deterministic
// fallback otherwise so the fallback still works on plain http origins.
async function digest(password: string, salt: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let h = 2166136261;
  for (const byte of bytes) {
    h ^= byte;
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export type LocalSignUpInput = {
  email: string;
  password: string;
  name: string;
  school: string;
  role: string;
  gender: string;
  phone: string;
  country: string;
};

export async function localSignUp(input: LocalSignUpInput): Promise<LocalAccount> {
  const email = normalize(input.email);
  if (!email) throw new LocalAuthError("user_not_found", "Enter a valid email address.");
  if (input.password.length < 8) {
    throw new LocalAuthError("weak_password", "Use at least 8 characters.");
  }
  const store = read();
  if (store[email]) {
    throw new LocalAuthError(
      "user_already_exists",
      "An account with this email already exists. Try logging in instead.",
    );
  }
  const salt = newSalt();
  const account: LocalAccount = {
    email,
    name: input.name.trim(),
    school: input.school.trim(),
    role: input.role,
    gender: input.gender,
    phone: input.phone,
    country: input.country,
    salt,
    hash: await digest(input.password, salt),
    createdAt: Date.now(),
  };
  store[email] = account;
  write(store);
  return account;
}

export async function localSignIn(email: string, password: string): Promise<LocalAccount> {
  const key = normalize(email);
  const account = read()[key];
  if (!account) {
    throw new LocalAuthError(
      "user_not_found",
      "No account exists for this email yet — create one to get started.",
    );
  }
  const hash = await digest(password, account.salt);
  if (hash !== account.hash) {
    throw new LocalAuthError("invalid_credentials", "Incorrect email or password.");
  }
  return account;
}
