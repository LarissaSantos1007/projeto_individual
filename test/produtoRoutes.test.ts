import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import app from '../src/app';

describe('Rotas de Produto', () => {
  it('GET /health deve confirmar que a API está disponível', async () => {
    const response = await request(app).get('/health');

    assert.equal(response.status, 200);
    assert.deepEqual(response.body, { status: 'ok' });
  });

  it('GET /produtos/:id deve rejeitar ID inválido', async () => {
    const response = await request(app).get('/produtos/abc');

    assert.equal(response.status, 400);
    assert.equal(response.body.erro, 'ID inválido');
  });

  it('POST /produtos deve rejeitar dados obrigatórios ausentes', async () => {
    const response = await request(app)
      .post('/produtos')
      .send({ nome: 'Produto sem dados completos' });

    assert.equal(response.status, 400);
    assert.match(response.body.erro, /Campos obrigatórios/);
  });

  it('POST /produtos deve rejeitar preço inválido', async () => {
    const response = await request(app)
      .post('/produtos')
      .send({
        codigo: 'TESTE-001',
        nome: 'Produto inválido',
        idCategoria: 1,
        precoUnitario: 0,
      });

    assert.equal(response.status, 400);
    assert.equal(response.body.erro, 'precoUnitario deve ser maior que zero');
  });
});
