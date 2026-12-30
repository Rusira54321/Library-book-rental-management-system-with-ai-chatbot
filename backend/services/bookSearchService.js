// Contains the business logic for searching and filtering books.
const book = require("../models/book")
const searchbooks = async(req) =>{
     // Get query parameters
    const search = req.query.search;
    const category = req.query.category;
    const format = req.query.format;
    const availability = req.query.availability;
    const allowedCategories = ['fiction','non-fiction','academic','comics','biography','textbook']
    const allowedFormats = ['hardcover','paperback','e-book']
    // Get pagination parameters
    const page = Number(req.query.page) || 1;
    const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

    // Validate pagination
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
        const error = new Error("Invalid pagination parameters");
        error.statusCode = 400;
        throw error;
    }

    // Build MongoDB query dynamically
    const query = {};

    // Search by title, author, or description
    if (search && search.trim()) {

        const searchRegex = new RegExp(
            search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            "i"
        );

        query.$or = [
            { title: searchRegex },
            { author: searchRegex },
            { description: searchRegex }
        ];
    }
    
    //validate categoy
    if(category && typeof category != "string")
    {
        const error = new Error("Invalid category");
        error.statusCode = 400;
        throw error;
    }
    //validate format
    if(format && typeof format != "string")
    {
        const error = new Error("Invalid format");
        error.statusCode = 400;
        throw error;
    }
    //validate category
    if(category && !allowedCategories.includes(category.trim().toLowerCase()))
    {
        const error = new Error("Invalid category");
        error.statusCode = 400;
        throw error;
    }
    //validate format
    if(format && !allowedFormats.includes(format.trim().toLowerCase()))
    {
        const error = new Error("Invalid format");
        error.statusCode = 400;
        throw error;
    }

    // Filter by category
    if (category) {
        query.category = category.trim().toLowerCase();
    }
    

    // Filter by format
    if (format) {
        query.format = format.trim().toLowerCase();
    }

    // Filter by availability
    if (availability === "available") {
        query.availableCopiesCount = { $gt: 0 };
    } else if (availability && availability !== "all") {
        const error = new Error("Invalid availability status");
        error.statusCode = 400;
        throw error;
    }
    
    // Calculate pagination values
    const skip = (page - 1) * limit;

    // Get matching books
    const books = await book.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    // Get total matching book count
    const totalBooks = await book.countDocuments(query);

    // Calculate total pages
    const totalPages = Math.ceil(totalBooks / limit);

    return {
        books,
        pagination: {
            currentPage: page,
            limit,
            totalBooks,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
        }
    };
}

module.exports = {searchbooks}