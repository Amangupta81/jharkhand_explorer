import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import adminModel from './admin_system/models/adminModel.js';
import connectDB from './common/mongodb.js';
import dotenv from 'dotenv';
dotenv.config();

const seedSuperAdmin = async () => {
    try {
        await connectDB();
        
        const email = 'superadmin@explorer.com';
        const passwordPlain = 'admin123';
        
        // Check if exists
        const existing = await adminModel.findOne({ email });
        if (existing) {
            console.log('Superadmin already exists. Credentials are:');
            console.log('Email:', email);
            console.log('Password:', passwordPlain, '(if you haven\'t changed it)');
            process.exit();
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(passwordPlain, salt);

        const newSuperAdmin = new adminModel({
            name: 'Master Super Admin',
            email: email,
            password: hashedPassword,
            role: 'superadmin',
            isApproved: true
        });

        await newSuperAdmin.save();
        console.log('Successfully created Super Admin!');
        console.log('-----------------------------');
        console.log('Email:', email);
        console.log('Password:', passwordPlain);
        console.log('-----------------------------');
        
        process.exit();
    } catch (error) {
        console.error('Error seeding superadmin:', error);
        process.exit(1);
    }
};

seedSuperAdmin();
