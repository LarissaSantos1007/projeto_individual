import { Pool } from 'pg';
import pool from '../config/database';

export interface Categoria {
  id_categoria?: number;
  nome: string;
  descricao?: string;
}

export class CategoriaModel {
  static async findAll(): Promise<Categoria[]> {
    const result = await pool.query(
      'SELECT id_categoria, nome, descricao FROM categorias ORDER BY nome'
    );
    return result.rows;
  }

  static async findById(id: number): Promise<Categoria | null> {
    const result = await pool.query(
      'SELECT id_categoria, nome, descricao FROM categorias WHERE id_categoria = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  static async findByNome(nome: string): Promise<Categoria | null> {
    const result = await pool.query(
      'SELECT id_categoria, nome, descricao FROM categorias WHERE nome = $1',
      [nome]
    );
    return result.rows[0] || null;
  }

  static async create(categoria: Omit<Categoria, 'id_categoria'>): Promise<Categoria> {
    const { nome, descricao } = categoria;
    const result = await pool.query(
      `INSERT INTO categorias (nome, descricao) 
       VALUES ($1, $2) 
       RETURNING id_categoria, nome, descricao`,
      [nome, descricao]
    );
    return result.rows[0];
  }

  static async update(id: number, categoria: Partial<Categoria>): Promise<Categoria | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    if (categoria.nome !== undefined) {
      fields.push(`nome = $${index}`);
      values.push(categoria.nome);
      index++;
    }
    if (categoria.descricao !== undefined) {
      fields.push(`descricao = $${index}`);
      values.push(categoria.descricao);
      index++;
    }

    if (fields.length === 0) return null;

    values.push(id);
    const result = await pool.query(
      `UPDATE categorias SET ${fields.join(', ')} 
       WHERE id_categoria = $${index} 
       RETURNING id_categoria, nome, descricao`,
      values
    );
    return result.rows[0] || null;
  }

  static async delete(id: number): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM categorias WHERE id_categoria = $1 RETURNING id_categoria',
      [id]
    );
    return result.rowCount ? result.rowCount > 0 : false;
  }

  static async countProdutos(id: number): Promise<number> {
    const result = await pool.query(
      'SELECT COUNT(*) FROM produtos WHERE id_categoria = $1',
      [id]
    );
    return parseInt(result.rows[0].count);
  }
}