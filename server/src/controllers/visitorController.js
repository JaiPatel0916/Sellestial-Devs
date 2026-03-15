import mongoose from "mongoose";
import Visitor from "../models/Visitor.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { hashIp } from "../utils/hash.js";

const normalizeIp = (value) => {
  if (!value) {
    return "";
  }
  if (value === "::1") {
    return "127.0.0.1";
  }
  if (value.startsWith("::ffff:")) {
    return value.replace("::ffff:", "");
  }
  return value;
};

const getRequestIp = (req) => {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return normalizeIp(forwarded.split(",")[0].trim());
  }
  return normalizeIp(req.ip);
};

const getAdminPanelPath = () => {
  const raw = String(process.env.ADMIN_PANEL_PATH || "/admin-rishi-jai-qwerty").trim();
  if (!raw) {
    return "/admin-rishi-jai-qwerty";
  }
  return raw.startsWith("/") ? raw : `/${raw}`;
};

export const trackVisitor = asyncHandler(async (req, res) => {
  const ip = getRequestIp(req);
  const ipHash = hashIp(ip, process.env.IP_HASH_SALT || "");
  const path = req.body.path || "";
  const adminPanelPath = getAdminPanelPath();
  const isAdminPath =
    typeof path === "string" &&
    (path === adminPanelPath || path.startsWith(`${adminPanelPath}/`));
  const dedupeWindowMs = Number(process.env.VISITOR_DEDUPE_WINDOW_MS || 15000);
  const dedupeSince = new Date(Date.now() - dedupeWindowMs);

  const existingVisit = await Visitor.findOne({
    sessionId: req.body.sessionId,
    path,
    createdAt: { $gte: dedupeSince },
  })
    .sort({ createdAt: -1 })
    .select("_id")
    .lean();

  if (existingVisit) {
    return res.json({ success: true, deduped: true });
  }

  await Visitor.create({
    sessionId: req.body.sessionId,
    path,
    referrer: req.body.referrer || "",
    title: req.body.title || "",
    userAgent: req.body.userAgent || req.headers["user-agent"] || "",
    ipHash,
    ipRaw: isAdminPath ? ip : undefined,
  });

  res.status(201).json({ success: true });
});

export const listVisitors = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  const cursor = req.query.cursor;
  const query = {};

  if (cursor) {
    if (!mongoose.Types.ObjectId.isValid(cursor)) {
      return res.status(400).json({ error: "Invalid cursor" });
    }
    query._id = { $lt: cursor };
  }

  const results = await Visitor.find(query).sort({ _id: -1 }).limit(limit + 1).lean();
  const hasMore = results.length > limit;
  const visitors = hasMore ? results.slice(0, -1) : results;
  const nextCursor = hasMore && visitors.length ? String(visitors[visitors.length - 1]._id) : null;

  res.json({
    visitors: visitors.map((visitor) => ({
      ...visitor,
      id: visitor._id,
    })),
    nextCursor,
    hasMore,
  });
});

export const visitorStats = asyncHandler(async (req, res) => {
  const total = await Visitor.countDocuments();
  const last3DaysSince = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
  const last3Days = await Visitor.countDocuments({ createdAt: { $gte: last3DaysSince } });

  const topPages = await Visitor.aggregate([
    { $group: { _id: "$path", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
  ]);

  res.json({
    total,
    last3Days,
    last7Days: last3Days,
    topPages: topPages.map((page) => ({ path: page._id, count: page.count })),
  });
});

