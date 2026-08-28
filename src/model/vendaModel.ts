import { Pool } from 'pg';
import pool from '../config/database';

export interface Venda {
  id_venda?: number;
  id_movimentacao: number;
  preco_unitario_praticado: number;
  quantidade: number;
  valor_total: number;
}

export class VendaModel {
  static async findAll(): Promise<Venda[]> {
    const result = await pool.query(
      `SELECT v.*, m.tipo, m.data, p.nome as produto_nome 
       FROM vendas v 
       JOIN movimentacoes m ON v.id_movimentacao = m.id_movimentacao 
       JOIN produtos p ON m.id_produto = p.id_produto 
       ORDER BY v.id_venda DESC`
    );
    return result.rows;
  }

  static async findById(id: number): Promise<Venda | null> {
    const result = await pool.query(
      `SELECT v.*, m.tipo, m.data, p.nome as produto_nome 
       FROM vendas v 
       JOIN movimentacoes m ON v.id_movimentacao = m.id_movimentacao 
       JOIN produtos p ON m.id_produto = p.id_produto 
       WHERE v.id_venda = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  static async findByMovimentacao(id_movimentacao: number): Promise<Venda | null> {
    const result = await pool.query(
      'SELECT * FROM vendas WHERE id_movimentacao = $1',
      [id_movimentacao]
    );
    return result.rows[0] || null;
  }

  static async create(venda: Omit<Venda, 'id_venda'>): Promise<Venda> {
    const { id_movimentacao, preco_unitario_praticado, quantidade, valor_total } = venda;
    const result = await pool.query(
      `INSERT INTO vendas 
       (id_movimentacao, preco_unitario_praticado, quantidade, valor_total) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [id_movimentacao, preco_unitario_praticado, quantidade, valor_total]
    );
    return result.rows[0];
  }

  static async delete(id: number): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM vendas WHERE id_venda = $1 RETURNING id_venda',
      [id]
    );
    return result.rowCount ? result.rowCount > 0 : false;
  }
}