// Configures GridFS for storing and retrieving uploaded book cover images.
const mongoose = require("mongoose");
const { GridFSBucket} = require("mongodb");

let bucket;

const initializeGridFS = () => {
    const db = mongoose.connection.db;

    bucket = new GridFSBucket(db, {
        bucketName: "bookImages"
    });

    console.log("GridFS initialized");
};

const getBucket = () => {
    if (!bucket) {
        throw new Error("GridFS is not initialized");
    }

    return bucket;
};

module.exports = {
    initializeGridFS,
    getBucket
};
