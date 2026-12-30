// Defines the MongoDB schema for completed rental orders.
const mongoose = require("mongoose");

const rentalOrderSchema = new mongoose.Schema({
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
        required: true 
    },
    books: [{
        book: { type: mongoose.Schema.Types.ObjectId,
             ref: "book", 
             required: true 
            },
        title: { 
            type: String, 
            required: true
         },
        format: { 
            type: String,
             required: true
             },
        quantity: {
             type: Number, 
             required: true,
              min: 1 
            },
        fee: { 
            type: Number,
            required: true,
            min: 0 
        }
    }],
    rentalDate: { 
        type: Date, 
        required: true,
        default: Date.now 
    },
    dueDate: { 
        type: Date,
        required: true
    },
    totalFee: { 
        type: Number, 
        required: true, 
        min: 0 
    },
    status: { 
        type: String, 
        enum: ["active", "returned"], 
        default: "active" 
    }
}, { timestamps: true });

module.exports = mongoose.model("RentalOrder", rentalOrderSchema);
