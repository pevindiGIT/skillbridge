import "dotenv/config";

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) throw new Error("JWT_SECRET is not set");

export const JWT_SECRET: string = jwtSecret;
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";
