import express from 'express';
import { getDiscoveries, getDiscoveryById } from '../../admin_system/controllers/discoveryController.js';

const commonDiscoveryRouter = express.Router();

commonDiscoveryRouter.get('/', getDiscoveries);
commonDiscoveryRouter.get('/:id', getDiscoveryById);

export default commonDiscoveryRouter;
