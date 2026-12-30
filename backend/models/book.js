// Defines the MongoDB schema for books in the library catalog.
const mongoose = require('mongoose')

const bookSchema = new mongoose.Schema({
   title:{
    type:String,
    lowercase:true,
    unique:true,
    required:true,
    trim:true
   },
   author:{
    type:String,
    required:true,
    trim:true
   },
   description:{
    type:String,
    required:true,
    trim:true
   }
   ,
   coverImage:{
    type:mongoose.Schema.Types.ObjectId,
    required:true
   }
   ,
   category:{
    type:String,
    lowercase:true,
    trim:true,
    enum:['fiction','non-fiction','academic','comics','biography','textbook'],
    required:true
   }
   ,
   format:{
    type:String,
    lowercase:true,
    trim:true,
    enum:['hardcover','paperback','e-book'],
    required:true
   }
   ,
   availableCopiesCount:{
    type:Number,
    min:0,
    required:true
   }
   ,
   rentedCopiesCount:{
     type:Number,
     min:0,
     default:0
   }
}, { timestamps: true })


const book = mongoose.model("book",bookSchema)
module.exports = book;