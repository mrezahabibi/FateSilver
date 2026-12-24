import { Router } from 'express';
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  setActive,
  setPublished,
  setSchedule,
} from '../controllers/products.controller.js';

const router = Router();

router.get('/', listProducts);
router.post('/', createProduct);

router.get('/:id', getProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

router.patch('/:id/active', setActive);
router.patch('/:id/published', setPublished);
router.patch('/:id/schedule', setSchedule);

export default router;
