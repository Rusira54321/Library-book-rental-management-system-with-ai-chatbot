const Cart = require("../models/cart")

const getCartOwner = (userId,guestId) => {
    if (userId) return { user: userId };
    
    if (typeof guestId !== "string" || guestId.trim().length < 8 || guestId.trim().length > 100) 
    {
        throw new Error("A valid guestId is required for guest cart requests");
    }

    return { guestId: guestId.trim() };
};

const getOrCreateCart = async (owner) => {
    let cart = await Cart.findOne(owner);
    
    if (!cart)
    { 
        cart = await Cart.create({ ...owner, items: [] });
    }

    return cart;
};

const getCartService = async (userId,guestId) => {
    const owner = getCartOwner(userId,guestId);
    const cart = await getOrCreateCart(owner);
    await cart.populate("items.book", "title author coverImage category format availableCopiesCount");
    return cart;
};


module.exports = {getCartService,getCartOwner,getOrCreateCart}