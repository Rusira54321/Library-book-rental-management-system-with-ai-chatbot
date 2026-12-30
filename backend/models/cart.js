// Defines the MongoDB schema for a user's rental cart.
const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema(
    {
       user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
        default: null 
       },
       guestId:{ 
        type: String, 
        default: null 
       },
       items: [{
         book: { 
            type: mongoose.Schema.Types.ObjectId, 
            ref: "book", 
            required: true 
         },
         format: { 
            type: String, 
            enum: ["hardcover", "paperback", "e-book"], 
            required: true 
         },
         quantity: { 
            type: Number, 
            min: 1, 
            required: true 
         }
       }]
}, 
{ 
    timestamps: true 
});

cartSchema.index({ user: 1 }, { unique: true, partialFilterExpression: { user: { $type: "objectId" } } });
cartSchema.index({ guestId: 1 }, { unique: true, partialFilterExpression: { guestId: { $type: "string" } } });

module.exports = mongoose.model("Cart", cartSchema);