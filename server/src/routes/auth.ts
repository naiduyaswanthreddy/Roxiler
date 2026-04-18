import { Router } from 'express';
import { register, login, logout, getCurrentUser, updatePassword } from '../controllers/authController';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', getCurrentUser);
router.post('/reset-password', updatePassword);

export default router;