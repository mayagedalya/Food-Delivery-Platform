import { appError } from '../middleware/appError.js';
import * as userService from '../services/userService.js'; 
import * as ownerService from '../services/ownerService.js'; 
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/jwt.js';
import { validateOwnerRegistration } from '../utils/validators.js';

// handles new owner registration
export const registerOwner = async (req, res, next) => {
    const {
        username,
        password,
        restaurantName,
        restaurantAddress,
        location,
        openingHours,
        categories,
        restaurantImage
    } = req.body;

    // validate request data using helper before hitting the DB
    const notValid = validateOwnerRegistration(req.body);

    if (notValid) {
        return next(new appError(notValid, 400));
    }

    try {
        // pass the request to the ownerService
        const result = await ownerService.registerOwner(
            username,
            password,
            restaurantName,
            restaurantAddress,
            location,
            openingHours,
            categories,
            restaurantImage
        );

        if (result instanceof appError) {
            return next(result);
        }

        return res.status(201).json({
            message: "Owner and Restaurant registered successfully",
            owner: result.id,
        });

    } catch (error) {
        return next(error);
    }
};

// retrieve a specific owner's data
export const getById = async (req, res, next) => {
    const { id } = req.params;
    try {
        const ownerResponse = await ownerService.getOwnerById(id);
        if (ownerResponse instanceof appError) return next(ownerResponse);
        return res.status(200).json(ownerResponse);
    } catch (error) {
        return next(error);
    }
};

// handle owner login and generate a JWT
export const loginOwner = async (req, res, next) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return next(new appError("Username and password are required", 400));
    }

    try {
        // verify credentials via the service layer
        const owner = await ownerService.loginOwner(username, password);

        if (owner instanceof appError) {
            return next(owner);
        }
        // generate a secure JWT token for the session
        const token = jwt.sign(
            {
                id: owner.id,
                username: owner.username,
                role: "owner"
            },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        return res.status(200).json({
            message: "Authentication successful",
            token,
            id: owner.id
        });

    } catch (error) {
        return next(error);
    }
};