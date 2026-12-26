// Integration tests: the real Express app against a disposable in-memory MongoDB.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";

import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

const SEGMENT = "test-admin-area";
const ADMIN_EMAIL = "admin@example.test";
const ADMIN_PASSWORD = "correct-horse-battery";
const CSRF = { "x-requested-with": "sellestial-web" };

Object.assign(process.env, {
  NODE_ENV: "test",
  ACCESS_TOKEN_SECRET: "test-access-secret-that-is-long-enough-000",
  REFRESH_TOKEN_SECRET: "test-refresh-secret-that-is-long-enough-000",
  ADMIN_ROUTE_SEGMENT: SEGMENT,
  ADMIN_IP_ALLOWLIST: "",
  CORS_ORIGIN: "",
  VERCEL_TEAM_SLUG: "my-team",
});

let mongo;
let server;
let base;
let User;
let Visitor;
let Contact;
let PromoCode;
let ipCounter = 0;

// A fresh client address per caller keeps rate limits from leaking between tests.
const freshIp = () => {
  ipCounter += 1;
  return `203.0.113.${ipCounter}`;
};

const call = async (path, { method = "GET", body, headers = {}, ip = freshIp(), jar } = {}) => {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: {
      "x-forwarded-for": ip,
      ...(body !== undefined ? { "content-type": "application/json" } : {}),
      ...(jar ? { cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; ") } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });

  for (const line of response.headers.getSetCookie()) {
    const [pair] = line.split(";");
    const index = pair.indexOf("=");
    if (jar) {
      jar[pair.slice(0, index)] = pair.slice(index + 1);
    }
  }

  const text = await response.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    // Some responses (204) have no body.
  }
  return { status: response.status, data, headers: response.headers };
};

const signIn = async () => {
  const jar = {};
  const result = await call("/api/auth/login", {
    method: "POST",
    headers: CSRF,
    jar,
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  assert.equal(result.status, 200, JSON.stringify(result.data));
  return jar;
};

const admin = (path, options = {}) =>
  call(`/api/${SEGMENT}${path}`, { ...options, headers: { ...CSRF, ...options.headers } });

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  User = (await import("../src/models/User.js")).default;
  Visitor = (await import("../src/models/Visitor.js")).default;
  Contact = (await import("../src/models/Contact.js")).default;
  PromoCode = (await import("../src/models/PromoCode.js")).default;
  await Promise.all([User.init(), PromoCode.init()]);
  await User.create({ email: ADMIN_EMAIL, passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12) });

  const { createServer } = await import("../src/app.js");
  server = createServer().listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

const enquiry = { name: "Asha Rao", email: "asha@example.test", message: "We need a new website." };

test("contact form: blank optional fields are accepted", async () => {
  const result = await call("/api/contacts", {
    method: "POST",
    body: { ...enquiry, phone: "", plan: "", price: "", source: "https://www.sellestial.dev/", website: "" },
  });
  assert.equal(result.status, 201, JSON.stringify(result.data));
  const saved = await Contact.findOne({ email: enquiry.email }).lean();
  assert.equal(saved.phone, undefined);
});

test("contact form: an over-long source URL is shortened, not rejected", async () => {
  const result = await call("/api/contacts", {
    method: "POST",
    body: { ...enquiry, email: "long@example.test", source: `https://www.sellestial.dev/?fbclid=${"x".repeat(400)}` },
  });
  assert.equal(result.status, 201);
  const saved = await Contact.findOne({ email: "long@example.test" }).lean();
  assert.equal(saved.source.length, 200);
});

test("contact form: honeypot submissions look successful but are not stored", async () => {
  const result = await call("/api/contacts", {
    method: "POST",
    body: { ...enquiry, email: "bot@example.test", website: "http://spam.test" },
  });
  assert.equal(result.status, 201);
  assert.equal(await Contact.countDocuments({ email: "bot@example.test" }), 0);
});

test("contact form: invalid input and unknown fields are rejected", async () => {
  const bad = await call("/api/contacts", { method: "POST", body: { ...enquiry, email: "nope" } });
  assert.equal(bad.status, 400);
  const extra = await call("/api/contacts", { method: "POST", body: { ...enquiry, status: "closed" } });
  assert.equal(extra.status, 400);
});

test("contact form is rate limited per client", async () => {
  const ip = freshIp();
  const statuses = [];
  for (let i = 0; i < 6; i += 1) {
    statuses.push((await call("/api/contacts", { method: "POST", ip, body: enquiry })).status);
  }
  assert.deepEqual(statuses, [201, 201, 201, 201, 201, 429]);
});

test("malformed and oversized bodies get clean errors", async () => {
  const broken = await call("/api/contacts", { method: "POST", body: "{not json" });
  assert.equal(broken.status, 400);
  assert.equal(broken.data.error, "Invalid JSON body.");
  const huge = await call("/api/contacts", { method: "POST", body: { ...enquiry, message: "x".repeat(40_000) } });
  assert.equal(huge.status, 413);
});

test("CORS allows known origins and rejects look-alike Vercel projects", async () => {
  const from = (origin) => call("/api/pricing", { headers: { origin } });
  assert.equal((await from("https://www.sellestial.dev")).status, 200);
  assert.equal((await from("https://sellestial-devs-abc123-my-team.vercel.app")).status, 200);
  for (const origin of [
    "https://sellestial-devs-evil.vercel.app",
    "https://sellestial-devs.attacker.vercel.app",
    "https://evil.example",
  ]) {
    const result = await from(origin);
    assert.equal(result.status, 403, origin);
    assert.equal(result.headers.get("access-control-allow-origin"), null);
  }
});

test("login requires the CSRF header", async () => {
  const result = await call("/api/auth/login", {
    method: "POST",
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  assert.equal(result.status, 403);
});

test("login gives the same answer for unknown accounts and wrong passwords", async () => {
  const attempt = (email) =>
    call("/api/auth/login", { method: "POST", headers: CSRF, body: { email, password: "wrong-password" } });
  const unknown = await attempt("ghost@example.test");
  const wrong = await attempt(ADMIN_EMAIL);
  assert.equal(unknown.status, 401);
  assert.deepEqual(unknown.data, wrong.data);
});

test("repeated failures lock the account even from different addresses", async () => {
  await User.create({ email: "lock@example.test", passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12) });
  const attempt = (password) =>
    call("/api/auth/login", { method: "POST", headers: CSRF, body: { email: "lock@example.test", password } });
  for (let i = 0; i < 10; i += 1) {
    assert.equal((await attempt("wrong-password")).status, 401);
  }
  assert.equal((await attempt(ADMIN_PASSWORD)).status, 401, "correct password must be refused while locked");
  await User.updateOne({ email: "lock@example.test" }, { lockedUntil: new Date(Date.now() - 1000) });
  assert.equal((await attempt(ADMIN_PASSWORD)).status, 200);
});

test("expired access cookie: /me asks for a refresh, and refresh rotates the token", async () => {
  const jar = await signIn();
  const original = jar.refresh_token;
  delete jar.access_token;

  assert.equal((await call("/api/auth/me", { jar })).status, 401);
  const refreshed = await call("/api/auth/refresh", { method: "POST", headers: CSRF, jar });
  assert.equal(refreshed.status, 200);
  assert.notEqual(jar.refresh_token, original);
  assert.equal((await call("/api/auth/me", { jar })).data.user.email, ADMIN_EMAIL);

  const replay = await call("/api/auth/refresh", {
    method: "POST",
    headers: CSRF,
    jar: { refresh_token: original },
  });
  assert.equal(replay.status, 401, "a rotated refresh token must not work again");
});

test("logout revokes the refresh token and clears cookies", async () => {
  const jar = await signIn();
  const token = jar.refresh_token;
  const result = await call("/api/auth/logout", { method: "POST", headers: CSRF, jar });
  assert.equal(result.status, 200);
  assert.ok(result.headers.getSetCookie().every((line) => line.includes("1970")));
  const reuse = await call("/api/auth/refresh", { method: "POST", headers: CSRF, jar: { refresh_token: token } });
  assert.equal(reuse.status, 401);
});

test("anonymous visitors to /me get a null user", async () => {
  const result = await call("/api/auth/me");
  assert.equal(result.status, 200);
  assert.equal(result.data.user, null);
});

test("admin API: needs a session and the CSRF header, and is never cached", async () => {
  assert.equal((await admin("/contacts")).status, 401);
  const jar = await signIn();
  const ok = await admin("/contacts", { jar });
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get("cache-control"), "no-store");

  const forged = await call(`/api/${SEGMENT}/promocodes`, { method: "POST", jar, body: {} });
  assert.equal(forged.status, 403);
});

test("admin contacts: query operators are ignored and ids are validated", async () => {
  const jar = await signIn();
  const injected = await admin("/contacts?status[$ne]=new", { jar });
  assert.equal(injected.status, 200);
  const badId = await admin("/contacts/not-an-id", { method: "PATCH", jar, body: { status: "closed" } });
  assert.equal(badId.status, 400);
  assert.equal(badId.data.error, "Invalid identifier.");

  const contact = await Contact.findOne().lean();
  const updated = await admin(`/contacts/${contact._id}`, { method: "PATCH", jar, body: { status: "closed" } });
  assert.equal(updated.data.contact.status, "closed");
});

test("admin pricing: create, update, list publicly, delete", async () => {
  const jar = await signIn();
  const plan = { title: "Growth", summary: "For growing businesses", price: "20999", currency: "inr", features: ["CMS"] };
  const created = await admin("/pricing", { method: "POST", jar, body: plan });
  assert.equal(created.status, 201, JSON.stringify(created.data));
  assert.equal(created.data.plan.currency, "INR");
  assert.equal(created.data.plan.price, 20999);

  const id = created.data.plan.id;
  const custom = await admin(`/pricing/${id}`, { method: "PUT", jar, body: { ...plan, price: null } });
  assert.equal(custom.status, 200, JSON.stringify(custom.data));
  assert.equal(custom.data.plan.price, null);
  assert.equal((await call("/api/pricing")).data.plans.length, 1);

  const badCurrency = await admin("/pricing", { method: "POST", jar, body: { ...plan, currency: "1$%" } });
  assert.equal(badCurrency.status, 400);
  assert.equal((await admin(`/pricing/${id}`, { method: "DELETE", jar })).status, 200);
});

test("admin promo codes: blank notes save, duplicates conflict, redemption limit holds", async () => {
  const jar = await signIn();
  const promo = {
    code: "save10",
    type: "percent",
    amount: 10,
    currency: "INR",
    minSpend: null,
    maxRedemptions: 3,
    expiresAt: null,
    active: true,
    notes: "",
  };
  const created = await admin("/promocodes", { method: "POST", jar, body: promo });
  assert.equal(created.status, 201, JSON.stringify(created.data));
  assert.equal((await admin("/promocodes", { method: "POST", jar, body: promo })).status, 409);

  const anonymous = await call("/api/promocodes/redeem", { method: "POST", headers: CSRF, body: { code: "SAVE10" } });
  assert.equal(anonymous.status, 401, "the public must not be able to use up redemptions");

  const results = await Promise.all(
    Array.from({ length: 8 }, () =>
      call("/api/promocodes/redeem", { method: "POST", headers: CSRF, jar, body: { code: "SAVE10" } })
    )
  );
  assert.equal(results.filter((r) => r.status === 200).length, 3);
  assert.equal((await PromoCode.findOne({ code: "SAVE10" })).timesRedeemed, 3);
});

test("a date-only promo expiry lasts to the end of that day", async () => {
  const jar = await signIn();
  const created = await admin("/promocodes", {
    method: "POST",
    jar,
    body: { code: "ENDOFDAY", type: "fixed", amount: 500, expiresAt: "2030-01-15" },
  });
  assert.equal(created.data.promo.expiresAt, "2030-01-15T23:59:59.999Z");
});

test("visitor tracking stores a hash, and the raw address only for the admin area", async () => {
  const send = (path, headers) =>
    call("/api/visitors/track", {
      method: "POST",
      headers,
      ip: "198.51.100.7",
      body: JSON.stringify({ sessionId: "session-123", path }),
    });
  assert.equal((await send("/", { "content-type": "text/plain" })).status, 201);
  assert.equal((await send(`/${SEGMENT}`)).status, 201);
  assert.equal((await send("/")).data.deduped, true);

  const home = await Visitor.findOne({ path: "/" }).lean();
  const adminVisit = await Visitor.findOne({ path: `/${SEGMENT}` }).lean();
  assert.equal(home.ipRaw, undefined);
  assert.match(home.ipHash, /^[a-f0-9]{64}$/);
  assert.equal(adminVisit.ipRaw, "198.51.100.7");

  const jar = await signIn();
  const stats = await admin("/visitors/stats", { jar });
  assert.equal(stats.data.total, 2);
});

test("unexpected failures do not leak internal details", async (t) => {
  t.mock.method(console, "error", () => {});
  t.mock.method(Contact, "create", async () => {
    throw new Error("connection to cluster0.internal failed");
  });
  const result = await call("/api/contacts", { method: "POST", body: enquiry });
  assert.equal(result.status, 500);
  assert.doesNotMatch(result.data.error, /cluster0/);
});
