import { Request, Response } from 'express';
import { CategoriaModel } from '../model/categoriaModel';

export class CategoriaController {
  static async getAll(req: Request, res: Response): Promise<void> {
    try {
      const categorias = await CategoriaModel.findAll();
      res.status(200).json(categorias);
    } catch (error) {
      console.error('Erro ao listar categorias:', error);
      res.status(500).json({ message: 'Erro interno ao listar categorias' });
    }
  }

  static async getById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);  // ← CORRIGIDO
      if (isNaN(id)) {
        res.status(400).json({ message: 'ID inválido' });
        return;
      }

      const categoria = await CategoriaModel.findById(id);
      if (!categoria) {
        res.status(404).json({ message: 'Categoria não encontrada' });
        return;
      }

      res.status(200).json(categoria);
    } catch (error) {
      console.error('Erro ao buscar categoria:', error);
      res.status(500).json({ message: 'Erro interno ao buscar categoria' });
    }
  }

  static async create(req: Request, res: Response): Promise<void> {
    try {
      const { nome, descricao } = req.body;

      if (!nome || nome.trim().length === 0) {
        res.status(400).json({ message: 'Nome da categoria é obrigatório' });
        return;
      }

      if (nome.length < 3 || nome.length > 50) {
        res.status(400).json({ message: 'Nome deve ter entre 3 e 50 caracteres' });
        return;
      }

      const existing = await CategoriaModel.findByNome(nome);
      if (existing) {
        res.status(409).json({ message: 'Categoria com este nome já existe' });
        return;
      }

      const categoria = await CategoriaModel.create({ nome, descricao });
      res.status(201).json(categoria);
    } catch (error) {
      console.error('Erro ao criar categoria:', error);
      res.status(500).json({ message: 'Erro interno ao criar categoria' });
    }
  }

  static async update(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);  // ← CORRIGIDO
      if (isNaN(id)) {
        res.status(400).json({ message: 'ID inválido' });
        return;
      }

      const { nome, descricao } = req.body;

      const existing = await CategoriaModel.findById(id);
      if (!existing) {
        res.status(404).json({ message: 'Categoria não encontrada' });
        return;
      }

      if (nome !== undefined) {
        if (nome.trim().length === 0) {
          res.status(400).json({ message: 'Nome não pode ser vazio' });
          return;
        }
        if (nome.length < 3 || nome.length > 50) {
          res.status(400).json({ message: 'Nome deve ter entre 3 e 50 caracteres' });
          return;
        }
        const nomeExistente = await CategoriaModel.findByNome(nome);
        if (nomeExistente && nomeExistente.id_categoria !== id) {
          res.status(409).json({ message: 'Categoria com este nome já existe' });
          return;
        }
      }

      const categoriaAtualizada = await CategoriaModel.update(id, { nome, descricao });
      res.status(200).json(categoriaAtualizada);
    } catch (error) {
      console.error('Erro ao atualizar categoria:', error);
      res.status(500).json({ message: 'Erro interno ao atualizar categoria' });
    }
  }

  static async delete(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);  // ← CORRIGIDO
      if (isNaN(id)) {
        res.status(400).json({ message: 'ID inválido' });
        return;
      }

      const existing = await CategoriaModel.findById(id);
      if (!existing) {
        res.status(404).json({ message: 'Categoria não encontrada' });
        return;
      }

      const count = await CategoriaModel.countProdutos(id);
      if (count > 0) {
        res.status(409).json({ 
          message: `Não é possível excluir. Vinculada a ${count} produto(s).` 
        });
        return;
      }

      await CategoriaModel.delete(id);
      res.status(204).send();
    } catch (error) {
      console.error('Erro ao deletar categoria:', error);
      res.status(500).json({ message: 'Erro interno ao deletar categoria' });
    }
  }
}