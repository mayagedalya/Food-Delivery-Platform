import { appError } from '../middleware/appError.js';
import * as userService from '../services/userService.js'; 
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/jwt.js';

// Validates that all required registration fields are present.
const validateRegistrationBody = (body) => {
    const requiredFields = {
        username: "username required.",
        password: "password required.",
        confirmPassword: "confirm password required.",
        displayName: "display name required.",
        phone: "phone number required.",
        address: "address required."
    };

    for (const [field, errorMessage] of Object.entries(requiredFields)) {
        if (!body[field]) {
            return errorMessage;
        }
    }

    if (!body.location || typeof body.location.lat === 'undefined' || typeof body.location.lng === 'undefined') {
        return "Location with lat and lng is required.";
    }

    const lat = parseFloat(body.location.lat);
    const lng = parseFloat(body.location.lng);

    if (isNaN(lat) || lat < -90 || lat > 90) {
        return "Latitude (lat) must be a valid number between -90 and 90.";
    }
    if (isNaN(lng) || lng < -180 || lng > 180) {
        return "Longitude (lng) must be a valid number between -180 and 180.";
    }

    if (body.password !== body.confirmPassword) {
        return "Passwords do not match.";
    }

    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(body.password)) {
        return "Password must be at least 8 characters long and contain both letters and numbers.";
    }

    return null;
};
// Registers a new user.
export const registerUser = async (req, res, next) => {
    const { username, phone, address, location, password, confirmPassword, displayName, image } = req.body;
    
    const notValid = validateRegistrationBody(req.body);
    if (notValid) {
        return next(new appError(notValid, 400));
    }
    
    try {
        const parsedLocation = {
            lat: parseFloat(location.lat),
            lng: parseFloat(location.lng)
        };

        const userResponse = await userService.registerUser(
            username, 
            phone, 
            address, 
            parsedLocation,
            password, 
            displayName, 
            image
        );
        
        if (userResponse instanceof appError) return next(userResponse);
        
        res.setHeader('Location', `/api/users/${userResponse.id}`);
        return res.status(201).json({
            message: "User registered successfully",
            user: userResponse
        });
    } catch (error) {
        return next(error);
    }
};

// Returns user details by id.
export const getById = async (req, res, next) => {
    const { id } = req.params;
    try {
        const userResponse = await userService.getUserById(id);
        if (userResponse instanceof appError) return next(userResponse);
        return res.status(200).json(userResponse);
    } catch (error) {
        return next(error);
    }
};
// Authenticates a user using username and password.
export const loginUser = async (req, res, next) => {
    const { username, password } = req.body;
    // Both credentials are required for authentication.
    if (!username || !password) {
        return next(new appError("Username and password are required", 400));
    }
    try {
        const user = await userService.loginUser(username, password);
        if (user instanceof appError) return next(user);
        
        const token = jwt.sign(
            { id: user.id, username: user.username, role:"user" }, 
            JWT_SECRET,
            { expiresIn: '365d' }
        );

        return res.status(200).json({ 
            message: "Authentication successful",
            token: token, 
            id: user.id 
        });

    } catch (error) {
        return next(error);
    }
};

// updates basic user profile information
export const updateProfile = async (req, res, next) => {
    const userId = req.user.id; 
    const { location, displayName, address, phone, image } = req.body;

    let updateData = {};
    if (displayName) updateData.displayName = displayName;
    if (address) updateData.address = address;
    if (phone) updateData.phone = phone;
    
    if (image) updateData.image = image;
    // validate coordinates if the user is changing their location
    if (location) {
        if (typeof location.lat === 'undefined' || typeof location.lng === 'undefined') {
            return next(new appError("Location must include lat and lng", 400));
        }
        
        const parsedLat = parseFloat(location.lat);
        const parsedLng = parseFloat(location.lng);

        if (isNaN(parsedLat) || parsedLat < -90 || parsedLat > 90) {
            return next(new appError("Latitude (lat) must be a valid number between -90 and 90", 400));
        }
        if (isNaN(parsedLng) || parsedLng < -180 || parsedLng > 180) {
            return next(new appError("Longitude (lng) must be a valid number between -180 and 180", 400));
        }

        updateData.location = {
            lat: parsedLat,
            lng: parsedLng
        };
    }

    try {
        const updatedUser = await userService.updateUser(userId, updateData);
        if (updatedUser instanceof appError) return next(updatedUser);
        
        return res.status(200).json({
            message: "Profile updated successfully",
            user: updatedUser
        });
    } catch (error) {
        return next(error);
    }
};

// adds a new address to the user's saved addresses list
export const addAddress = async (req, res, next) => {
    const userId = req.user.id;
    const { address, location, label } = req.body;

    if (!address || !location || typeof location.lat === 'undefined' || typeof location.lng === 'undefined') {
        return next(new appError("Address and location (lat, lng) are required", 400));
    }

    const parsedLat = parseFloat(location.lat);
    const parsedLng = parseFloat(location.lng);

    // validate coordinates
    if (isNaN(parsedLat) || parsedLat < -90 || parsedLat > 90) {
        return next(new appError("Latitude (lat) must be a valid number between -90 and 90", 400));
    }
    if (isNaN(parsedLng) || parsedLng < -180 || parsedLng > 180) {
        return next(new appError("Longitude (lng) must be a valid number between -180 and 180", 400));
    }

    try {
        const parsedLocation = { lat: parsedLat, lng: parsedLng };
        const updatedUser = await userService.addAddress(userId, address, parsedLocation, label);
        if (updatedUser instanceof appError) return next(updatedUser);
        
        return res.status(201).json({ message: "Address added successfully", user: updatedUser });
    } catch (error) {
        return next(error);
    }
};

// removes an existing address from the user's account using the address ID.
export const removeAddress = async (req, res, next) => {
    const userId = req.user.id;
    const { addressId } = req.params;

    try {
        const updatedUser = await userService.removeAddress(userId, addressId);
        if (updatedUser instanceof appError) return next(updatedUser);
        
        return res.status(200).json({ message: "Address removed successfully", user: updatedUser });
    } catch (error) {
        return next(error);
    }
};

// sets a specific address as the 'active' address
export const setActiveAddress = async (req, res, next) => {
    const userId = req.user.id;
    const { addressId } = req.params;

    try {
        const updatedUser = await userService.setActiveAddress(userId, addressId);
        if (updatedUser instanceof appError) return next(updatedUser);
        
        return res.status(200).json({ message: "Active address updated", user: updatedUser });
    } catch (error) {
        return next(error);
    }
};

// marks a specific address as the 'home' address.
export const setHomeAddress = async (req, res, next) => {
    const userId = req.user.id;
    const { addressId } = req.params;

    try {
        const updatedUser = await userService.setHomeAddress(userId, addressId);
        if (updatedUser instanceof appError) return next(updatedUser);
        
        return res.status(200).json({ message: "Home address updated", user: updatedUser });
    } catch (error) {
        return next(error);
    }
};

// allows the user to change their account password.
export const changePassword = async (req, res, next) => {
    const userId = req.params.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return next(new appError("Both current and new passwords are required", 400));
    }

    try {
        const result = await userService.changePassword(userId, currentPassword, newPassword);
        if (result instanceof appError) return next(result);
        
        return res.status(200).json({ message: "Password updated successfully" });
    } catch (error) {
        return next(error);
    }
};