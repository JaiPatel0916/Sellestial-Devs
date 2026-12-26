import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

import ThemeToggle from "@/components/layout/ThemeToggle";
import { apiRequest } from "@/utils/api";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "pricing", label: "Pricing" },
  { id: "promos", label: "Promo Codes" },
  { id: "visitors", label: "Visitors" },
  { id: "contacts", label: "Contacts" },
];

const EMPTY_PRICING = {
  title: "",
  summary: "",
  price: "",
  currency: "INR",
  billingInterval: "one-time",
  features: "",
  highlight: false,
  active: true,
  sortOrder: 0,
};

const EMPTY_PROMO = {
  code: "",
  type: "percent",
  amount: "",
  currency: "INR",
  minSpend: "",
  maxRedemptions: "",
  expiresAt: "",
  active: true,
  notes: "",
};

const formatDateTime = (value) => {
  if (!value) {
    return "-";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  return date.toLocaleString();
};

const formatCurrency = (amount, currency = "INR") => {
  if (amount === null || amount === undefined || amount === "") {
    return "Custom";
  }
  const numeric = typeof amount === "string" ? Number(amount) : amount;
  if (Number.isNaN(numeric)) {
    return "Custom";
  }
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(numeric);
  } catch {
    return `${currency} ${numeric}`;
  }
};

const isPromoExpired = (promo) => {
  if (!promo?.expiresAt) {
    return false;
  }
  return new Date(promo.expiresAt).getTime() < Date.now();
};

const promoStatusLabel = (promo) => {
  if (!promo.active) {
    return "Inactive";
  }
  if (isPromoExpired(promo)) {
    return "Expired";
  }
  return "Active";
};

export default function AdminPanel({ segment }) {
  const adminApiPath = useCallback((path) => `/${segment}${path}`, [segment]);

  const [activeTab, setActiveTab] = useState("overview");
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loginError, setLoginError] = useState(null);

  const [pricing, setPricing] = useState([]);
  const [promos, setPromos] = useState([]);
  const [visitors, setVisitors] = useState([]);
  const [visitorStats, setVisitorStats] = useState(null);
  const [visitorCursor, setVisitorCursor] = useState(null);
  const [hasMoreVisitors, setHasMoreVisitors] = useState(false);
  const [contacts, setContacts] = useState([]);

  const [pricingForm, setPricingForm] = useState(EMPTY_PRICING);
  const [promoForm, setPromoForm] = useState(EMPTY_PROMO);
  const [editingPricingId, setEditingPricingId] = useState(null);
  const [editingPromoId, setEditingPromoId] = useState(null);

  const [busy, setBusy] = useState({});
  const [notice, setNotice] = useState(null);

  const isAuthed = Boolean(user);
  const overviewBusy = Boolean(busy.pricing || busy.promos || busy.visitors || busy.contacts);
  const lastVisitorFetchRef = useRef(0);
  const visitorCountRef = useRef(0);
  const loadMoreRef = useRef(null);
  const loadMoreTimeoutRef = useRef(null);

  const setSectionBusy = useCallback((section, value) => setBusy((prev) => ({ ...prev, [section]: value })), []);

  useEffect(() => {
    visitorCountRef.current = visitors.length;
  }, [visitors]);

  useEffect(() => {
    const init = async () => {
      try {
        const data = await apiRequest("/auth/me", { auth: true });
        setUser(data.user);
      } catch {
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    init();
  }, []);

  const handleLogin = async (event) => {
    event.preventDefault();
    
    setLoginError(null);
    setNotice(null);

    setSectionBusy("auth", true);
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: {
          email: loginForm.email.trim(),
          password: loginForm.password,
        },
      });
      setUser(data.user);
      setLoginForm((prev) => ({ ...prev, password: "" }));
      setNotice({ type: "success", message: "Signed in successfully." });
    } catch (error) {
      setLoginError(error.message || "Login failed.");
    } finally {
      setSectionBusy("auth", false);
    }
  };

  const handleLogout = async () => {
    setSectionBusy("auth", true);
    try {
      await apiRequest("/auth/logout", { method: "POST", auth: true });
    } catch {
      // ignore logout errors
    } finally {
      setUser(null);
      setPricing([]);
      setPromos([]);
      setVisitors([]);
      setVisitorStats(null);
      setVisitorCursor(null);
      setHasMoreVisitors(false);
      setContacts([]);
      setActiveTab("overview");
      setSectionBusy("auth", false);
    }
  };

  const fetchPricing = useCallback(async () => {
    if (!isAuthed) {
      return;
    }
    setSectionBusy("pricing", true);
    try {
      const data = await apiRequest(adminApiPath("/pricing"), { auth: true });
      setPricing(data?.plans || []);
    } catch (error) {
      setNotice({ type: "error", message: error.message || "Failed to load pricing." });
    } finally {
      setSectionBusy("pricing", false);
    }
  }, [adminApiPath, isAuthed, setSectionBusy]);

  const fetchPromos = useCallback(async () => {
    if (!isAuthed) {
      return;
    }
    setSectionBusy("promos", true);
    try {
      const data = await apiRequest(adminApiPath("/promocodes"), { auth: true });
      setPromos(data?.promos || []);
    } catch (error) {
      setNotice({ type: "error", message: error.message || "Failed to load promo codes." });
    } finally {
      setSectionBusy("promos", false);
    }
  }, [adminApiPath, isAuthed, setSectionBusy]);

  const fetchVisitors = useCallback(async ({ force = false } = {}) => {
    if (!isAuthed) {
      return;
    }

    const now = Date.now();
    if (!force && visitorCountRef.current > 0 && now - lastVisitorFetchRef.current < 20000) {
      return;
    }

    lastVisitorFetchRef.current = now;
    setSectionBusy("visitors", true);
    try {
      const [stats, list] = await Promise.all([
        apiRequest(adminApiPath("/visitors/stats"), { auth: true }),
        apiRequest(adminApiPath("/visitors?limit=20"), { auth: true }),
      ]);
      setVisitorStats(stats || null);
      setVisitors(list?.visitors || []);
      setVisitorCursor(list?.nextCursor || null);
      setHasMoreVisitors(Boolean(list?.hasMore));
    } catch (error) {
      setNotice({ type: "error", message: error.message || "Failed to load visitors." });
    } finally {
      setSectionBusy("visitors", false);
    }
  }, [adminApiPath, isAuthed, setSectionBusy]);

  const loadMoreVisitors = useCallback(async () => {
    if (!isAuthed || !hasMoreVisitors || busy.visitorsMore || !visitorCursor) {
      return;
    }

    setSectionBusy("visitorsMore", true);
    try {
      const list = await apiRequest(adminApiPath(`/visitors?limit=20&cursor=${visitorCursor}`), { auth: true });
      const nextItems = list?.visitors || [];
      setVisitors((prev) => {
        const existing = new Set(prev.map((item) => item.id || item._id));
        const merged = [...prev];
        nextItems.forEach((item) => {
          const key = item.id || item._id;
          if (!existing.has(key)) {
            merged.push(item);
            existing.add(key);
          }
        });
        return merged;
      });
      setVisitorCursor(list?.nextCursor || null);
      setHasMoreVisitors(Boolean(list?.hasMore));
    } catch (error) {
      setNotice({ type: "error", message: error.message || "Failed to load more visitors." });
    } finally {
      setSectionBusy("visitorsMore", false);
    }
  }, [adminApiPath, isAuthed, hasMoreVisitors, busy.visitorsMore, visitorCursor, setSectionBusy]);

  const scheduleLoadMore = useCallback(() => {
    clearTimeout(loadMoreTimeoutRef.current);
    loadMoreTimeoutRef.current = setTimeout(loadMoreVisitors, 200);
  }, [loadMoreVisitors]);

  const fetchContacts = useCallback(async () => {
    if (!isAuthed) {
      return;
    }
    setSectionBusy("contacts", true);
    try {
      const data = await apiRequest(adminApiPath("/contacts?limit=40"), { auth: true });
      setContacts(data?.contacts || []);
    } catch (error) {
      setNotice({ type: "error", message: error.message || "Failed to load contacts." });
    } finally {
      setSectionBusy("contacts", false);
    }
  }, [adminApiPath, isAuthed, setSectionBusy]);

  useEffect(() => {
    if (!isAuthed) {
      return;
    }

    if (activeTab === "overview") {
      fetchPricing();
      fetchPromos();
      fetchVisitors();
      fetchContacts();
      return;
    }

    if (activeTab === "pricing") {
      fetchPricing();
      return;
    }

    if (activeTab === "promos") {
      fetchPromos();
      return;
    }

    if (activeTab === "visitors") {
      fetchVisitors();
      return;
    }

    if (activeTab === "contacts") {
      fetchContacts();
    }
  }, [activeTab, isAuthed, fetchPricing, fetchPromos, fetchVisitors, fetchContacts]);

  useEffect(() => {
    return () => {
      if (loadMoreTimeoutRef.current) {
        clearTimeout(loadMoreTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (activeTab !== "visitors") {
      return;
    }

    if (!hasMoreVisitors) {
      return;
    }

    const node = loadMoreRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          scheduleLoadMore();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [activeTab, hasMoreVisitors, scheduleLoadMore]);

  const overviewStats = useMemo(() => {
    const activePromos = promos.filter((promo) => promo.active && !isPromoExpired(promo));
    const openContacts = contacts.filter((contact) => contact.status !== "closed");

    return {
      plans: pricing.length,
      promos: activePromos.length,
      visitors: visitorStats?.total || 0,
      contacts: openContacts.length,
    };
  }, [pricing, promos, visitorStats, contacts]);

  const resetPricingForm = () => {
    setPricingForm(EMPTY_PRICING);
    setEditingPricingId(null);
  };

  const resetPromoForm = () => {
    setPromoForm(EMPTY_PROMO);
    setEditingPromoId(null);
  };

  const submitPricing = async (event) => {
    event.preventDefault();
    setNotice(null);

    const payload = {
      title: pricingForm.title.trim(),
      summary: pricingForm.summary.trim(),
      price: pricingForm.price === "" ? null : Number(pricingForm.price),
      currency: pricingForm.currency.trim().toUpperCase(),
      billingInterval: pricingForm.billingInterval,
      features: pricingForm.features
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      highlight: Boolean(pricingForm.highlight),
      active: Boolean(pricingForm.active),
      sortOrder: Number(pricingForm.sortOrder) || 0,
    };

    setSectionBusy("pricingAction", true);
    try {
      if (editingPricingId) {
        await apiRequest(adminApiPath(`/pricing/${editingPricingId}`), {
          method: "PUT",
          auth: true,
          body: payload,
        });
        setNotice({ type: "success", message: "Pricing plan updated." });
      } else {
        await apiRequest(adminApiPath("/pricing"), {
          method: "POST",
          auth: true,
          body: payload,
        });
        setNotice({ type: "success", message: "Pricing plan created." });
      }
      resetPricingForm();
      fetchPricing();
    } catch (error) {
      setNotice({ type: "error", message: error.message || "Failed to save pricing plan." });
    } finally {
      setSectionBusy("pricingAction", false);
    }
  };

  const editPricing = (plan) => {
    setPricingForm({
      title: plan.title || "",
      summary: plan.summary || "",
      price: plan.price === null || plan.price === undefined ? "" : String(plan.price),
      currency: plan.currency || "INR",
      billingInterval: plan.billingInterval || "one-time",
      features: (plan.features || []).join("\n"),
      highlight: Boolean(plan.highlight),
      active: Boolean(plan.active),
      sortOrder: plan.sortOrder ?? 0,
    });
    setEditingPricingId(plan.id || plan._id);
    setActiveTab("pricing");
  };

  const deletePricing = async (planId) => {
    if (!window.confirm("Remove this pricing plan? This cannot be undone.")) {
      return;
    }
    setSectionBusy("pricingDelete", true);
    try {
      await apiRequest(adminApiPath(`/pricing/${planId}`), { method: "DELETE", auth: true });
      setNotice({ type: "success", message: "Pricing plan removed." });
      fetchPricing();
    } catch (error) {
      setNotice({ type: "error", message: error.message || "Failed to delete pricing plan." });
    } finally {
      setSectionBusy("pricingDelete", false);
    }
  };

  const submitPromo = async (event) => {
    event.preventDefault();
    setNotice(null);

    const payload = {
      code: promoForm.code.trim().toUpperCase(),
      type: promoForm.type,
      amount: Number(promoForm.amount),
      currency: promoForm.currency.trim().toUpperCase(),
      minSpend: promoForm.minSpend === "" ? null : Number(promoForm.minSpend),
      maxRedemptions: promoForm.maxRedemptions === "" ? null : Number(promoForm.maxRedemptions),
      expiresAt: promoForm.expiresAt || null,
      active: Boolean(promoForm.active),
      notes: promoForm.notes.trim(),
    };

    setSectionBusy("promoAction", true);
    try {
      if (editingPromoId) {
        await apiRequest(adminApiPath(`/promocodes/${editingPromoId}`), {
          method: "PATCH",
          auth: true,
          body: payload,
        });
        setNotice({ type: "success", message: "Promo code updated." });
      } else {
        await apiRequest(adminApiPath("/promocodes"), {
          method: "POST",
          auth: true,
          body: payload,
        });
        setNotice({ type: "success", message: "Promo code created." });
      }
      resetPromoForm();
      fetchPromos();
    } catch (error) {
      setNotice({ type: "error", message: error.message || "Failed to save promo code." });
    } finally {
      setSectionBusy("promoAction", false);
    }
  };

  const editPromo = (promo) => {
    setPromoForm({
      code: promo.code || "",
      type: promo.type || "percent",
      amount: promo.amount ?? "",
      currency: promo.currency || "INR",
      minSpend: promo.minSpend ?? "",
      maxRedemptions: promo.maxRedemptions ?? "",
      expiresAt: promo.expiresAt ? String(promo.expiresAt).slice(0, 10) : "",
      active: Boolean(promo.active),
      notes: promo.notes || "",
    });
    setEditingPromoId(promo.id || promo._id);
    setActiveTab("promos");
  };

  const deletePromo = async (promoId) => {
    if (!window.confirm("Remove this promo code? This cannot be undone.")) {
      return;
    }
    setSectionBusy("promoDelete", true);
    try {
      await apiRequest(adminApiPath(`/promocodes/${promoId}`), { method: "DELETE", auth: true });
      setNotice({ type: "success", message: "Promo code removed." });
      fetchPromos();
    } catch (error) {
      setNotice({ type: "error", message: error.message || "Failed to delete promo code." });
    } finally {
      setSectionBusy("promoDelete", false);
    }
  };

  const generatePromoCode = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = window.crypto.getRandomValues(new Uint8Array(8));
    const code = Array.from(bytes, (byte) => chars[byte % chars.length]).join("");
    setPromoForm((prev) => ({ ...prev, code }));
  };

  const updateContactStatus = async (contactId, status) => {
    setSectionBusy("contactUpdate", true);
    try {
      await apiRequest(adminApiPath(`/contacts/${contactId}`), {
        method: "PATCH",
        auth: true,
        body: { status },
      });
      setContacts((prev) =>
        prev.map((item) => (item.id === contactId || item._id === contactId ? { ...item, status } : item))
      );
    } catch (error) {
      setNotice({ type: "error", message: error.message || "Failed to update contact." });
    } finally {
      setSectionBusy("contactUpdate", false);
    }
  };

  if (authLoading) {
    return (
      <main className="min-h-screen px-5 py-8 md:px-10">
        <div className="mx-auto max-w-4xl">
          <div className="card p-6 text-sm text-muted">Checking admin session...</div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 py-8 md:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">Sellestial Devs</p>
            <h1 className="mt-2 text-3xl font-semibold text-ink">Admin Panel</h1>
            <p className="mt-2 text-sm text-muted">
              Manage pricing, promo codes, visitors, and inbound contact requests in real time.
            </p>
          </div>

          <div className="order-first flex w-full items-center justify-between gap-3">
            <Link to="/" className="link text-sm">Back to website</Link>
            <ThemeToggle />
          </div>

          {isAuthed ? (
            <div className="card w-full max-w-sm p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">Signed in</p>
              <p className="mt-2 text-sm font-semibold text-ink">{user.email}</p>
              <button
                type="button"
                onClick={handleLogout}
                disabled={busy.auth}
                className="btn btn-secondary btn-sm mt-3"
              >
                {busy.auth ? "Signing out..." : "Sign out"}
              </button>
            </div>
          ) : (
            <div className="card w-full max-w-sm p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">Admin access</p>
              <p className="mt-2 text-sm text-ink">Sign in to manage the dashboard.</p>
            </div>
          )}
        </header>

        {notice ? (
          <div
            role={notice.type === "error" ? "alert" : "status"}
            className={`mt-6 rounded-xl border px-4 py-3 text-sm ${
              notice.type === "error"
                ? "border-danger/40 bg-danger/10 text-danger"
                : "border-success/40 bg-success/10 text-success"
            }`}
          >
            {notice.message}
          </div>
        ) : null}

        {!isAuthed ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-ink">Admin login</h2>
              <p className="mt-2 text-sm text-muted">Use your admin email and password.</p>
              <form className="mt-6 grid gap-4" onSubmit={handleLogin}>
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(event) => setLoginForm((prev) => ({ ...prev, email: event.target.value }))}
                  placeholder="admin@company.com"
                  aria-label="Email"
                  autoComplete="email"
                  required
                  className="field"
                />
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(event) => setLoginForm((prev) => ({ ...prev, password: event.target.value }))}
                  placeholder="Password"
                  aria-label="Password"
                  autoComplete="current-password"
                  required
                  className="field"
                />
                {loginError ? <p role="alert" className="text-sm text-danger">{loginError}</p> : null}
                <button
                  type="submit"
                  disabled={busy.auth}
                  className="btn btn-primary"
                >
                  {busy.auth ? "Signing in..." : "Sign in"}
                </button>
              </form>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-semibold text-ink">Security notes</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                <li>- Sessions use HTTP-only cookies and rotate on refresh.</li>
                <li>- Repeated failed sign-ins lock the account for 15 minutes.</li>
                <li>- Role-based access enforced server-side.</li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[220px_1fr]">
            <aside className="card p-3">
              <nav className="flex flex-col gap-2">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${
                      activeTab === tab.id
                        ? "bg-surface-2 text-ink"
                        : "text-muted hover:bg-surface-2 hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </aside>

            <div className="space-y-6">
              {activeTab === "overview" ? (
                <section className="card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-ink">Overview</h2>
                      <p className="mt-1 text-sm text-muted">Live snapshot of admin activity.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        fetchPricing();
                        fetchPromos();
                        fetchVisitors({ force: true });
                        fetchContacts();
                      }}
                      disabled={overviewBusy}
                      className="btn btn-secondary btn-sm"
                    >
                      {overviewBusy ? "Refreshing..." : "Refresh all"}
                    </button>
                  </div>

                  <div className="mt-6 grid gap-4 md:grid-cols-4">
                    <div className="rounded-lg border bg-surface-2 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-muted">Plans</p>
                      <p className="mt-2 text-2xl font-semibold text-ink">{overviewStats.plans}</p>
                    </div>
                    <div className="rounded-lg border bg-surface-2 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-muted">Active promos</p>
                      <p className="mt-2 text-2xl font-semibold text-ink">{overviewStats.promos}</p>
                    </div>
                    <div className="rounded-lg border bg-surface-2 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-muted">Visitors</p>
                      <p className="mt-2 text-2xl font-semibold text-ink">{overviewStats.visitors}</p>
                      <p className="mt-1 text-xs text-muted">Last 3 days: {visitorStats?.last3Days ?? 0}</p>
                    </div>
                    <div className="rounded-lg border bg-surface-2 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-muted">Open contacts</p>
                      <p className="mt-2 text-2xl font-semibold text-ink">{overviewStats.contacts}</p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-6 lg:grid-cols-2">
                    <div className="rounded-lg border bg-surface-2 p-4">
                      <h3 className="text-sm font-semibold text-ink">Top pages</h3>
                      <div className="mt-3 space-y-2 text-sm text-muted">
                        {visitorStats?.topPages?.length ? (
                          visitorStats.topPages.map((page) => (
                            <div key={page.path} className="flex items-center justify-between">
                              <span>{page.path}</span>
                              <span className="text-xs text-muted">{page.count} views</span>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-muted">No visitor data yet.</p>
                        )}
                      </div>
                    </div>

                    <div className="rounded-lg border bg-surface-2 p-4">
                      <h3 className="text-sm font-semibold text-ink">Latest contacts</h3>
                      <div className="mt-3 space-y-3">
                        {contacts.length ? (
                          contacts.slice(0, 4).map((contact) => (
                            <div key={contact.id || contact._id} className="rounded-lg border p-3">
                              <div className="flex items-center justify-between text-xs text-muted">
                                <span>{contact.name}</span>
                                <span>{formatDateTime(contact.createdAt)}</span>
                              </div>
                              <p className="mt-1 text-sm text-ink">{contact.message}</p>
                              <p className="mt-2 text-xs text-muted">Status: {contact.status}</p>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-muted">No contact requests yet.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              ) : null}
              {activeTab === "pricing" ? (
                <section className="card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-ink">Pricing plans</h2>
                      <p className="mt-1 text-sm text-muted">Create and update website pricing.</p>
                    </div>
                    <button
                      type="button"
                      onClick={fetchPricing}
                      disabled={busy.pricing}
                      className="btn btn-secondary btn-sm"
                    >
                      {busy.pricing ? "Refreshing..." : "Refresh"}
                    </button>
                  </div>

                  <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                    <form className="grid gap-4" onSubmit={submitPricing}>
                      <input
                        type="text"
                        value={pricingForm.title}
                        onChange={(event) => setPricingForm((prev) => ({ ...prev, title: event.target.value }))}
                        placeholder="Plan title"
                        aria-label="Plan title"
                        required
                        className="field"
                      />
                      <input
                        type="text"
                        value={pricingForm.summary}
                        onChange={(event) => setPricingForm((prev) => ({ ...prev, summary: event.target.value }))}
                        placeholder="Short summary"
                        aria-label="Short summary"
                        required
                        className="field"
                      />
                      <div className="grid gap-4 sm:grid-cols-2">
                        <input
                          type="number"
                          min="0"
                          value={pricingForm.price}
                          onChange={(event) => setPricingForm((prev) => ({ ...prev, price: event.target.value }))}
                          placeholder="Price"
                          aria-label="Price"
                          className="field"
                        />
                        <input
                          type="text"
                          value={pricingForm.currency}
                          aria-label="Currency"
                          onChange={(event) => setPricingForm((prev) => ({ ...prev, currency: event.target.value }))}
                          placeholder="Currency"
                          className="field"
                        />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <select
                          value={pricingForm.billingInterval}
                          aria-label="Billing interval"
                          onChange={(event) =>
                            setPricingForm((prev) => ({ ...prev, billingInterval: event.target.value }))
                          }
                          className="field"
                        >
                          <option value="one-time">One-time</option>
                          <option value="monthly">Monthly</option>
                          <option value="annual">Annual</option>
                        </select>
                        <input
                          type="number"
                          value={pricingForm.sortOrder}
                          onChange={(event) => setPricingForm((prev) => ({ ...prev, sortOrder: event.target.value }))}
                          placeholder="Sort order"
                          aria-label="Sort order"
                          className="field"
                        />
                      </div>
                      <textarea
                        rows={5}
                        value={pricingForm.features}
                        onChange={(event) => setPricingForm((prev) => ({ ...prev, features: event.target.value }))}
                        placeholder="Features (one per line)"
                        aria-label="Features, one per line"
                        className="field"
                      />
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={pricingForm.highlight}
                            onChange={(event) =>
                              setPricingForm((prev) => ({ ...prev, highlight: event.target.checked }))
                            }
                            className="h-4 w-4"
                          />
                          Highlight plan
                        </label>
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={pricingForm.active}
                            onChange={(event) => setPricingForm((prev) => ({ ...prev, active: event.target.checked }))}
                            className="h-4 w-4"
                          />
                          Active
                        </label>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="submit"
                          disabled={busy.pricingAction}
                          className="btn btn-primary"
                        >
                          {busy.pricingAction
                            ? "Saving..."
                            : editingPricingId
                              ? "Update plan"
                              : "Create plan"}
                        </button>
                        {editingPricingId ? (
                          <button
                            type="button"
                            onClick={resetPricingForm}
                            className="btn btn-secondary"
                          >
                            Cancel edit
                          </button>
                        ) : null}
                      </div>
                    </form>

                    <div className="space-y-3">
                      {pricing.length ? (
                        pricing.map((plan) => (
                          <div key={plan.id || plan._id} className="rounded-lg border bg-surface-2 p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-ink">{plan.title}</p>
                                <p className="mt-1 text-xs text-muted">{plan.summary}</p>
                              </div>
                              <span className="text-xs text-muted">{plan.active ? "Active" : "Inactive"}</span>
                            </div>
                            <p className="mt-3 text-sm text-ink">
                              {formatCurrency(plan.price, plan.currency)}
                              {plan.billingInterval !== "one-time" ? ` / ${plan.billingInterval}` : ""}
                            </p>
                            <ul className="mt-3 space-y-1 text-xs text-muted">
                              {(plan.features || []).slice(0, 4).map((feature) => (
                                <li key={feature}>- {feature}</li>
                              ))}
                            </ul>
                            <div className="mt-4 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => editPricing(plan)}
                                className="btn btn-secondary btn-sm"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => deletePricing(plan.id || plan._id)}
                                disabled={busy.pricingDelete}
                                className="btn btn-danger btn-sm"
                              >
                                {busy.pricingDelete ? "Removing..." : "Remove"}
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted">No pricing plans yet.</p>
                      )}
                    </div>
                  </div>
                </section>
              ) : null}
              {activeTab === "promos" ? (
                <section className="card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-ink">Promo codes</h2>
                      <p className="mt-1 text-sm text-muted">Generate discounts for proposals.</p>
                    </div>
                    <button
                      type="button"
                      onClick={fetchPromos}
                      disabled={busy.promos}
                      className="btn btn-secondary btn-sm"
                    >
                      {busy.promos ? "Refreshing..." : "Refresh"}
                    </button>
                  </div>

                  <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                    <form className="grid gap-4" onSubmit={submitPromo}>
                      <div className="grid gap-2">
                        <label className="text-xs uppercase tracking-[0.2em] text-muted">Code</label>
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="text"
                            value={promoForm.code}
                            onChange={(event) => setPromoForm((prev) => ({ ...prev, code: event.target.value }))}
                            placeholder="PROMO2026"
                            aria-label="Promo code"
                            required
                            className="field flex-1"
                          />
                          <button
                            type="button"
                            onClick={generatePromoCode}
                            className="btn btn-secondary btn-sm"
                          >
                            Generate
                          </button>
                        </div>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <select
                          value={promoForm.type}
                          aria-label="Discount type"
                          onChange={(event) => setPromoForm((prev) => ({ ...prev, type: event.target.value }))}
                          className="field"
                        >
                          <option value="percent">Percent off</option>
                          <option value="fixed">Fixed amount</option>
                        </select>
                        <input
                          type="number"
                          min="0"
                          value={promoForm.amount}
                          onChange={(event) => setPromoForm((prev) => ({ ...prev, amount: event.target.value }))}
                          placeholder="Amount"
                          aria-label="Discount amount"
                          required
                          className="field"
                        />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <input
                          type="text"
                          value={promoForm.currency}
                          aria-label="Currency"
                          onChange={(event) => setPromoForm((prev) => ({ ...prev, currency: event.target.value }))}
                          placeholder="Currency"
                          className="field"
                        />
                        <input
                          type="number"
                          min="0"
                          value={promoForm.minSpend}
                          onChange={(event) => setPromoForm((prev) => ({ ...prev, minSpend: event.target.value }))}
                          placeholder="Minimum spend"
                          aria-label="Minimum spend"
                          className="field"
                        />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <input
                          type="number"
                          min="0"
                          value={promoForm.maxRedemptions}
                          onChange={(event) => setPromoForm((prev) => ({ ...prev, maxRedemptions: event.target.value }))}
                          placeholder="Max redemptions"
                          aria-label="Maximum redemptions"
                          className="field"
                        />
                        <input
                          type="date"
                          value={promoForm.expiresAt}
                          aria-label="Expiry date"
                          onChange={(event) => setPromoForm((prev) => ({ ...prev, expiresAt: event.target.value }))}
                          className="field"
                        />
                      </div>
                      <textarea
                        rows={3}
                        value={promoForm.notes}
                        onChange={(event) => setPromoForm((prev) => ({ ...prev, notes: event.target.value }))}
                        placeholder="Notes for the team"
                        aria-label="Notes"
                        className="field"
                      />
                      <label className="flex items-center gap-2 text-sm text-muted">
                        <input
                          type="checkbox"
                          checked={promoForm.active}
                          onChange={(event) => setPromoForm((prev) => ({ ...prev, active: event.target.checked }))}
                          className="h-4 w-4"
                        />
                        Active
                      </label>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="submit"
                          disabled={busy.promoAction}
                          className="btn btn-primary"
                        >
                          {busy.promoAction ? "Saving..." : editingPromoId ? "Update promo" : "Create promo"}
                        </button>
                        {editingPromoId ? (
                          <button
                            type="button"
                            onClick={resetPromoForm}
                            className="btn btn-secondary"
                          >
                            Cancel edit
                          </button>
                        ) : null}
                      </div>
                    </form>

                    <div className="space-y-3">
                      {promos.length ? (
                        promos.map((promo) => (
                          <div key={promo.id || promo._id} className="rounded-lg border bg-surface-2 p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-ink">{promo.code}</p>
                                <p className="mt-1 text-xs text-muted">{promoStatusLabel(promo)}</p>
                              </div>
                              <span className="text-xs text-muted">
                                {promo.type === "percent"
                                  ? `${promo.amount}% off`
                                  : formatCurrency(promo.amount, promo.currency)}
                              </span>
                            </div>
                            <div className="mt-3 text-xs text-muted">
                              <p>Expires: {promo.expiresAt ? formatDateTime(promo.expiresAt) : "Never"}</p>
                              <p>
                                Redeemed: {promo.timesRedeemed || 0}
                                {promo.maxRedemptions ? ` / ${promo.maxRedemptions}` : ""}
                              </p>
                            </div>
                            {promo.notes ? <p className="mt-2 text-xs text-muted">{promo.notes}</p> : null}
                            <div className="mt-4 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => editPromo(promo)}
                                className="btn btn-secondary btn-sm"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => deletePromo(promo.id || promo._id)}
                                disabled={busy.promoDelete}
                                className="btn btn-danger btn-sm"
                              >
                                {busy.promoDelete ? "Removing..." : "Remove"}
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted">No promo codes yet.</p>
                      )}
                    </div>
                  </div>
                </section>
              ) : null}
              {activeTab === "visitors" ? (
                <section className="card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-ink">Visitors</h2>
                      <p className="mt-1 text-sm text-muted">Website traffic insights.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => fetchVisitors({ force: true })}
                      disabled={busy.visitors}
                      className="btn btn-secondary btn-sm"
                    >
                      {busy.visitors ? "Refreshing..." : "Refresh"}
                    </button>
                  </div>

                  <div className="mt-6 grid gap-4 md:grid-cols-3">
                    <div className="rounded-lg border bg-surface-2 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-muted">Total</p>
                      <p className="mt-2 text-2xl font-semibold text-ink">{visitorStats?.total ?? 0}</p>
                    </div>
                    <div className="rounded-lg border bg-surface-2 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-muted">Last 3 days</p>
                      <p className="mt-2 text-2xl font-semibold text-ink">{visitorStats?.last3Days ?? 0}</p>
                    </div>
                    <div className="rounded-lg border bg-surface-2 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-muted">Top page</p>
                      <p className="mt-2 text-sm text-ink">
                        {visitorStats?.topPages?.length ? visitorStats.topPages[0].path : "-"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-6 lg:grid-cols-2">
                    <div className="rounded-lg border bg-surface-2 p-4">
                      <h3 className="text-sm font-semibold text-ink">Top pages</h3>
                      <div className="mt-3 space-y-2 text-sm text-muted">
                        {visitorStats?.topPages?.length ? (
                          visitorStats.topPages.map((page) => (
                            <div key={page.path} className="flex items-center justify-between">
                              <span>{page.path}</span>
                              <span className="text-xs text-muted">{page.count} visits</span>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-muted">No visitor data yet.</p>
                        )}
                      </div>
                    </div>

                    <div className="rounded-lg border bg-surface-2 p-4">
                      <h3 className="text-sm font-semibold text-ink">Recent visits</h3>
                      <div className="mt-3 space-y-3">
                        {visitors.length ? (
                          visitors.map((visitor) => (
                            <div key={visitor.id || visitor._id} className="rounded-lg border p-3">
                              <div className="flex items-center justify-between text-xs text-muted">
                                <span>{visitor.path}</span>
                                <span>{formatDateTime(visitor.createdAt)}</span>
                              </div>
                              <p className="mt-1 text-xs text-muted">Referrer: {visitor.referrer || "Direct"}</p>
                              <p className="mt-1 text-xs text-muted">
                                {visitor.ipRaw
                                  ? `IP: ${visitor.ipRaw}`
                                  : `IP hash: ${visitor.ipHash ? visitor.ipHash.slice(0, 12) : "-"}`}
                              </p>
                              {visitor.userAgent ? (
                                <p className="mt-1 text-xs text-muted">{visitor.userAgent}</p>
                              ) : null}
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-muted">No visitors tracked yet.</p>
                        )}
                      </div>
                      {hasMoreVisitors ? (
                        <div ref={loadMoreRef} className="mt-4 flex items-center justify-between gap-3 text-xs text-muted">
                          <span>{busy.visitorsMore ? "Loading more visits..." : "Scroll to load more"}</span>
                          <button
                            type="button"
                            onClick={loadMoreVisitors}
                            disabled={busy.visitorsMore}
                            className="btn btn-secondary btn-sm"
                          >
                            {busy.visitorsMore ? "Loading..." : "Load more"}
                          </button>
                        </div>
                      ) : (
                        <p className="mt-4 text-xs text-muted">End of visit list.</p>
                      )}
                    </div>
                  </div>
                </section>
              ) : null}
              {activeTab === "contacts" ? (
                <section className="card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-ink">Contacts</h2>
                      <p className="mt-1 text-sm text-muted">Inbound leads and contact requests.</p>
                    </div>
                    <button
                      type="button"
                      onClick={fetchContacts}
                      disabled={busy.contacts}
                      className="btn btn-secondary btn-sm"
                    >
                      {busy.contacts ? "Refreshing..." : "Refresh"}
                    </button>
                  </div>

                  <div className="mt-6 space-y-4">
                    {contacts.length ? (
                      contacts.map((contact) => (
                        <div key={contact.id || contact._id} className="rounded-lg border bg-surface-2 p-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-ink">{contact.name}</p>
                              <p className="mt-1 text-xs text-muted">
                                {contact.email}
                                {contact.phone ? ` | ${contact.phone}` : ""}
                              </p>
                              <p className="mt-1 text-xs text-muted">Submitted: {formatDateTime(contact.createdAt)}</p>
                            </div>
                            <select
                              value={contact.status}
                              aria-label={`Status of enquiry from ${contact.name}`}
                              onChange={(event) =>
                                updateContactStatus(contact.id || contact._id, event.target.value)
                              }
                              disabled={busy.contactUpdate}
                              className="field !w-auto !py-2"
                            >
                              <option value="new">New</option>
                              <option value="in_progress">In progress</option>
                              <option value="closed">Closed</option>
                            </select>
                          </div>
                          <p className="mt-3 text-sm text-ink">{contact.message}</p>
                          <div className="mt-3 grid gap-2 text-xs text-muted md:grid-cols-3">
                            <div>Plan: {contact.plan || "Not specified"}</div>
                            <div>Budget: {contact.price || "Not specified"}</div>
                            <div>Source: {contact.source || "Website"}</div>
                          </div>
                          {contact.notes ? <p className="mt-2 text-xs text-muted">Notes: {contact.notes}</p> : null}
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted">No contacts yet.</p>
                    )}
                  </div>
                </section>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
