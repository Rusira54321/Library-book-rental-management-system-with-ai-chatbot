// Contains the business logic for cart management, checkout, and rental orders.
const mongoose = require("mongoose");
const Cart = require("../models/cart");
const Book = require("../models/book");
const RentalOrder = require("../models/rentalOrder");
const User = require("../models/user");
const { sendRentalConfirmation } = require("../config/mailer");

// Identifies whether the cart belongs to a logged-in user or a guest user.
const getCartOwner = (req) => {
    if (req.user) return { user: req.user.id };

    const guestId = req.headers["x-guest-id"] || req.body?.guestId || req.query.guestId;
    
    if (typeof guestId !== "string" || guestId.trim().length < 8 || guestId.trim().length > 100) 
    {
        const error = new Error("A valid guestId is required for guest cart requests");
        error.statusCode = 400;
        throw error;
    }

    return { guestId: guestId.trim() };
};

// Finds an existing cart or creates a new empty cart for the given owner.
const getOrCreateCart = async (owner) => {
    let cart = await Cart.findOne(owner);
    
    if (!cart)
    { 
        cart = await Cart.create({ ...owner, items: [] });
    }

    return cart;
};

// Retrieves the cart belonging to the logged-in user or guest user.
const getCartService = async (req) => {
    const owner = getCartOwner(req);
    const cart = await getOrCreateCart(owner);
    await cart.populate("items.book", "title author coverImage category format availableCopiesCount");
    return cart;
};

// Adds a book to the user's cart after validating the book and quantity.
const addCartItemService = async (req) => {
    const owner = getCartOwner(req);
    const { bookId, format, quantity = 1 } = req.body;
    const count = Number(quantity);
    
    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) 
    {
        const error = new Error("A valid bookId is required"); 
        error.statusCode = 400; 
        throw error;
    }
    
    if (!Number.isInteger(count) || count < 1 || count > 20) 
    {
        const error = new Error("Quantity must be between 1 and 20"); 
        error.statusCode = 400; 
        throw error;
    }
    const selectedFormat = typeof format === "string" ? format.trim().toLowerCase() : "";
    const book = await Book.findById(bookId);
    if (!book) 
    { 
        const error = new Error("Book not found"); 
        error.statusCode = 404; 
        throw error;
    }
    if (selectedFormat !== book.format) 
    {
        const error = new Error("Selected format is not available for this book"); 
        error.statusCode = 400; 
        throw error; 
    }
    if (book.availableCopiesCount < count)
    { 
        const error = new Error("Not enough available copies"); 
        error.statusCode = 409; 
        throw error; 
    }

    const cart = await getOrCreateCart(owner);

    const item = cart.items.find((entry) => entry.book.toString() === bookId && entry.format === selectedFormat);
    
    if (item) {
        if (item.quantity + count > book.availableCopiesCount) 
            { 
                const error = new Error("Requested quantity exceeds available copies");
                error.statusCode = 409; 
                throw error;
            }
        item.quantity += count;
    } else {
        cart.items.push({ book: bookId, format: selectedFormat, quantity: count });
    }

    await cart.save();
    await cart.populate("items.book", "title author coverImage category format availableCopiesCount");
    return cart;
};

// Updates the quantity of an existing cart item.
const updateCartItemService = async (req) => {
    const owner = getCartOwner(req);
    
    const { quantity } = req.body;
    
    const count = Number(quantity);
    if (!Number.isInteger(count) || count < 1 || count > 20) 
    { 
        const error = new Error("Quantity must be between 1 and 20");
        error.statusCode = 400;
        throw error; 
    }
    
    const cart = await Cart.findOne(owner);
    if (!cart) 
    { 
        const error = new Error("Cart not found");
        error.statusCode = 404;
        throw error; 
    }
    
    const item = cart.items.id(req.params.itemId);
    if (!item) 
    { 
        const error = new Error("Cart item not found");
        error.statusCode = 404;
        throw error; 
    }
    
    const book = await Book.findById(item.book);
    
    if (!book || book.availableCopiesCount < count) 
    { 
        const error = new Error("Requested quantity is not available");
        error.statusCode = 409;
        throw error; 
    }
    
    item.quantity = count;
    await cart.save();
    await cart.populate("items.book", "title author coverImage category format availableCopiesCount");
    return cart;
};

// Removes a selected item from the user's cart.
const removeCartItemService = async (req) => {
    const owner = getCartOwner(req);
    const cart = await Cart.findOne(owner);
    if (!cart) 
    { 
        const error = new Error("Cart not found"); 
        error.statusCode = 404; 
        throw error; 
    }
    const item = cart.items.id(req.params.itemId);
    if (!item) 
    { 
        const error = new Error("Cart item not found");
        error.statusCode = 404; 
        throw error; 
    }

    item.deleteOne();
    await cart.save();
    await cart.populate("items.book", "title author coverImage category format availableCopiesCount");
    return cart;
};

// Merges the guest user's cart into the logged-in user's cart.
const mergeGuestCartService = async (req) => {
    const guestId = req.body.guestId;

    if (typeof guestId !== "string" || guestId.trim().length < 8) 
    { 
        const error = new Error("A valid guestId is required"); 
        error.statusCode = 400; 
        throw error; 
    }
    
    const guestCart = await Cart.findOne({ guestId: guestId.trim() });
    if (!guestCart) 
    {
        return getCartService(req);
    }
    const userCart = await getOrCreateCart({ user: req.user.id });

    for (const guestItem of guestCart.items) 
    {
        const book = await Book.findById(guestItem.book);
        if (!book || book.format !== guestItem.format)
        { 
            continue;
        }
        
        const existing = userCart.items.find((item) => item.book.toString() === guestItem.book.toString() && item.format === guestItem.format);
        
        if (existing) 
        {
            existing.quantity = Math.min(existing.quantity + guestItem.quantity, book.availableCopiesCount);
        }
        else 
        {
            userCart.items.push({ book: guestItem.book, format: guestItem.format, quantity: Math.min(guestItem.quantity, book.availableCopiesCount) });
        }
    }
    userCart.items = userCart.items.filter((item) => item.quantity > 0);
    await userCart.save();
    await Cart.deleteOne({ _id: guestCart._id });
    await userCart.populate("items.book", "title author coverImage category format availableCopiesCount");
    return userCart;
};

// Processes the rental checkout and creates a rental order.
const checkoutService = async (req) => {
    const owner = getCartOwner(req);
    if (!req.user) 
    { 
        const error = new Error("Please log in before checkout"); 
        error.statusCode = 401; 
        throw error; 
    }
    const cart = await Cart.findOne(owner);
    if (!cart || cart.items.length === 0) 
    { 
        const error = new Error("Your cart is empty");
        error.statusCode = 400;
        throw error; 
    }
    const user = await User.findById(req.user.id);
    if (!user) 
    { 
        const error = new Error("User not found"); 
        error.statusCode = 404; 
        throw error; 
    }

    const feePerBook = Number(process.env.RENTAL_FEE_PER_BOOK || 100);
    const rentedBooks = [];
    const updatedBooks = [];
    
    for (const item of cart.items) {
        const updatedBook = await Book.findOneAndUpdate(
            { _id: item.book, format: item.format, availableCopiesCount: { $gte: item.quantity } },
            { $inc: { availableCopiesCount: -item.quantity, rentedCopiesCount: item.quantity } },
            { new: true }
        );
        if (!updatedBook) 
        {
            for (const previous of updatedBooks) await Book.updateOne({ _id: previous._id }, { $inc: { availableCopiesCount: previous.quantity, rentedCopiesCount: -previous.quantity } });
            const error = new Error("One or more books no longer have enough available copies"); 
            error.statusCode = 409; 
            throw error;
        }
        updatedBooks.push({ _id: updatedBook._id, quantity: item.quantity });
        rentedBooks.push({ book: updatedBook._id, title: updatedBook.title, format: item.format, quantity: item.quantity, fee: feePerBook * item.quantity });
    }

    const rentalDate = new Date();
    const dueDate = new Date(rentalDate);
    dueDate.setDate(dueDate.getDate() + 14);
    let order;

    try {
        order = await RentalOrder.create({ user: user._id, books: rentedBooks, rentalDate, dueDate, totalFee: rentedBooks.reduce((total, item) => total + item.fee, 0) });
    } catch (error) 
    {
        for (const previous of updatedBooks) 
        {
            await Book.updateOne({ _id: previous._id }, { $inc: { availableCopiesCount: previous.quantity, rentedCopiesCount: -previous.quantity } });
        }
        throw error;
    }

    await Cart.deleteOne({ _id: cart._id });

    let emailSent = false;
    try { 
        emailSent = await sendRentalConfirmation(user.email, user.name, order); 
    } catch (error) 
    { 
        console.error("Rental confirmation email failed:", error.message); 
    }

    return { order, emailSent };
};

// Retrieves all rental orders belonging to the currently logged-in user.
const getMyOrdersService = async (req) =>
{
    return RentalOrder.find({ user: req.user.id }).sort({ createdAt: -1 }).populate("books.book", "title author coverImage");
}
module.exports = { getCartService, addCartItemService, updateCartItemService, removeCartItemService, mergeGuestCartService, checkoutService, getMyOrdersService, getCartOwner };
