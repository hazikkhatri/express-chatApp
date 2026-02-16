import mongoose from "mongoose";

const conn = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL)
        console.log("db connected");
    } catch (error) {
        console.error("Error Occured: ", error)
        process.exit(1);
    }
}

export default conn;