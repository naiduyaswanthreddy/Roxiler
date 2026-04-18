import { Router } from 'express';
import { getOwnerDashboard, getStoreRatings } from '../controllers/ownerController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.use(authorize('STORE_OWNER'));

router.get('/dashboard', getOwnerDashboard);
router.get('/ratings', getStoreRatings);

export default router;