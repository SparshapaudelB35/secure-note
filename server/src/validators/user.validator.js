const { z } = require("zod");

const importedNote = z
  .object({
    title: z.string().trim().min(1).max(250),
    subject: z.string().trim().max(150).nullable().optional(),
    content: z.string().max(100000).nullable().optional(),
    visibility: z.enum(["PRIVATE", "SHARED", "PUBLIC"]).default("PRIVATE"),
  })
  .strip();

module.exports = {
  deleteAccount: z.object({ password: z.string().min(1).max(128) }).strict(),
  updateProfile: z
    .object({
      fullName: z.string().trim().min(2).max(120).optional(),
      institution: z.string().trim().max(200).nullable().optional(),
      course: z.string().trim().max(200).nullable().optional(),
      bio: z.string().max(1000).nullable().optional(),
      notificationPreference: z.string().trim().max(50).optional(),
    })
    .strict(),
  importData: z.object({ notes: z.array(importedNote).max(500) }).strip(),
};
