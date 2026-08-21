const db = require('../config/database');

async function listar() {
  const { rows } = await db.query(`
    SELECT id_produto, codigo, nome, descricao, id_categoria,
           preco_unitario, quantidade_disponivel, quantidade_minima, status
    FROM produto
    ORDER BY id_produto
  `);
  return rows;
}

async function buscarPorId(id) {
  const { rows } = await db.query(
    'SELECT * FROM produto WHERE id_produto = $1',
    [id],
  );
  return rows[0] || null;
}

async function criar(produto) {
  const { codigo, nome, descricao, idCategoria, precoUnitario, quantidadeMinima, status } = produto;
  const { rows } = await db.query(
    `INSERT INTO produto
      (codigo, nome, descricao, id_categoria, preco_unitario, quantidade_minima, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [codigo, nome, descricao || null, idCategoria, precoUnitario, quantidadeMinima ?? 0, status || 'ATIVO'],
  );
  return rows[0];
}

async function atualizar(id, produto) {
  const { codigo, nome, descricao, idCategoria, precoUnitario, quantidadeMinima, status } = produto;
  const { rows } = await db.query(
    `UPDATE produto
     SET codigo = $1, nome = $2, descricao = $3, id_categoria = $4,
         preco_unitario = $5, quantidade_minima = $6, status = $7
     WHERE id_produto = $8
     RETURNING *`,
    [codigo, nome, descricao || null, idCategoria, precoUnitario, quantidadeMinima, status],
  );
  return rows[0] || null;
}

async function remover(id) {
  const result = await db.query(
    'DELETE FROM produto WHERE id_produto = $1',
    [id],
  );
  return result.rowCount > 0;
}

module.exports = { listar, buscarPorId, criar, atualizar, remover };
