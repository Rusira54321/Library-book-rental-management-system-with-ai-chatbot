// Handles book search, filtering, and pagination requests.
const {searchbooks} = require("../services/bookSearchService")
const bookSearch = async(req,res) =>{
    try{
         const response = await searchbooks(req)
         return res.status(200).json({message:"Successfully fetched the books",data:response})
    }catch(error)
    {
        return res.status(error.statusCode || 500).json({message:error.message || "Internal server error"})
    }    
}

module.exports = {bookSearch}