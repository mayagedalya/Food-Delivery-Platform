import * as ownerRepository from '../repositories/ownerRepository.js';
import { appError } from '../middleware/appError.js';
import { verifyPassword, hashPassword } from '../security/passwordSecurity.js';
import { Restaurant } from '../models/classes/restaurants.js';
import { createRestaurant } from './restaurantService.js';
import { Owner } from '../models/classes/owners.js';

// registers a new owner
export const registerOwner = async (username, password, restaurantName, restaurantAddress, location, openingHours, categories, restaurantImage) => {
    // check if owner already exists
    const existingOwner = await ownerRepository.getOwnerByUserName(username); 
    if (existingOwner) {
        return new appError("Username already exists.", 400);
    }
    // prepare user for DB
    const hashedPassword = await hashPassword(password);
    const id = crypto.randomUUID();

    const owner = new Owner(id, username, hashedPassword);
    await ownerRepository.addOwner(owner);
    // create the restaurant and link it to the owner
    const restaurant = await addRestaurantToOwner(id, restaurantName, restaurantAddress, location, openingHours, categories, restaurantImage);
    if (restaurant instanceof appError) {
        return restaurant;
    }
    return owner;
};

// links a restaurant to an owner
export const addRestaurantToOwner = async (ownerId, name, address, location, openingHours, categories, restaurantImage) => {
    const owner = await ownerRepository.getOwnerById(ownerId); 

    if (!owner) {
        return new appError("Owner not found", 404);
    }

    const restaurant = await createRestaurant(
        name,
        address,
        location,
        ownerId,
        openingHours,
        restaurantImage,
        categories
    );

    // update owner's restaurant list
    owner.restaurants.push(restaurant.id);
    await ownerRepository.updateOwner(ownerId, owner);
    return restaurant;
};

// authenticates an owner against the stored password hash.
export const loginOwner = async (username, password) => {
    const owner = await ownerRepository.getOwnerByUserName(username); 

    if (!owner) {
        return new appError("Invalid username or password", 401);
    }

    const isPasswordValid = await verifyPassword(password, owner.password);

    if (!isPasswordValid) {
        return new appError("Invalid username or password", 401);
    }
    // remove password before returning data for security
    const { password: _, ...ownerResponse } = owner;
    return ownerResponse;
};

// retrieves owner info by ID
export const getOwnerById = async (id) => { 
    const owner = await ownerRepository.getOwnerById(id); 

    if (!owner) {
        return new appError("Owner not found", 404);
    }
    // filter out the password field
    const { password: _, ...ownerResponse } = owner;
    return ownerResponse;
};