import { Pool } from 'pg';
import pool from '../config/database';

export interface Produto {
  id_produto?: number;
  codigo: string;
  nome: string;
  descricao?: string;
  id_categoria: number;
  preco_unitario: number;
  quantidade_disponivel: number;
  quantidade_minima: number;
  status: 'ATIVO' | 'INATIVO';
}

export class ProdutoModel {  // ← TEM QUE TER 'export class'
  static async findAll(): Promise<Produto[]> {
    const result = await pool.query(
      `SELECT p.*, c.nome as categoria_nome 
       FROM produtos p 
       JOIN categorias c ON p.id_categoria = c.id_categoria 
       ORDER BY p.nome`
    );
    return result.rows;
  }

  static async findById(id: number): Promise<Produto | null> {
    const result = await pool.query(
      `SELECT p.*, c.nome as categoria_nome 
       FROM produtos p 
       JOIN categorias c ON p.id_categoria = c.id_categoria 
       WHERE p.id_produto = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  static async create(produto: Omit<Produto, 'id_produto'>): Promise<Produto> {
    const { codigo, nome, descricao, id_categoria, preco_unitario, quantidade_disponivel, quantidade_minima, status } = produto;
    const result = await pool.query(
      `INSERT INTO produtos 
       (codigo, nome, descricao, id_categoria, preco_unitario, quantidade_disponivel, quantidade_minima, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING *`,
      [codigo, nome, descricao, id_categoria, preco_unitario, quantidade_disponivel, quantidade_minima, status]
    );
    return result.rows[0];
  }

  static async update(id: number, produto: Partial<Produto>): Promise<Produto | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    if (produto.codigo !== undefined) {
      fields.push(`codigo = $${index}`);
      values.push(produto.codigo);
      index++;
    }
    if (produto.nome !== undefined) {
      fields.push(`nome = $${index}`);
      values.push(produto.nome);
      index++;
    }
    if (produto.descricao !== undefined) {
      fields.push(`descricao = $${index}`);
      values.push(produto.descricao);
      index++;
    }
    if (produto.id_categoria !== undefined) {
      fields.push(`id_categoria = $${index}`);
      values.push(produto.id_categoria);
      index++;
    }
    if (produto.preco_unitario !== undefined) {
      fields.push(`preco_unitario = $${index}`);
      values.push(produto.preco_unitario);
      index++;
    }
    if (produto.quantidade_disponivel !== undefined) {
      fields.push(`quantidade_disponivel = $${index}`);
      values.push(produto.quantidade_disponivel);
      index++;
    }
    if (produto.quantidade_minima !== undefined) {
      fields.push(`quantidade_minima = $${index}`);
      values.push(produto.quantidade_minima);
      index++;
    }
    if (produto.status !== undefined) {
      fields.push(`status = $${index}`);
      values.push(produto.status);
      index++;
    }

    if (fields.length === 0) return null;

    values.push(id);
    const result = await pool.query(
      `UPDATE produtos SET ${fields.join(', ')} 
       WHERE id_produto = $${index} 
       RETURNING *`,
      values
    );
    return result.rows[0] || null;
  }

  static async delete(id: number): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM produtos WHERE id_produto = $1 RETURNING id_produto',
      [id]
    );
    return result.rowCount ? result.rowCount > 0 : false;
  }

  static async findByCodigo(codigo: string): Promise<Produto | null> {
    const result = await pool.query(
      'SELECT * FROM produtos WHERE codigo = $1',
      [codigo]
    );
    return result.rows[0] || null;
  }

  static async findByCategoria(id_categoria: number): Promise<Produto[]> {
    const result = await pool.query(
      'SELECT * FROM produtos WHERE id_categoria = $1 ORDER BY nome',
      [id_categoria]
    );
    return result.rows;
  }

  static async findAtivos(): Promise<Produto[]> {
    const result = await pool.query(
      'SELECT * FROM produtos WHERE status = $1 ORDER BY nome',
      ['ATIVO']
    );
    return result.rows;
  }
}