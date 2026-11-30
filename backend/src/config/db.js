import mongoose from "mongoose";



export const connectDB = async () => {
  try {
    if(!process.env.MONGO_URI){
      throw new Error("MONGO_URI is missing from the environment variables.");
    }

    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    return conn;

  } catch (error) {
    console.error(`Error: ${error.message}`);
    // Re-throw the error so server.js knows startup has failed.
    throw error;
  }
};
