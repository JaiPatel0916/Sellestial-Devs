import Contact from "../models/Contact.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createContact = asyncHandler(async (req, res) => {
  const contact = await Contact.create(req.body);
  res.status(201).json({ contact });
});

export const listContacts = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 200);
  const status = req.query.status;
  const filter = status ? { status } : {};
  const contacts = await Contact.find(filter).sort({ createdAt: -1 }).limit(limit);
  res.json({ contacts });
});

export const updateContact = asyncHandler(async (req, res) => {
  const contact = await Contact.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!contact) {
    return res.status(404).json({ error: "Contact not found" });
  }

  return res.json({ contact });
});

