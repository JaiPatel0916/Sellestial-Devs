import mongoose from "mongoose";

import { getAdminPanelPath } from "../config/adminRoute.js";
import Visitor from "../models/Visitor.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getClientIp } from "../utils/clientIp.js";
import { hashIp } from "../utils/hash.js";

export const trackVisitor = asyncHandler(async (req, res) => {
  const ip = getClientIp(req);
  const ipHash = hashIp(ip, process.env.IP_HASH_SALT || "");
  const path = req.body.path || "";
  const adminPanelPath = getAdminPanelPath();
  const isAdminPath =
    Boolean(adminPanelPath) && (path === adminPanelPath || path.startsWith(`${adminPanelPath}/`));
  const dedupeWindowMs = Number(process.env.VISITOR_DEDUPE_WINDOW_MS) || 15000;

  const existingVisit = await Visitor.findOne({
    sessionId: req.body.sessionId,
    path,
    createdAt: { $gte: new Date(Date.now() - dedupeWindowMs) },
  })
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
    userAgent: req.body.userAgent || String(req.headers["user-agent"] || "").slice(0, 220),
    ipHash,
    // The full address is kept only for visits to the admin area, as a security log.
    ipRaw: isAdminPath ? ip : undefined,
  });

  return res.status(201).json({ success: true });
});

export const listVisitors = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(Math.trunc(Number(req.query.limit)) || 20, 1), 100);
  const { cursor } = req.query;
  const query = {};

  if (cursor) {
    if (!mongoose.isValidObjectId(cursor)) {
      return res.status(400).json({ error: "Invalid cursor" });
    }
    query._id = { $lt: cursor };
  }

  const results = await Visitor.find(query).sort({ _id: -1 }).limit(limit + 1).lean();
  const hasMore = results.length > limit;
  const visitors = hasMore ? results.slice(0, -1) : results;
  const nextCursor = hasMore && visitors.length ? String(visitors[visitors.length - 1]._id) : null;

  return res.json({
    visitors: visitors.map((visitor) => ({ ...visitor, id: visitor._id })),
    nextCursor,
    hasMore,
  });
});

export const visitorStats = asyncHandler(async (req, res) => {
  const since = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
  const [total, last3Days, topPages] = await Promise.all([
    Visitor.countDocuments(),
    Visitor.countDocuments({ createdAt: { $gte: since } }),
    Visitor.aggregate([
      { $group: { _id: "$path", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
  ]);

  res.json({
    total,
    last3Days,
    topPages: topPages.map((page) => ({ path: page._id, count: page.count })),
  });
});
