const mongoose = require("mongoose")
const {getBucket} = require("../config/gridFs")
const book = require("../models/book")

const deleteBook = async (bookId) => {
    const bucket = getBucket()

    // Check whether book ID is provided
    if (!bookId) {
        throw new Error("The book ID is missing")
    }

    // Check whether book ID has a valid MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(bookId)) {
        throw new Error("Invalid book ID")
    }

    // Find and delete the book
    const deletedBook = await book.findByIdAndDelete(bookId);
    // Check whether the book exists
    if (!deletedBook) {
        throw new Error("Book not found")
    }
    await bucket.delete(deletedBook.coverImage);
    return "Book deletion successful"
};

module.exports = {deleteBook}
