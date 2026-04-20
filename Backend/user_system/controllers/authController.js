import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';
import transporter from '../../common/nodemailer.js';
import { OAuth2Client } from 'google-auth-library';

export const register = async (req, res) => {
    const { name, email, password } = req.body;
    if(!name || !email || !password){
        return res.status(400).json({message:'Please fill all the fields'});
    }
    try{
        const existingUser = await userModel.findOne({email});
        if(existingUser){
            return res.status(400).json({message:'User already exists'});
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user=new userModel({name, email, password:hashedPassword});
        await user.save();

        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {expiresIn:'7d'});
        res.cookie('token', token, {
            httpOnly:true, 
            secure: process.env.NODE_ENV === 'production',
            sameSite:process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7*24*60*60*1000 // 7 days
        });
        //Sending Welcome Email
        const mailOptions = {
            from: `"Travel Explorer ✈️" <${process.env.SENDER_EMAIL}>`,
            to: email,
            subject: '🌍 Welcome to Your Adventure!',
            html: `
                <div style="font-family: Arial; padding: 20px;">
                    <h2>🌍 Welcome, ${name}!</h2>
                    <p>Your journey to explore Jharkhand starts here ✈️</p>

                    <p>
                        ✈️ Discover new places <br/>
                        🏝️ Plan your dream trips <br/>
                        📸 Create memories
                    </p>

                    <p>Let the adventure begin 🌟</p>

                    <p>— Travel Team 🌏</p>
                </div>
            `
        };

        try {
            await transporter.sendMail(mailOptions);
        } catch (mailError) {
            console.log("Email failed:", mailError.message);
        }

        return res.status(201).json({message:'User registered successfully'});

    }catch(error){
        return res.status(500).json({message:'Internal Server Error'});
    }
}


export const login = async (req, res) => {
    const {email,password}=req.body;

    if(!email || !password){
        return res.status(400).json({message:'Please fill all the fields'});
    }
    try{
        const user=await userModel.findOne({email});
        if(!user){
            return res.status(400).json({message:'Invalid Credentials'});
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch){
            return res.status(400).json({message:'Invalid Password'});
        }

        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {expiresIn:'7d'});
        res.cookie('token', token, {
            httpOnly:true, 
            secure: process.env.NODE_ENV === 'production',
            sameSite:process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7*24*60*60*1000 // 7 days
        });

        return res.status(200).json({message:'Login successful'});

    }catch(error){
        return res.status(500).json({message:'Internal Server Error'});
    }
}
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const googleLogin = async (req, res) => {
    const { googleToken } = req.body; 

    if (!googleToken) {
        return res.status(400).json({ message: 'Google token is required' });
    }

    try {
        const ticket = await googleClient.verifyIdToken({
            idToken: googleToken,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const { email, name, email_verified } = ticket.getPayload();

        if (!email_verified) {
            return res.status(400).json({ message: 'Google email is not verified.' });
        }

        let user = await userModel.findOne({ email });

        if (!user) {
            const randomPassword = Math.random().toString(36).slice(-10) + Math.random().toString(36).slice(-10);
            const hashedPassword = await bcrypt.hash(randomPassword, 10);

            user = new userModel({
                name,
                email,
                password: hashedPassword,
                isAccountVerified: true 
            });
            await user.save();
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        
        res.cookie('token', token, {
            httpOnly: true, 
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000 
        });

        return res.status(200).json({ 
            message: 'Google login successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Google SSO Error:", error.message);
        return res.status(500).json({ message: 'Internal Server Error during Google authentication' });
    }
};
export const logout = (req, res) => {
    res.clearCookie('token', {
        httpOnly:true, 
        secure: process.env.NODE_ENV === 'production',
        sameSite:process.env.NODE_ENV === 'production' ? 'none' : 'strict',
    })
    return res.status(200).json({message:'Logout successful'});
}

export const sendVerifyOtp=async(req,res)=>{
    try{
        const {userId}=req.body;
        const user = await userModel.findById(userId);

        if(user.isAccountVerified){
            return res.status(400).json({message:'Account already verified'});
        }

        const otp = String(Math.floor(100000 + Math.random() * 900000)); // Generate 6-digit OTP
        user.verifyOtp=otp;
        user.verifyOtpExpiryAt=Date.now() + 5*60*1000; // OTP valid for 5 minutes
        await user.save();

        const mailOptions = {
            from: `"Travel Explorer ✈️" <${process.env.SENDER_EMAIL}>`,
            to: user.email,
            subject: '🔐 Your OTP for Account Verification',
            text: `Hi ${user.name} 👋,

        Welcome to Travel Explorer 🌍

        Your One-Time Password (OTP) for account verification is:

        🔑 ${otp}

        ⏳ This OTP is valid for 5 minutes.

        Please do not share this code with anyone for security reasons.

        Happy travels ✈️  
        Team Travel Explorer 🌏`
        };
        await transporter.sendMail(mailOptions);
        return res.status(200).json({message:'OTP sent to email'});

    }catch(error){
        res.status(500).json({message:'Internal Server Error'});
    }
}

export const verifyEmail=async(req,res)=>{
    const {userId, otp}=req.body;

    if(!userId || !otp){
        return res.status(400).json({message:'Invalid Request'});
    }
    try{
        const user = await userModel.findById(userId);
        if(!user){
            return res.status(400).json({message:'User not found'});
        }
        if(user.verifyOtp==='' || user.verifyOtp!==otp){
            return res.status(400).json({message:'Invalid OTP'});
        }
        if(user.verifyOtpExpiryAt < Date.now()){
            return res.status(400).json({message:'OTP Expired'});
        }

        user.isAccountVerified=true;
        user.verifyOtp='';
        user.verifyOtpExpiryAt=0;
        await user.save();
        return res.status(200).json({message:'Email verified successfully'});

    }catch(error){
        res.status(500).json({message:'Internal Server Error'});
    }
}

//check if user is authenticated
export const isAuthenticated=async(req,res)=>{
    try{
        return res.status(200).json({isAuthenticated:true, user:req.user});
    }catch(error){
        res.status(500).json({message:'Internal Server Error'});
    }
}

//Send OTP for password reset
export const sendResetOtp=async(req,res)=>{
    const {email}=req.body;
    if(!email){
        return res.status(400).json({message:'Email is required'});
    }
    try{
        const user = await userModel.findOne({email});
        if(!user){
            return res.status(400).json({message:'User not found'});
        }
        const otp = String(Math.floor(100000 + Math.random() * 900000)); // Generate 6-digit OTP
        user.resetOtp=otp;
        user.resetOtpExpiryAt=Date.now() + 10*60*1000; // OTP valid for 10 minutes
        await user.save();

        const mailOptions = {
            from: `"Travel Explorer ✈️" <${process.env.SENDER_EMAIL}>`,
            to: user.email,
            subject: '🔐 Your OTP for Account Verification',
            text: `Hi ${user.name} 👋,

            We received a request to reset your password for **Travel Explorer 🌍**

            Your One-Time Password (OTP) for password reset is:

            🔑 ${otp}

            ⏳ This OTP is valid for 5 minutes.

            If you did not request a password reset, please ignore this message or contact support immediately.

            For your security, do not share this code with anyone.

            Safe travels ✈️
            Team Travel Explorer 🌏`
        };
        await transporter.sendMail(mailOptions);
        return res.status(200).json({message:'OTP sent to email'});

    }catch(error){
        res.status(500).json({message:'Internal Server Error'});
    }
}

//Reset password using OTP
export const resetPassword=async(req,res)=>{
    const {email, otp, newPassword}=req.body;
    if(!email || !otp || !newPassword){
        return res.status(400).json({message:'All fields are required'});
    }
    try{
        const user = await userModel.findOne({email});
        if(!user){
            return res.status(400).json({message:'User not found'});
        }
        if(user.resetOtp==='' || user.resetOtp!==otp){
            return res.status(400).json({message:'Invalid OTP'});
        }
        if(user.resetOtpExpiryAt < Date.now()){
            return res.status(400).json({message:'OTP Expired'});
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password=hashedPassword;
        user.resetOtp='';
        user.resetOtpExpiryAt=0;
        await user.save();
        return res.status(200).json({message:'Password reset successful'});
        
    }catch(error){
        res.status(500).json({message:'Internal Server Error'});
    }
}