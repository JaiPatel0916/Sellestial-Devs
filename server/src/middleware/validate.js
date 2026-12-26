import { z } from "zod";

export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});

  if (!result.success) {
    return res.status(400).json({
      error: "Validation failed",
      details: z.flattenError(result.error),
    });
  }

  req.body = result.data;
  return next();
};
