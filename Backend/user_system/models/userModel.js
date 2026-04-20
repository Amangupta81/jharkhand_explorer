import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name:{type:String, required:true},
    email:{type:String, required:true, unique:true},
    password:{type:String, required:true},
    authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
    googleId: { type: String, unique: true, sparse: true },
    verifyOtp:{type:Number,default:0},
    verifyOtpExpiryAt:{type:Number,default:0},
    isAccountVerified:{type:Boolean,default:false},
    resetOtp:{type:String,default:''},
    resetOtpExpiryAt:{type:Number,default:0},
}, { timestamps: true });

const userModel = mongoose.models.user || mongoose.model('users', userSchema);

export default userModel;