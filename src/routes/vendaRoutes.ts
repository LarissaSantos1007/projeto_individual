import { Router } from 'express';
import { VendaController } from '../controller/vendaController';

const router = Router();

router.get('/', VendaController.getAll);
router.get('/:id', VendaController.getById);
router.post('/', VendaController.create);
router.delete('/:id', VendaController.delete);

export default router;