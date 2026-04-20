import userModel from "../models/userModel.js";
import savedPlaceModel from "../models/savedPlaceModel.js";

export const getUserData = async (req, res) => {
    try{
        const {userId}=req.body;
        const user = await userModel.findById(userId);
        if(!user){
            return res.status(400).json({message:'User not found'});
        }
        res.json({
            success:true,
            userData:{
                name:user.name,
                isAccountVerified:user.isAccountVerified,
            }
        });
    }catch(error){
        res.status(500).json({message:'Internal Server Error'});
    }
}

export const getUserProfile = async (req, res) => {
    try{
        const {userId}=req.body;
        const user = await userModel.findById(userId).select('-password');
        if(!user){
            return res.status(404).json({success: false, message:'User not found'});
        }
        res.json({
            success:true,
            profile:{
                name:user.name,
                avatar: user.avatar || null // Optional avatar if schema allows later
            }
        });
    }catch(error){
        console.error(error);
        res.status(500).json({success: false, message:'Internal Server Error'});
    }
}

export const savePlace = async (req, res) => {
    try {
        const { userId, placeId } = req.body;
        
        // Ensure placeId is provided
        if(!placeId) return res.status(400).json({success: false, message: 'Place ID is required.'});

        // Check if already saved
        const existing = await savedPlaceModel.findOne({ userId, placeId });
        if(existing) {
            return res.status(400).json({success: false, message: 'Place is already saved.'});
        }

        const savedPlace = new savedPlaceModel({ userId, placeId });
        await savedPlace.save();
        res.status(201).json({success: true, message: 'Place saved successfully.', savedPlace});
    } catch(error) {
        console.error(error);
        res.status(500).json({success: false, message:'Internal Server Error'});
    }
}

export const getSavedPlaces = async (req, res) => {
    try {
        const { userId } = req.body;
        const savedPlaces = await savedPlaceModel.find({ userId }).populate('placeId').sort({createdAt: -1});
        res.json({success: true, savedPlaces});
    } catch(error) {
        console.error(error);
        res.status(500).json({success: false, message:'Internal Server Error'});
    }
}

export const removeSavedPlace = async (req, res) => {
    try {
        const { userId } = req.body;
        const { id } = req.params; // placeId
        const result = await savedPlaceModel.findOneAndDelete({ userId, placeId: id });
        if(result) {
            res.json({success: true, message: 'Place removed from saved successfully.'});
        } else {
            res.status(404).json({success: false, message: 'Saved place not found.'});
        }
    } catch(error) {
        console.error(error);
        res.status(500).json({success: false, message:'Internal Server Error'});
    }
}