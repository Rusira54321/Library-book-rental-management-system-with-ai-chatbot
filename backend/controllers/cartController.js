
const cartService = require("../services/cartService");

// Get cart items
const getCart = async (req, res) => {
    try {
        const data = await cartService.getCartService(req);

        return res.status(200).json({ message: "Cart fetched successfully",data: data});

    } catch (error) {

        return res.status(error.statusCode || 500).json({ message: error.message || "Internal server error"});
    
    }
};


// Add item to cart
const addCartItem = async (req, res) => {
    try {
        const data = await cartService.addCartItemService(req);

        return res.status(201).json({ message: "Book added to cart", data: data });

    } catch (error) {
        return res.status(error.statusCode || 500).json({ message: error.message || "Internal server error" });
    }
};


// Update cart item
const updateCartItem = async (req, res) => {
    try {
        const data = await cartService.updateCartItemService(req);

        return res.status(200).json({ message: "Cart updated successfully", data: data });

    } catch (error) {
        return res.status(error.statusCode || 500).json({ message: error.message || "Internal server error" });
    }
};


// Remove item from cart
const removeCartItem = async (req, res) => {
    try {
        const data = await cartService.removeCartItemService(req);

        return res.status(200).json({ message: "Item removed from cart", data: data });

    } catch (error) {
        return res.status(error.statusCode || 500).json({ message: error.message || "Internal server error" });
    }
};


// Merge guest cart with user cart
const mergeGuestCart = async (req, res) => {
    try {
        const data = await cartService.mergeGuestCartService(req);

        return res.status(200).json({ message: "Guest cart merged successfully", data: data });

    } catch (error) {
        return res.status(error.statusCode || 500).json({ message: error.message || "Internal server error" });
    }
};


// Checkout
const checkout = async (req, res) => {
    try {
        const data = await cartService.checkoutService(req);

        return res.status(201).json({ message: "Checkout completed successfully", data: data });

    } catch (error) {
        return res.status(error.statusCode || 500).json({ message: error.message || "Internal server error" });
    }
};


// Get logged-in user's rental orders
const getMyOrders = async (req, res) => {
    try {
        const data = await cartService.getMyOrdersService(req);

        return res.status(200).json({ message: "Rental orders fetched successfully", data: data });

    } catch (error) {
        return res.status(error.statusCode || 500).json({ message: error.message || "Internal server error" });
    }
};


// Export controller functions
module.exports = {
    getCart,
    addCartItem,
    updateCartItem,
    removeCartItem,
    mergeGuestCart,
    checkout,
    getMyOrders
};
