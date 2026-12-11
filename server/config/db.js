import mongoose from "mongoose"
import { configDotenv } from "dotenv"

configDotenv()

const mongodbConStr = process.env.MONGODB_URI

export const connectDB = async () => {
    try {
        const conn = await mongoose.connect(mongodbConStr)
        console.log("Database connected!")
    } catch (error) {
        console.error(`Database Connection Error: ${error.message}`);
    }
}

