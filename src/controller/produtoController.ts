import { NextFunction, Request, Response } from 'express';
import * as produtoModel from '../model/produtoModel';

function validarProduto(body: any): string | null {
  const obrigatorios = ['codigo', 'nome', 'idCategoria', 'precoUnitario'];
  const faltando = obrigatorios.filter((campo) => body[campo] === undefined || body[campo] === null);
  if (faltando.length) return `Campos obrigatórios: ${faltando.join(', ')}`;
  if (typeof body.codigo !== 'string' || !body.codigo.trim()) return 'codigo deve ser um texto não vazio';
  if (typeof body.nome !== 'string' || !body.nome.trim()) return 'nome deve ser um texto não vazio';
  if (!Number.isInteger(body.idCategoria) || body.idCategoria <= 0) return 'idCategoria deve ser um inteiro positivo';
  if (typeof body.precoUnitario !== 'number' || body.precoUnitario <= 0) return 'precoUnitario deve ser maior que zero';
  if (body.quantidadeMinima !== undefined && (!Number.isInteger(body.quantidadeMinima) || body.quantidadeMinima < 0)) return 'quantidadeMinima inválida';
  if (body.status !== undefined && !['ATIVO', 'INATIVO'].includes(body.status)) return 'status deve ser ATIVO ou INATIVO';
  return null;
}

function idValido(id: string): boolean { return /^\d+$/.test(id) && Number(id) > 0; }

export async function listar(req: Request, res: Response, next: NextFunction) {
  try { return res.json(await produtoModel.listar()); } catch (error) { return next(error); }
}

export async function listarEstoqueMinimo(req: Request, res: Response, next: NextFunction) {
  try { return res.json(await produtoModel.listarEstoqueMinimo()); } catch (error) { return next(error); }
}

export async function buscarPorId(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (typeof id !== 'string' || !idValido(id)) return res.status(400).json({ erro: 'ID inválido' });
    const produto = await produtoModel.buscarPorId(Number(id));
    if (!produto) return res.status(404).json({ erro: 'Produto não encontrado' });
    return res.json(produto);
  } catch (error) { return next(error); }
}

export async function criar(req: Request, res: Response, next: NextFunction) {
  try {
    const erro = validarProduto(req.body);
    if (erro) return res.status(400).json({ erro });
    return res.status(201).json(await produtoModel.criar(req.body));
  } catch (error: any) {
    if (error.code === '23505') return res.status(409).json({ erro: 'Código já cadastrado' });
    if (error.code === '23503') return res.status(400).json({ erro: 'Categoria não encontrada' });
    return next(error);
  }
}

export async function atualizar(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (typeof id !== 'string' || !idValido(id)) return res.status(400).json({ erro: 'ID inválido' });
    const erro = validarProduto(req.body);
    if (erro) return res.status(400).json({ erro });
    const produto = await produtoModel.atualizar(Number(id), req.body);
    if (!produto) return res.status(404).json({ erro: 'Produto não encontrado' });
    return res.json(produto);
  } catch (error: any) {
    if (error.code === '23505') return res.status(409).json({ erro: 'Código já cadastrado' });
    if (error.code === '23503') return res.status(400).json({ erro: 'Categoria não encontrada' });
    return next(error);
  }
}

export async function remover(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (typeof id !== 'string' || !idValido(id)) return res.status(400).json({ erro: 'ID inválido' });
    if (!await produtoModel.remover(Number(id))) return res.status(404).json({ erro: 'Produto não encontrado' });
    return res.status(204).send();
  } catch (error: any) {
    if (error.code === '23503') return res.status(409).json({ erro: 'Produto possui movimentações e não pode ser removido' });
    return next(error);
  }
}
