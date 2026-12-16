import { User } from '../models/classes/users.js';
import * as userRepository from '../repositories/userRepository.js'; 
import { verifyPassword, hashPassword } from '../security/passwordSecurity.js';
import { appError } from '../middleware/appError.js';
import crypto from 'crypto';

// Registers a new user (with username uniqueness check)
export const registerUser = async (username, phone, address, location, password, displayName, image) => { 
    const existingUser = await userRepository.getUserByUsername(username); 

    if (existingUser) {
        return new appError("Username already exists.", 400);
    }

    const hashedPassword = await hashPassword(password);
    const newId = crypto.randomUUID();

    const initialAddress = {
        id: crypto.randomUUID(),
        label: "Home",
        address: address,
        location: location,
        isActive: true,
        isHome: true
    };

    const newUser = new User(
        newId,
        username,
        phone,
        [initialAddress],
        displayName,
        image,
        hashedPassword
    );

    await userRepository.addUser(newUser); 
    // filter out password before returning
    const { password: _, ...userResponse } = newUser;
    return userResponse;
};


// Login user with password validation
export const loginUser = async (username, password) => { 
    const user = await userRepository.getUserByUsername(username); 

    if (!user) {
        return new appError("Invalid username or password", 401);
    }

    // compare provided password with the stored hash
    const isPasswordValid = await verifyPassword(password, user.password);

    if (!isPasswordValid) {
        return new appError("Invalid username or password", 401);
    }

    // remove sensitive data before response
    const { password: _, ...userResponse } = user;

    return userResponse;
};

// Get user by id (without sensitive data)
export const getUserById = async (id) => { 
    const user = await userRepository.getUserById(id); 

    if (!user) {
        return new appError("User not found", 404);
    }

    // hide password in response
    const { password: _, ...userResponse } = user;
    return userResponse;
};

// update user info
export const updateUser = async (id, updatedData) => { 
    const updatedUser = await userRepository.updateUser(id, updatedData); 

    if (!updatedUser) {
        return new appError("User not found", 404);
    }
    const { password: _, ...userResponse } = updatedUser;
    return userResponse;
};

// add an adress to the user's address list
export const addAddress = async (userId, address, location, label) => { 
    const user = await userRepository.getUserById(userId); 
    if (!user) return new appError("User not found", 404);

    const newAddress = {
        id: crypto.randomUUID(),
        label: label || "Other",
        address: address,
        location: location,
        isActive: false,
        isHome: false
    };

    user.addresses.push(newAddress);
    const updatedUser = await userRepository.updateUser(userId, { addresses: user.addresses }); 
    if (!updatedUser) return new appError("User not found", 404);

    const { password: _, ...userResponse } = updatedUser;
    return userResponse;};

// remove an adress from the user's address list
export const removeAddress = async (userId, addressId) => { 
    const user = await userRepository.getUserById(userId); 
    if (!user) return new appError("User not found", 404);

    const addressToDelete = user.addresses.find(addr => addr.id === addressId);
    if (!addressToDelete) return new appError("Address not found", 404);

    if (addressToDelete.isHome) {
        return new appError("Cannot delete your Home address. Please set another address as Home first.", 400);
    }

    const updatedAddresses = user.addresses.filter(addr => addr.id !== addressId);

    // if we deleted the active one, fallback to home
    if (addressToDelete.isActive) {
        const homeAddress = updatedAddresses.find(addr => addr.isHome);
        if (homeAddress) homeAddress.isActive = true;
    }

    const updatedUser = await userRepository.updateUser(userId, { addresses: updatedAddresses }); 
    if (!updatedUser) return new appError("User not found", 404);

    const { password: _, ...userResponse } = updatedUser;
    return userResponse;
};

// sets the chosen address to active=true and ensures all others are active=false.
export const setActiveAddress = async (userId, addressId) => { 
    const user = await userRepository.getUserById(userId); 
    if (!user) return new appError("User not found", 404);

    let addressFound = false;
    // iterate through addresses: set the requested one to isHome=true, all others to false
    const updatedAddresses = user.addresses.map(addr => {
        if (addr.id === addressId) {
            addressFound = true;
            return { ...addr, isActive: true };
        }
        return { ...addr, isActive: false };
    });

    if (!addressFound) return new appError("Address not found", 404);
    // persist the change
    const updatedUser = await userRepository.updateUser(userId, { addresses: updatedAddresses }); 
    if (!updatedUser) return new appError("User not found", 404);
    const { password: _, ...userResponse } = updatedUser;
    return userResponse;
};

// updates the 'home' address
export const setHomeAddress = async (userId, addressId) => { 
    const user = await userRepository.getUserById(userId); 
    if (!user) return new appError("User not found", 404);

    let addressFound = false;
    // iterate through addresses: set the requested one to isHome=true, all others to false
    const updatedAddresses = user.addresses.map(addr => {
        if (addr.id === addressId) {
            addressFound = true;
            return { ...addr, isHome: true };
        }
        return { ...addr, isHome: false };
    });

    if (!addressFound) return new appError("Address not found", 404);
    // persist the change
    const updatedUser = await userRepository.updateUser(userId, { addresses: updatedAddresses }); 
    if (!updatedUser) return new appError("User not found", 404);
    const { password: _, ...userResponse } = updatedUser;
    return userResponse;
};

// changes the user's password
export const changePassword = async (userId, currentPassword, newPassword) => { 
    const user = await userRepository.getUserById(userId); 
    if (!user) return new appError("User not found", 404);
    // validate the current password first
    const isPasswordValid = await verifyPassword(currentPassword, user.password);
    if (!isPasswordValid) {
        return new appError("The current password is not correct", 400);
    }
    // hash the new password
    const hashedNewPassword = await hashPassword(newPassword);
    // update the record in the DB
    const updatedUser = await userRepository.updateUser(userId, { password: hashedNewPassword }); 
    if (!updatedUser) return new appError("User not found", 404);
    return true;
};