// src/routes/wishlistRoutes.js
import express from 'express';
import {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
} from '../controllers/wishlistController.js';

const router = express.Router();

router.get('/:userId', getWishlist); // GET wishlist for a user
router.post('/', addToWishlist); // POST { userId, productId }
router.delete('/', removeFromWishlist); // DELETE { userId, productId }
router.delete('/clear/:userId', clearWishlist); // DELETE all for user

export default router;
