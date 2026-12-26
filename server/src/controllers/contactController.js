import Contact from "../models/Contact.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { CONTACT_STATUSES } from "../utils/schemas.js";

export const createContact = asyncHandler(async (req, res) => {
  const { website, ...fields } = req.body;

  // Answer bots exactly like a real submission so they cannot detect the honeypot.
  if (!website) {
    await Contact.create(fields);
  }

  res.status(201).json({ success: true });
});

export const listContacts = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(Math.trunc(Number(req.query.limit)) || 50, 1), 200);
  const { status } = req.query;

  // Only known strings reach the query, which rules out operator injection.
  const filter = CONTACT_STATUSES.includes(status) ? { status } : {};
  const contacts = await Contact.find(filter).sort({ createdAt: -1 }).limit(limit);
  res.json({ contacts });
});

export const updateContact = asyncHandler(async (req, res) => {
  const contact = await Contact.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: "after",
    runValidators: true,
  });

  if (!contact) {
    return res.status(404).json({ error: "Contact not found" });
  }

  return res.json({ contact });
});
