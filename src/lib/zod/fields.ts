import { z } from "zod";

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

// 50 random bytes in hexadecimal (see generateToken)
const TOKEN_REGEX = /^[0-9a-fA-F]{100}$/;

export const emailSchema = z
   .string()
   .nonempty({ message: "Required" })
   .email({ message: "Invalid email" });

export const requiredStringSchema = z.string().nonempty({ message: "Required" });

export const newPasswordSchema = z.string().regex(PASSWORD_REGEX, {
   message: "Password must be at least 8 characters long, contain at least one uppercase letter, one lowercase letter, and one number",
});

export const tokenSchema = z.string().regex(TOKEN_REGEX);

export const PASSWORDS_MUST_MATCH_MESSAGE = "Passwords must match";
