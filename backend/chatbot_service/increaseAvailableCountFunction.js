const mongoose = require("mongoose")
const book = require("../models/book")
const increaseAvailableCountService = async(bookId,newBookCount) =>{     
     if(newBookCount === undefined || newBookCount === null || newBookCount === "")
     {
        throw new Error("Please enter the book count")
     }
     newBookCount = Number(newBookCount)
     if(!bookId)
     {
        throw new Error("The book id is missing")
     }

     // Check whether book ID has a valid MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(bookId)) {
        throw new Error("Invalid book ID")
    }

     if(!Number.isInteger(newBookCount) || newBookCount<=0)
     {
        throw new Error("Enter a valid book count")
     }
     
     const existBook = await book.findById(bookId)
     
     if(!existBook)
     {
        throw new Error("The book is not existing in the system.")
     }
     existBook.availableCopiesCount = existBook.availableCopiesCount + newBookCount
     await existBook.save()
     return "successfully increase the available count"
}

module.exports = {increaseAvailableCountService}