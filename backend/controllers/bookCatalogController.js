const {getBucket} = require("../config/gridFs")
const mongoose =require("mongoose")
// Handles requests for creating, retrieving, and managing book catalog entries.
const {createBookService,increaseAvailableCountService,deleteBook} = require("../services/bookCatalogService")
//This controller function create new books
const createBooks = async(req,res) =>{
    try{
        const response = await createBookService(req);
        return res.status(201).json({message:"Book created successfully",data:response})
    }catch(error)
    {
        return res.status(error.statusCode || 500).json({message:error.message || "Internal server error"});
    }
}

//This controller function increase the available book count for particular book
const IncreaseAvailableBookcount = async(req,res) =>{
    try{
       await increaseAvailableCountService(req)
       return res.status(200).json({message:"Successfully increase the available Count"})
    }catch(error)
    {
        return res.status(error.statusCode || 500).json({message:error.message || "Internal server error"})
    }
}
// This controller function delete the book
const deleteBooks = async(req,res) =>{
     try{
       await deleteBook(req)
       return res.status(200).json({message:"Successfully deleted the book"})
     }catch(error)
     {
        return res.status(error.statusCode || 500).json({message:error.message || "Internal server error"})
     }
}

// This controller get the book image
const getBookImage = async (req, res) => {
    try {
        const imageId = req.params.imageId;
        if (!mongoose.Types.ObjectId.isValid(imageId))
        { 
            return res.status(400).json({ message: "Invalid image ID" });
        }
        const bucket = getBucket();
        const files = await bucket.find({ _id: new mongoose.Types.ObjectId(imageId) }).toArray();
        if (!files.length) 
        {
            return res.status(404).json({ message: "Image not found" });
        }
        
        res.set("Content-Type", files[0].metadata?.contentType || "application/octet-stream");
        
        const downloadStream = bucket.openDownloadStream(new mongoose.Types.ObjectId(imageId));
        
        downloadStream.on("error", () => { if (!res.headersSent) res.status(404).json({ message: "Image not found" }); });
        downloadStream.pipe(res);
    } catch (error) {
        return res.status(500).json({ message: "Unable to retrieve image" });
    }
};

module.exports = {createBooks,IncreaseAvailableBookcount,deleteBooks,getBookImage}