// config/jwt.js
// The JWT signing key must come from the environment and is never hard-coded.
// The server refuses to start without it, instead of falling back to a known key.
const secret = process.env.JWT_SECRET;

if (!secret) {
    throw new Error("JWT_SECRET environment variable is not set. See .env.example in the project root.");
}

export const JWT_SECRET = secret;
