const { z } = require("zod");

const fields = {
  title: z.string().trim().min(1).max(250),
  subject: z.string().trim().max(150).nullable().optional(),
  content: z.string().max(100000).nullable().optional(),
  visibility: z.enum(["PRIVATE", "SHARED", "PUBLIC"]).default("PRIVATE"),
};

module.exports = {
  createNote: z.object(fields).strict(),
  updateNote: z.object(fields).partial().strict(),
  noteQuery: z
    .object({
      page: z.coerce.number().int().positive().default(1),
      limit: z.coerce.number().int().min(1).max(100).default(20),
      search: z.string().trim().max(200).optional(),
      visibility: z.enum(["PRIVATE", "SHARED", "PUBLIC"]).optional(),
      sort: z.enum(["createdAt", "updatedAt"]).default("updatedAt"),
      order: z.enum(["asc", "desc"]).default("desc"),
    })
    .strict(),
};
