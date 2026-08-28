import { Pool } from 'pg';
import pool from '../config/database';

export interface Movimentacao {
  id_movimentacao?: number;
  id_produto: number;
  tipo: 'ENTRADA' | 'RETIRADA';
  quantidade: number;
  data: Date;
  observacao?: string;
  motivo: 'COMPRA' | 'VENDA' | 'USO_INTERNO' | 'DEVOLUCAO' | 'PERDA' | 'AJUSTE';
  id_movimentacao_original?: number;
}

export class MovimentacaoModel {
  static async findAll(): Promise<Movimentacao[]> {
    const result = await pool.query(
      `SELECT m.*, p.nome as produto_nome 
       FROM movimentacoes m 
       JOIN produtos p ON m.id_produto = p.id_produto 
       ORDER BY m.data DESC`
    );
    return result.rows;
  }

  static async findById(id: number): Promise<Movimentacao | null> {
    const result = await pool.query(
      `SELECT m.*, p.nome as produto_nome 
       FROM movimentacoes m 
       JOIN produtos p ON m.id_produto = p.id_produto 
       WHERE m.id_movimentacao = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  static async findByProduto(id_produto: number): Promise<Movimentacao[]> {
    const result = await pool.query(
      `SELECT m.*, p.nome as produto_nome 
       FROM movimentacoes m 
       JOIN produtos p ON m.id_produto = p.id_produto 
       WHERE m.id_produto = $1 
       ORDER BY m.data DESC`,
      [id_produto]
    );
    return result.rows;
  }

  static async create(movimentacao: Omit<Movimentacao, 'id_movimentacao'>): Promise<Movimentacao> {
    const { id_produto, tipo, quantidade, data, observacao, motivo, id_movimentacao_original } = movimentacao;
    
    const result = await pool.query(
      `INSERT INTO movimentacoes 
       (id_produto, tipo, quantidade, data, observacao, motivo, id_movimentacao_original) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING *`,
      [id_produto, tipo, quantidade, data, observacao, motivo, id_movimentacao_original || null]
    );
    return result.rows[0];
  }

  static async getSaldoProduto(id_produto: number): Promise<number> {
    const result = await pool.query(
      `SELECT 
        COALESCE(SUM(CASE WHEN tipo = 'ENTRADA' THEN quantidade ELSE 0 END), 0) - 
        COALESCE(SUM(CASE WHEN tipo = 'RETIRADA' THEN quantidade ELSE 0 END), 0) as saldo
       FROM movimentacoes 
       WHERE id_produto = $1`,
      [id_produto]
    );
    return parseInt(result.rows[0].saldo) || 0;
  }

  static async delete(id: number): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM movimentacoes WHERE id_movimentacao = $1 RETURNING id_movimentacao',
      [id]
    );
    return result.rowCount ? result.rowCount > 0 : false;
  }
}