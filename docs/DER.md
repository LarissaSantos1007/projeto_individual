# DER — Controle de Estoque

## Diagrama entidade-relacionamento

```mermaid
erDiagram
    CATEGORIA ||--o{ PRODUTO : classifica
    PRODUTO ||--o{ MOVIMENTACAO : registra
    MOVIMENTACAO ||--o| VENDA : origina
    MOVIMENTACAO o|--o{ MOVIMENTACAO : estorna

    CATEGORIA {
        integer id_categoria PK
        varchar nome UK
        varchar descricao
    }

    PRODUTO {
        integer id_produto PK
        varchar codigo UK
        varchar nome
        varchar descricao
        integer id_categoria FK
        numeric preco_unitario
        integer quantidade_disponivel
        integer quantidade_minima
        varchar status
    }

    MOVIMENTACAO {
        integer id_movimentacao PK
        integer id_produto FK
        varchar tipo
        integer quantidade
        timestamp data
        varchar observacao
        varchar motivo
        integer id_movimentacao_original FK
    }

    VENDA {
        integer id_venda PK
        integer id_movimentacao FK, UK
        numeric preco_unitario_praticado
        integer quantidade
        numeric valor_total
    }
```

## Entidades e regras

### CATEGORIA
- `id_categoria`: chave primária gerada automaticamente.
- `nome`: obrigatório e único.
- `descricao`: opcional.

### PRODUTO
- `id_produto`: chave primária gerada automaticamente.
- `codigo`: obrigatório e único no estoque.
- `id_categoria`: chave estrangeira obrigatória para `categoria`.
- `preco_unitario`: obrigatório e maior que zero.
- `quantidade_disponivel`: saldo atual, nunca negativo; inicia em zero.
- `quantidade_minima`: limite para alerta de reposição; não pode ser negativo.
- `status`: `ATIVO` ou `INATIVO`.

### MOVIMENTACAO
- `id_movimentacao`: chave primária gerada automaticamente.
- `id_produto`: chave estrangeira obrigatória para `produto`.
- `tipo`: somente `ENTRADA` ou `RETIRADA`.
- `quantidade`: obrigatória e maior que zero.
- `data`: obrigatória, com valor padrão para novos registros.
- `motivo`: `COMPRA`, `VENDA`, `USO_INTERNO`, `DEVOLUCAO`, `PERDA` ou `AJUSTE`.
- `id_movimentacao_original`: autorrelacionamento opcional usado para estorno; o registro original deve ser do mesmo produto.
- Uma retirada sem saldo suficiente é rejeitada pela trigger e não altera o estoque.

### VENDA
- `id_venda`: chave primária gerada automaticamente.
- `id_movimentacao`: chave estrangeira única para `movimentacao`, garantindo no máximo uma venda por retirada.
- A movimentação vinculada deve ser uma `RETIRADA` com motivo `VENDA`.
- `valor_total` deve ser exatamente `quantidade × preco_unitario_praticado`.

## Cardinalidades

| Relacionamento | Cardinalidade | Regra |
|---|---:|---|
| Categoria — Produto | 1:N | Uma categoria pode classificar vários produtos; todo produto pertence a uma categoria. |
| Produto — Movimentação | 1:N | Um produto pode ter várias movimentações; toda movimentação pertence a um produto. |
| Movimentação — Venda | 1:0..1 | Uma movimentação pode não ser venda ou originar uma única venda. |
| Movimentação — Estorno | 0..1:N | Uma movimentação pode estornar outra; uma movimentação original pode ter vários estornos. |
