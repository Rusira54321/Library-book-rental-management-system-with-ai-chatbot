// Establishes the application's connection to MongoDB.
const mongoose = require('mongoose')

const connectDB = async () => {
      try{
           await mongoose.connect(process.env.mongodb_url)
           console.log('Database connected successfully')
      }catch(error)
      {
        throw error
      }
    }


module.exports = connectDB