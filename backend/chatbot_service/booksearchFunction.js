// Contains the business logic for searching and filtering books.
const book = require("../models/book")

const searchbooks = async(search,category,format,availability) =>{
     
    const allowedCategories = ['fiction','non-fiction','academic','comics','biography','textbook']
    const allowedFormats = ['hardcover','paperback','e-book']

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
        throw new Error("Invalid category")
    }
    //validate format
    if(format && typeof format != "string")
    {
        throw new Error("Invalid format")
    }
    //validate category
    if(category && !allowedCategories.includes(category.trim().toLowerCase()))
    {
        throw new Error("Invalid category")
    }
    //validate format
    if(format && !allowedFormats.includes(format.trim().toLowerCase()))
    {
        throw new Error("Invalid format")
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
        throw new Error("Invalid availability status")
    }
    

    // Get matching books
    const books = await book.find(query)
        .sort({ createdAt: -1 })


    return {
        books
    };
}

module.exports = { searchbooks };
