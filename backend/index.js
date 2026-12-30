//import required dependencies
const express = require('express')
const app = express()
const cors = require('cors')
const cookieParser = require("cookie-parser");
const env = require('dotenv')
const connectDB = require('./config/db')
const router = require('./routes/authRoutes')
const {initializeGridFS} = require("./config/gridFs")
const {createAdmin} = require("./config/createAdmin")
const bookRouter = require("./routes/bookCatalogRoutes")
const bookSearchRouter = require("./routes/bookSearchRoute")
const cartRouter = require("./routes/cartRoutes")
const {seedBooks} = require("./config/seedBooks")
env.config()


//cors configuration
app.use(cors({
    origin: process.env.allow_Frontend_origin,
    credentials: true
}));

app.use(cookieParser());
app.use(express.json());

// Health check endpoint
app.get('/health',(req,res)=>{
    return res.json({
        message: 'health check successful'
    })
})

// register api endpoints
app.use('/api/auth',router);
app.use('/api/book',bookRouter);
app.use('/api/searchBooks',bookSearchRouter);
app.use('/api/cart', cartRouter);

//Server and mongodb connection start function 
const startServer = async() => {
   try{
         await connectDB()
         initializeGridFS()
         await createAdmin()
         seedBooks()
         app.listen(process.env.PORT || 5000,()=>{
            console.log(`Server is running on port ${process.env.PORT || 5000}`)
         })
         
   } catch (error) {
        console.error('Error starting server:', error.message)
        process.exit(1)
   }

}


startServer()
