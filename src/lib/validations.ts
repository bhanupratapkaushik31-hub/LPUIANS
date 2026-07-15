import { z } from "zod";

export const signupSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(
        2,
        "Full name must be at least 2 characters"
      )
      .max(
        100,
        "Full name is too long"
      ),

    registrationNumber: z
      .string()
      .trim()
      .min(
        5,
        "Enter a valid registration number"
      )
      .max(
        30,
        "Registration number is too long"
      ),

    section: z
      .string()
      .trim()
      .min(
        2,
        "Enter a valid section"
      )
      .max(
        20,
        "Section is too long"
      ),

    admissionYear: z
      .number()
      .int(
        "Admission year must be a valid year"
      )
      .min(
        2020,
        "Enter a valid admission year"
      )
      .max(
        2035,
        "Enter a valid admission year"
      ),

    mobileNumber: z
      .string()
      .trim()
      .regex(
        /^[6-9]\d{9}$/,
        "Enter a valid 10-digit Indian mobile number"
      ),

    password: z
      .string()
      .min(
        8,
        "Password must be at least 8 characters"
      )
      .max(
        128,
        "Password is too long"
      )
      .regex(
        /[A-Z]/,
        "Password must contain at least one uppercase letter"
      )
      .regex(
        /[a-z]/,
        "Password must contain at least one lowercase letter"
      )
      .regex(
        /\d/,
        "Password must contain at least one number"
      ),

    confirmPassword: z
      .string()
      .min(
        1,
        "Please confirm your password"
      ),

    programCode: z
      .string()
      .min(1, "Academic program selection is required"),
  })
  .refine(
    (data) =>
      data.password ===
      data.confirmPassword,
    {
      message:
        "Passwords do not match",
      path: ["confirmPassword"],
    }
  );

export type SignupInput =
  z.infer<typeof signupSchema>;