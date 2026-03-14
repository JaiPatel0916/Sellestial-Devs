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

export const trackVisitor = asyncHandler(async (req, res) => {
  const ip = getRequestIp(req);
  const ipHash = hashIp(ip, process.env.IP_HASH_SALT || "");
  const path = req.body.path || "";
  const isAdminPath = typeof path === "string" && path.startsWith("/admin");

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
  const last7DaysSince = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const last7Days = await Visitor.countDocuments({ createdAt: { $gte: last7DaysSince } });

  const topPages = await Visitor.aggregate([
    { $group: { _id: "$path", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
  ]);

  res.json({
    total,
    last7Days,
    topPages: topPages.map((page) => ({ path: page._id, count: page.count })),
  });
});

