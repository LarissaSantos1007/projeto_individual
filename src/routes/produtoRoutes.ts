import { Router } from 'express';
import * as controller from '../controller/produtoController';

const router = Router();
router.get('/', controller.listar);
router.get('/estoque-minimo', controller.listarEstoqueMinimo);
router.get('/:id', controller.buscarPorId);
router.post('/', controller.criar);
router.put('/:id', controller.atualizar);
router.delete('/:id', controller.remover);

export default router;
