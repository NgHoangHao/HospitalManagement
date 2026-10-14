import { z } from "zod";

export const RegisterCredentialsSchema = z
  .object({
    email: z.string().email("Invalid email address format"),
    phone: z
      .string()
      .regex(
        /^(84|0[3|5|7|8|9])+([0-9]{8})$/,
        "Invalid Vietnamese phone number"
      ),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterCredentialsInput = z.infer<typeof RegisterCredentialsSchema>;

export const ResetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;

export const OtpSchema = z.object({
  otp: z.string().length(6, "OTP must be exactly 6 digits"),
});

export type OtpInput = z.infer<typeof OtpSchema>;

export const KycDetailsSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  identityCard: z
    .string()
    .regex(/^\d{12}$/, "National ID (CCCD) must be exactly 12 digits"),
  dob: z
    .string()
    .refine((val) => Boolean(val && !isNaN(Date.parse(val))), {
      message: "Invalid Date of Birth",
    }),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  address: z.string().min(5, "Full address is required"),
  confirmedLegal: z.boolean().refine((val) => val === true, {
    message: "You must confirm the legal accuracy of your information",
  }),
});

export type KycDetailsInput = z.infer<typeof KycDetailsSchema>;
