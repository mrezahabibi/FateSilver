import { Router } from 'express';
import { notImplemented } from '../../controllers/notImplemented.js';

const router = Router();

const phase = 'Phase 3 — Products/News backend';

router.get('/', notImplemented(phase));
router.post('/', notImplemented(phase));
router.get('/:id', notImplemented(phase));
router.put('/:id', notImplemented(phase));
router.delete('/:id', notImplemented(phase));

export default router;
