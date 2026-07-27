const { z } = require("zod");

module.exports = {
  shareNote: z
    .object({
      email: z
        .email()
        .max(320)
        .transform((value) => value.toLowerCase()),
      permission: z.enum(["VIEWER", "EDITOR"]),
    })
    .strict(),
  updatePermission: z.object({ permission: z.enum(["VIEWER", "EDITOR"]) }).strict(),
};
