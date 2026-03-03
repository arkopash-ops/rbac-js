const mongoose = require("mongoose");

const dbConnect = async () => {
    try {
        const connect = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected.`);
    } catch (error) {
        console.log(`Error while connecting MongoDB: ${error}`);
        process.exit(1);
    }
}

module.exports = dbConnect; 
