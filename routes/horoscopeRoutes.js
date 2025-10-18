import { Router } from 'express';
import { getToday, getHistory } from '../controllers/horoscopeController.js';
import { auth } from '../middleware/authMiddleware.js';
import { apiRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

/**
 * @openapi
 * /api/horoscope/today:
 *   get:
 *     summary: Get today horoscope for the authenticated user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: OK }
 *       401: { description: Unauthorized }
 */
router.get('/today', auth, apiRateLimiter, getToday);

/**
 * @openapi
 * /api/horoscope/history:
 *   get:
 *     summary: Get last 7 days horoscopes for the user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: OK }
 *       401: { description: Unauthorized }
 */
router.get('/history', auth, apiRateLimiter, getHistory);

export default router;
