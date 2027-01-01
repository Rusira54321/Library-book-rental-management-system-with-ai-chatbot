const Book = require("../models/book")
const mongoose = require("mongoose")
const {getCartOwner} = require("../chatbot_service/getCartFunction")
const {getOrCreateCart} = require("../chatbot_service/getCartFunction")
const addCartItemService = async(bookId, format, quantity = 1,guestId,userId) => {
    const owner = getCartOwner(userId,guestId);
    const count = Number(quantity);
    
    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) 
    {
        throw new Error("A valid bookId is required"); 
    }
    
    if (!Number.isInteger(count) || count < 1 || count > 20) 
    {
        throw new Error("Quantity must be between 1 and 20"); 
    }
    const selectedFormat = typeof format === "string" ? format.trim().toLowerCase() : "";
    const book = await Book.findById(bookId);
    if (!book) 
    { 
        throw new Error("Book not found");
    }
    if (selectedFormat !== book.format) 
    {
        throw new Error("Selected format is not available for this book");  
    }
    if (book.availableCopiesCount < count)
    { 
        throw new Error("Not enough available copies");  
    }

    const cart = await getOrCreateCart(owner);

    const item = cart.items.find((entry) => entry.book.toString() === bookId && entry.format === selectedFormat);
    
    if (item) {
        if (item.quantity + count > book.availableCopiesCount) 
            { 
                throw new Error("Requested quantity exceeds available copies");
            }
        item.quantity += count;
    } else {
        cart.items.push({ book: bookId, format: selectedFormat, quantity: count });
    }

    await cart.save();
    await cart.populate("items.book", "title author coverImage category format availableCopiesCount");
    return cart;
};


module.exports = {addCartItemService}