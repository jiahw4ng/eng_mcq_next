import { randomBytes } from "crypto";

const TOKEN_NUM_BYTES = 50;

export const generateToken = () => randomBytes(TOKEN_NUM_BYTES).toString("hex");
