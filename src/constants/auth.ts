import { SECONDS_PER_DAY, SECONDS_PER_HOUR } from "./time";

export const USER_ROLE = {
   user: "user",
   admin: "admin",
} as const;

export const CREDENTIALS_PROVIDER = "credentials";

// codes passed from Auth.js to the login form
export const LOGIN_ERROR_CODE = {
   invalidCredentials: "1",
   suspended: "2",
   unknown: "3",
} as const;

// deliberately vague, so that reset tokens cannot be brute forced
export const INVALID_RESET_TOKEN_ERROR = "1";

export const SESSION_MAX_AGE_SECONDS = {
   remembered: SECONDS_PER_DAY,
   default: 6 * SECONDS_PER_HOUR,
} as const;

export const RESET_TOKEN_LIFETIME_HOURS = 24;
