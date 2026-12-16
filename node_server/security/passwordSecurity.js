// security/passwordSecurity.js
import bcrypt from 'bcryptjs';

// cost factor for bcrypt: each +1 doubles the hashing time
const SALT_ROUNDS = 10;

// hashes a plain-text password with a random salt (bcrypt)
export const hashPassword = async (password) => {
    return bcrypt.hash(password, SALT_ROUNDS);
};

// checks a plain-text password against a stored bcrypt hash
export const verifyPassword = async (plainPassword, storedHash) => {
    if (!plainPassword || !storedHash) return false;
    return bcrypt.compare(plainPassword, storedHash);
};
