import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/jwt.js';
import * as userRepository from '../repositories/userRepository.js';
import { appError } from './appError.js';

export const authenticate = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    // check if header exists and follows 'Bearer <token>' format
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new appError("Missing or invalid Authorization header", 401));
    }

    const token = authHeader.split(' ')[1];

    try {
        // verify token authenticity
        const decoded = jwt.verify(token, JWT_SECRET);
        // attach user info to the request for use in controllers
        req.user = decoded;
        next();
    } catch (error) {
        return next(new appError("Invalid or expired token", 401));
    }
};

// ensures the authenticated user has the 'owner' role.
export const authorizeOwner = (req, res, next) => {
    if (req.user.role !== "owner") {
        return next(new appError("Owners only", 403));
    }
    next();
};

// ensures the authenticated user has the 'user' role.
export const authorizeUser = (req, res, next) => {
    if (req.user.role !== "user") {
        return next(new appError("Users only", 403));
    }

    next();
};