import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(6, "Password must contain at least 6 characters"),
  remember: z.boolean().optional(),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, "Enter your full name"),
    email: z.email("Enter a valid email address"),
    password: z
      .string()
      .min(12, "Use at least 12 characters")
      .regex(/[a-z]/, "Add a lowercase letter")
      .regex(/[A-Z]/, "Add an uppercase letter")
      .regex(/\d/, "Add a number")
      .regex(/[^A-Za-z0-9]/, "Add a symbol"),
    confirmPassword: z.string(),
    terms: z.literal(true, { error: "You must accept the terms" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const noteSchema = z.object({
  title: z.string().min(3, "Title must contain at least 3 characters"),
  subject: z.string().min(1, "Choose a subject"),
  description: z.string().min(10, "Add a little more detail"),
  visibility: z.enum(["Private", "Shared", "Public"]),
});

export const profileSchema = z.object({
  name: z.string().min(2, "Enter your name"),
  email: z.email("Enter a valid email"),
  institution: z.union([z.literal(""), z.string().min(2, "Enter your institution")]),
  course: z.union([z.literal(""), z.string().min(2, "Enter your course")]),
  bio: z.string().max(280, "Keep your bio under 280 characters"),
});
