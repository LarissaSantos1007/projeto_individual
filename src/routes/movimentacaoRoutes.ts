import { Router } from 'express';
import { MovimentacaoController } from '../controller/movimentacaoController';

const router = Router();

router.get('/', MovimentacaoController.getAll);
router.get('/:id', MovimentacaoController.getById);
router.get('/produto/:id_produto', MovimentacaoController.getByProduto);
router.get('/saldo/:id_produto', MovimentacaoController.getSaldo);
router.post('/', MovimentacaoController.create);
router.delete('/:id', MovimentacaoController.delete);

export default router;