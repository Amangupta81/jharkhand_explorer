    //This file is to connect to the MongoDB database using Mongoose
    import mongoose from 'mongoose';

    const connectDB = async () => {
        mongoose.connection.on('connected', () => {
            console.log('Database connected successfully');
        });
        await mongoose.connect(`${process.env.MONGODB_URI}/mern_auth`);
    };

    export default connectDB;