// Contains the business logic for book catalog operations.
const book = require("../models/book")
const mongoose = require("mongoose")
const {getBucket} = require("../config/gridFs")
const createBookService = async(req) =>{

    const {title,author,description,category,format,availableCopiesCount} = req.body
    const coverImage = req.file
    const allowedCategories = ['fiction','non-fiction','academic','comics','biography','textbook']
    const allowedFormats = ['hardcover','paperback','e-book']
    if(!title || !author || !description || !category || !format || availableCopiesCount === undefined || availableCopiesCount === "" || !coverImage)
    {
        const error = new Error("All fields are required")
        error.statusCode = 400
        throw error;        
    }
    const copiesCount = Number(availableCopiesCount)
    if(typeof title != "string" || typeof author != "string" || typeof description != "string" || typeof category != "string" 
        || typeof format != "string" || !Number.isInteger(copiesCount))
    {
            const error = new Error("Enter valid details. The input  types are invalid")
            error.statusCode = 400
            throw error;
    }
    
    if(title.trim().length==0 || author.trim().length==0 || description.trim().length==0 || category.trim().length==0
          || format.trim().length==0)
    {
        const error = new Error("All fields are required")
        error.statusCode = 400
        throw error;
    }

    if(!allowedCategories.includes(category.trim().toLowerCase()))
    {
         const error = new Error("The category is not valid")
         error.statusCode = 400
         throw error
    }

    if(!allowedFormats.includes(format.trim().toLowerCase()))
    {
         const error = new Error("The Format is not valid")
         error.statusCode = 400
         throw error
    }

    const existBook = await book.findOne({
        title:title.trim().toLowerCase()
    })

    if(existBook)
    {
        const error = new Error("The book is already existed")
        error.statusCode = 409
        throw error;
    }
    if(description.trim().length<20)
    {
        const error = new Error("The description is too small. Give enough description")
        error.statusCode = 400
        throw error;
    }

    if(copiesCount<0)
    {
        const error = new Error("Available copies must greater than 0")
        error.statusCode = 400
        throw error;
    }
    
    const bucket = getBucket()
    // Create GridFS upload stream
    const uploadStream = bucket.openUploadStream(
            coverImage.originalname,
            {
                metadata: {
                    contentType: coverImage.mimetype
                }
            }
    );

    // Wait until image upload is completed
    await new Promise((resolve, reject) => {
        uploadStream.once("finish", resolve);
        uploadStream.once("error", reject);
        uploadStream.end(coverImage.buffer);
    });
    
    const coverImageId = uploadStream.id
    const newBook = new book({
        title:title.trim().toLowerCase(),
        author:author.trim(),
        description:description.trim(),
        category:category.trim().toLowerCase(),
        format:format.trim().toLowerCase(),
        availableCopiesCount:copiesCount,
        coverImage:coverImageId
    })
    try{
        await newBook.save()
    }catch(error)
    {
        await bucket.delete(coverImageId).catch(() => {})
        throw error
    }
    return {
        title,
        author,
        description,
        category,
        format,
        availableCopiesCount:copiesCount
    }
}

const increaseAvailableCountService = async(req) =>{
     const bookId = req.params.bookId
     let newBookCount = req.body.newBookCount
     
     if(newBookCount === undefined || newBookCount === null || newBookCount === "")
     {
        const error = new Error("Please enter the book count")
        error.statusCode = 400
        throw error
     }
     newBookCount = Number(newBookCount)
     if(!bookId)
     {
        const error = new Error("The book id is missing")
        error.statusCode = 400
        throw error
     }

     // Check whether book ID has a valid MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(bookId)) {
        const error = new Error("Invalid book ID");
        error.statusCode = 400;
        throw error;
    }

     if(!Number.isInteger(newBookCount) || newBookCount<=0)
     {
        const error = new Error("Enter a valid book count")
        error.statusCode = 400
        throw error
     }
     
     const existBook = await book.findById(bookId)
     
     if(!existBook)
     {
        const error = new Error("The book is not existing in the system.")
        error.statusCode = 400
        throw error
     }
     existBook.availableCopiesCount = existBook.availableCopiesCount + newBookCount
     await existBook.save()
}

const deleteBook = async (req) => {

    const bookId = req.params.bookId;
    const bucket = getBucket()

    // Check whether book ID is provided
    if (!bookId) {
        const error = new Error("The book ID is missing");
        error.statusCode = 400;
        throw error;
    }

    // Check whether book ID has a valid MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(bookId)) {
        const error = new Error("Invalid book ID");
        error.statusCode = 400;
        throw error;
    }

    // Find and delete the book
    const deletedBook = await book.findByIdAndDelete(bookId);
    // Check whether the book exists
    if (!deletedBook) {
        const error = new Error("Book not found");
        error.statusCode = 404;
        throw error;
    }
    await bucket.delete(deletedBook.coverImage);
    return
};

module.exports = {createBookService,increaseAvailableCountService,deleteBook}