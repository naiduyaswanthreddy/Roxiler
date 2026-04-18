import { Router } from 'express';
import { getDashboardStats, getUsers, getStores, createUser, createStore, getUserDetails } from '../controllers/adminController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.use(authorize('ADMIN'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.get('/stores', getStores);
router.post('/users', createUser);
router.post('/stores', createStore);
router.get('/users/:id', getUserDetails);

export default router;