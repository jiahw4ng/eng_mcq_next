import { hash } from "bcryptjs";

const NUM_SALT_ROUNDS = 12;

export const hashPassword = (password: string) => hash(password, NUM_SALT_ROUNDS);
