import { Router } from 'express';
import { getStores, submitRating, updateRating } from '../controllers/storeController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.use(authorize('USER'));

router.get('/', getStores);
router.post('/ratings', submitRating);
router.put('/ratings/:storeId', updateRating);

export default router;