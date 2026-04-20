import express from 'express';
import userAuth from '../middleware/userAuth.js';
import { getUserData, getUserProfile, savePlace, getSavedPlaces, removeSavedPlace } from '../controllers/userController.js';

const userRouter = express.Router();

userRouter.get('/data', userAuth, getUserData);
userRouter.get('/profile', userAuth, getUserProfile);

// Save Feature routes
userRouter.post('/save-place', userAuth, savePlace);
userRouter.get('/saved-places', userAuth, getSavedPlaces);
userRouter.delete('/saved-places/:id', userAuth, removeSavedPlace);

export default userRouter;