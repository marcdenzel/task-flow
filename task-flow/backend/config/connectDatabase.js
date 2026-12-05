import mongoose from "mongoose"

const connectDB = async () => {
    const uri = (process.env.MONGODB_URI || "").trim();
    
    if (!uri) {
        throw new Error("MONGODB_URI is empty. Copy it from Atlas/Compass into task-flow/.env.");
    }
    try {
        
        const connectionInstance = await mongoose.connect(uri);
        console.log(`MongoDB connected: ${connectionInstance.connection.host}`);
    } catch (e) {
        console.log(`Error connecting to the database: ${e}`);
        throw e;
    }
}

export default connectDB;