import { Request, Response } from 'express';
import { VendaModel } from '../model/vendaModel';
import { MovimentacaoModel } from '../model/movimentacaoModel';

export class VendaController {
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const vendas = await VendaModel.findAll();
      res.status(200).json(vendas);
    } catch (error) {
      console.error('Erro ao listar vendas:', error);
      res.status(500).json({ message: 'Erro interno ao listar vendas' });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);  // ← CORRIGIDO
      if (isNaN(id)) {
        res.status(400).json({ message: 'ID inválido' });
        return;
      }

      const venda = await VendaModel.findById(id);
      if (!venda) {
        res.status(404).json({ message: 'Venda não encontrada' });
        return;
      }

      res.status(200).json(venda);
    } catch (error) {
      console.error('Erro ao buscar venda:', error);
      res.status(500).json({ message: 'Erro interno ao buscar venda' });
    }
  }

  static async create(req: Request, res: Response): Promise<void> {
    try {
      const { id_movimentacao, preco_unitario_praticado, quantidade, valor_total } = req.body;

      if (!id_movimentacao) {
        res.status(400).json({ message: 'Movimentação é obrigatória' });
        return;
      }
      if (!preco_unitario_praticado || preco_unitario_praticado <= 0) {
        res.status(400).json({ message: 'Preço unitário deve ser maior que zero' });
        return;
      }
      if (!quantidade || quantidade <= 0) {
        res.status(400).json({ message: 'Quantidade deve ser maior que zero' });
        return;
      }

      const movimentacao = await MovimentacaoModel.findById(id_movimentacao);
      if (!movimentacao) {
        res.status(404).json({ message: 'Movimentação não encontrada' });
        return;
      }
      if (movimentacao.tipo !== 'RETIRADA') {
        res.status(400).json({ message: 'A movimentação deve ser uma RETIRADA' });
        return;
      }
      if (movimentacao.motivo !== 'VENDA') {
        res.status(400).json({ message: 'A movimentação deve ter motivo VENDA' });
        return;
      }

      const existing = await VendaModel.findByMovimentacao(id_movimentacao);
      if (existing) {
        res.status(409).json({ message: 'Já existe uma venda para esta movimentação' });
        return;
      }

      const totalCalculado = preco_unitario_praticado * quantidade;
      if (Math.abs(valor_total - totalCalculado) > 0.01) {
        res.status(400).json({ 
          message: `Valor total incorreto. Esperado: ${totalCalculado.toFixed(2)}` 
        });
        return;
      }

      const venda = await VendaModel.create({
        id_movimentacao,
        preco_unitario_praticado,
        quantidade,
        valor_total
      });

      res.status(201).json(venda);
    } catch (error) {
      console.error('Erro ao criar venda:', error);
      res.status(500).json({ message: 'Erro interno ao criar venda' });
    }
  }

  static async delete(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);  // ← CORRIGIDO
      if (isNaN(id)) {
        res.status(400).json({ message: 'ID inválido' });
        return;
      }

      const existing = await VendaModel.findById(id);
      if (!existing) {
        res.status(404).json({ message: 'Venda não encontrada' });
        return;
      }

      await VendaModel.delete(id);
      res.status(204).send();
    } catch (error) {
      console.error('Erro ao deletar venda:', error);
      res.status(500).json({ message: 'Erro interno ao deletar venda' });
    }
  }
}