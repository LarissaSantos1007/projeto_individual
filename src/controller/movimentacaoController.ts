import { Request, Response } from 'express';
import { MovimentacaoModel } from '../model/movimentacaoModel';
import { ProdutoModel } from '../model/produtoModel';  // ← AGORA FUNCIONA

export class MovimentacaoController {
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const movimentacoes = await MovimentacaoModel.findAll();
      res.status(200).json(movimentacoes);
    } catch (error) {
      console.error('Erro ao listar movimentações:', error);
      res.status(500).json({ message: 'Erro interno ao listar movimentações' });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      if (isNaN(id)) {
        res.status(400).json({ message: 'ID inválido' });
        return;
      }

      const movimentacao = await MovimentacaoModel.findById(id);
      if (!movimentacao) {
        res.status(404).json({ message: 'Movimentação não encontrada' });
        return;
      }

      res.status(200).json(movimentacao);
    } catch (error) {
      console.error('Erro ao buscar movimentação:', error);
      res.status(500).json({ message: 'Erro interno ao buscar movimentação' });
    }
  }

  static async getByProduto(req: Request, res: Response): Promise<void> {
    try {
      const id_produto = parseInt(req.params.id_produto as string);
      if (isNaN(id_produto)) {
        res.status(400).json({ message: 'ID do produto inválido' });
        return;
      }

      const movimentacoes = await MovimentacaoModel.findByProduto(id_produto);
      res.status(200).json(movimentacoes);
    } catch (error) {
      console.error('Erro ao buscar movimentações do produto:', error);
      res.status(500).json({ message: 'Erro interno ao buscar movimentações' });
    }
  }

  static async create(req: Request, res: Response): Promise<void> {
    try {
      const { id_produto, tipo, quantidade, data, observacao, motivo, id_movimentacao_original } = req.body;

      if (!id_produto) {
        res.status(400).json({ message: 'Produto é obrigatório' });
        return;
      }
      if (!tipo || !['ENTRADA', 'RETIRADA'].includes(tipo)) {
        res.status(400).json({ message: 'Tipo deve ser ENTRADA ou RETIRADA' });
        return;
      }
      if (!quantidade || quantidade <= 0) {
        res.status(400).json({ message: 'Quantidade deve ser maior que zero' });
        return;
      }
      if (!motivo || !['COMPRA', 'VENDA', 'USO_INTERNO', 'DEVOLUCAO', 'PERDA', 'AJUSTE'].includes(motivo)) {
        res.status(400).json({ message: 'Motivo inválido' });
        return;
      }

      const produto = await ProdutoModel.findById(id_produto);
      if (!produto) {
        res.status(404).json({ message: 'Produto não encontrado' });
        return;
      }

      if (tipo === 'RETIRADA') {
        const saldo = await MovimentacaoModel.getSaldoProduto(id_produto);
        if (saldo < quantidade) {
          res.status(400).json({ 
            message: `Estoque insuficiente. Disponível: ${saldo}, solicitado: ${quantidade}` 
          });
          return;
        }
      }

      const movimentacao = await MovimentacaoModel.create({
        id_produto,
        tipo,
        quantidade,
        data: data || new Date(),
        observacao,
        motivo,
        id_movimentacao_original
      });

      res.status(201).json(movimentacao);
    } catch (error) {
      console.error('Erro ao criar movimentação:', error);
      res.status(500).json({ message: 'Erro interno ao criar movimentação' });
    }
  }

  static async delete(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      if (isNaN(id)) {
        res.status(400).json({ message: 'ID inválido' });
        return;
      }

      const existing = await MovimentacaoModel.findById(id);
      if (!existing) {
        res.status(404).json({ message: 'Movimentação não encontrada' });
        return;
      }

      await MovimentacaoModel.delete(id);
      res.status(204).send();
    } catch (error) {
      console.error('Erro ao deletar movimentação:', error);
      res.status(500).json({ message: 'Erro interno ao deletar movimentação' });
    }
  }

  static async getSaldo(req: Request, res: Response): Promise<void> {
    try {
      const id_produto = parseInt(req.params.id_produto as string);
      if (isNaN(id_produto)) {
        res.status(400).json({ message: 'ID do produto inválido' });
        return;
      }

      const saldo = await MovimentacaoModel.getSaldoProduto(id_produto);
      res.status(200).json({ id_produto, saldo });
    } catch (error) {
      console.error('Erro ao obter saldo:', error);
      res.status(500).json({ message: 'Erro interno ao obter saldo' });
    }
  }
}