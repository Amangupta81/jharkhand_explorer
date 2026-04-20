import express from 'express';
import { requireAdminDomain } from '../middlewares/adminMiddleware.js';
import { 
    createDiscovery, 
    updateDiscovery, 
    deleteDiscovery 
} from '../controllers/discoveryController.js';

const adminDiscoveryRouter = express.Router();

// Only superadmin can manage discovery places
adminDiscoveryRouter.use(requireAdminDomain(['superadmin']));

adminDiscoveryRouter.post('/', createDiscovery);
adminDiscoveryRouter.put('/:id', updateDiscovery);
adminDiscoveryRouter.delete('/:id', deleteDiscovery);

export default adminDiscoveryRouter;
