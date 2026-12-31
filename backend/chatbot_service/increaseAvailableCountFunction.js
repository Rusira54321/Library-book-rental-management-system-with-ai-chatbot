const mongoose = require("mongoose")
const book = require("../models/book")
const increaseAvailableCountService = async(bookId,newBookCount) =>{     
     if(newBookCount === undefined || newBookCount === null || newBookCount === "")
     {
        return "Please enter the book count"
     }
     newBookCount = Number(newBookCount)
     if(!bookId)
     {
        return "The book id is missing"
     }

     // Check whether book ID has a valid MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(bookId)) {
        return "Invalid book ID"
    }

     if(!Number.isInteger(newBookCount) || newBookCount<=0)
     {
        return "Enter a valid book count"
     }
     
     const existBook = await book.findById(bookId)
     
     if(!existBook)
     {
        return "The book is not existing in the system."
     }
     existBook.availableCopiesCount = existBook.availableCopiesCount + newBookCount
     await existBook.save()
}

module.exports = {increaseAvailableCountService}
