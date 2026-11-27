import { Router } from 'express';
import {
  getSiteSettings,
  getBrands,
  getBranches,
  getTestimonials,
} from '../controllers/siteController.js';

const router = Router();
router.get('/site-settings', getSiteSettings);
router.get('/brands', getBrands);
router.get('/branches', getBranches);
router.get('/testimonials', getTestimonials);
export default router;
