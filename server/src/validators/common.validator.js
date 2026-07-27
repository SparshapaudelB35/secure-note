const { z } = require("zod");

module.exports = {
  uuidParams: z.object({ id: z.uuid() }).strict(),
  noteParams: z.object({ noteId: z.uuid() }).strict(),
  noteShareParams: z.object({ noteId: z.uuid(), shareId: z.uuid() }).strict(),
  pagination: z
    .object({
      page: z.coerce.number().int().positive().default(1),
      limit: z.coerce.number().int().min(1).max(100).default(20),
    })
    .strict(),
  activityQuery: z
    .object({
      page: z.coerce.number().int().positive().default(1),
      limit: z.coerce.number().int().min(1).max(100).default(20),
      action: z.string().trim().max(100).optional(),
      from: z.iso.datetime().optional(),
    })
    .strict(),
};
