import { Router } from 'express';
import {
  getBrands,
  getBranches,
  getTestimonials,
} from '../controllers/siteController.js';

const router = Router();
router.get('/brands', getBrands);
router.get('/branches', getBranches);
router.get('/testimonials', getTestimonials);
export default router;
