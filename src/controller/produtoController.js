const produtoModel = require('../model/produtoModel');

function validarProduto(body, parcial = false) {
  const obrigatorios = ['codigo', 'nome', 'idCategoria', 'precoUnitario'];
  if (!parcial) {
    const faltando = obrigatorios.filter((campo) => body[campo] === undefined || body[campo] === null);
    if (faltando.length) return `Campos obrigatórios: ${faltando.join(', ')}`;
  }

  if (body.codigo !== undefined && (typeof body.codigo !== 'string' || !body.codigo.trim())) {
    return 'codigo deve ser um texto não vazio';
  }
  if (body.nome !== undefined && (typeof body.nome !== 'string' || !body.nome.trim())) {
    return 'nome deve ser um texto não vazio';
  }
  if (body.idCategoria !== undefined && (!Number.isInteger(body.idCategoria) || body.idCategoria <= 0)) {
    return 'idCategoria deve ser um inteiro positivo';
  }
  if (body.precoUnitario !== undefined && (typeof body.precoUnitario !== 'number' || body.precoUnitario <= 0)) {
    return 'precoUnitario deve ser um número maior que zero';
  }
  if (body.quantidadeMinima !== undefined && (!Number.isInteger(body.quantidadeMinima) || body.quantidadeMinima < 0)) {
    return 'quantidadeMinima deve ser um inteiro maior ou igual a zero';
  }
  if (body.status !== undefined && !['ATIVO', 'INATIVO'].includes(body.status)) {
    return 'status deve ser ATIVO ou INATIVO';
  }
  return null;
}

function idValido(id) {
  return /^\d+$/.test(id) && Number(id) > 0;
}

async function listar(req, res, next) {
  try {
    res.json(await produtoModel.listar());
  } catch (error) {
    next(error);
  }
}

async function buscarPorId(req, res, next) {
  try {
    if (!idValido(req.params.id)) return res.status(400).json({ erro: 'ID inválido' });
    const produto = await produtoModel.buscarPorId(Number(req.params.id));
    if (!produto) return res.status(404).json({ erro: 'Produto não encontrado' });
    return res.json(produto);
  } catch (error) {
    return next(error);
  }
}

async function criar(req, res, next) {
  try {
    const erro = validarProduto(req.body);
    if (erro) return res.status(400).json({ erro });
    const produto = await produtoModel.criar(req.body);
    return res.status(201).json(produto);
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ erro: 'Código do produto já cadastrado' });
    if (error.code === '23503') return res.status(400).json({ erro: 'Categoria não encontrada' });
    return next(error);
  }
}

async function atualizar(req, res, next) {
  try {
    if (!idValido(req.params.id)) return res.status(400).json({ erro: 'ID inválido' });
    const erro = validarProduto(req.body);
    if (erro) return res.status(400).json({ erro });
    const produto = await produtoModel.atualizar(Number(req.params.id), req.body);
    if (!produto) return res.status(404).json({ erro: 'Produto não encontrado' });
    return res.json(produto);
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ erro: 'Código do produto já cadastrado' });
    if (error.code === '23503') return res.status(400).json({ erro: 'Categoria não encontrada' });
    return next(error);
  }
}

async function remover(req, res, next) {
  try {
    if (!idValido(req.params.id)) return res.status(400).json({ erro: 'ID inválido' });
    const removido = await produtoModel.remover(Number(req.params.id));
    if (!removido) return res.status(404).json({ erro: 'Produto não encontrado' });
    return res.status(204).send();
  } catch (error) {
    if (error.code === '23503') return res.status(409).json({ erro: 'Produto possui movimentações e não pode ser removido' });
    return next(error);
  }
}

module.exports = { listar, buscarPorId, criar, atualizar, remover };
