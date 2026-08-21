-- Entrega 2 - Controle de estoque
-- PostgreSQL

DROP TABLE IF EXISTS venda CASCADE;
DROP TABLE IF EXISTS movimentacao CASCADE;
DROP TABLE IF EXISTS produto CASCADE;
DROP TABLE IF EXISTS categoria CASCADE;

CREATE TABLE categoria (
    id_categoria INTEGER GENERATED ALWAYS AS IDENTITY,
    nome VARCHAR(100) NOT NULL,
    descricao VARCHAR(255),
    CONSTRAINT pk_categoria PRIMARY KEY (id_categoria),
    CONSTRAINT uq_categoria_nome UNIQUE (nome),
    CONSTRAINT ck_categoria_nome_nao_vazio CHECK (BTRIM(nome) <> '')
);

CREATE TABLE produto (
    id_produto INTEGER GENERATED ALWAYS AS IDENTITY,
    codigo VARCHAR(50) NOT NULL,
    nome VARCHAR(100) NOT NULL,
    descricao VARCHAR(255),
    id_categoria INTEGER NOT NULL,
    preco_unitario NUMERIC(10, 2) NOT NULL,
    quantidade_disponivel INTEGER NOT NULL DEFAULT 0,
    quantidade_minima INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'ATIVO',
    CONSTRAINT pk_produto PRIMARY KEY (id_produto),
    CONSTRAINT fk_produto_categoria FOREIGN KEY (id_categoria)
        REFERENCES categoria (id_categoria)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT uq_produto_codigo UNIQUE (codigo),
    CONSTRAINT ck_produto_codigo_nao_vazio CHECK (BTRIM(codigo) <> ''),
    CONSTRAINT ck_produto_nome_nao_vazio CHECK (BTRIM(nome) <> ''),
    CONSTRAINT ck_produto_preco_positivo CHECK (preco_unitario > 0),
    CONSTRAINT ck_produto_estoque_nao_negativo CHECK (quantidade_disponivel >= 0),
    CONSTRAINT ck_produto_estoque_minimo_nao_negativo CHECK (quantidade_minima >= 0),
    CONSTRAINT ck_produto_status CHECK (status IN ('ATIVO', 'INATIVO'))
);

CREATE TABLE movimentacao (
    id_movimentacao INTEGER GENERATED ALWAYS AS IDENTITY,
    id_produto INTEGER NOT NULL,
    tipo VARCHAR(20) NOT NULL,
    quantidade INTEGER NOT NULL,
    data TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    observacao VARCHAR(255) NOT NULL,
    motivo VARCHAR(30),
    id_movimentacao_original INTEGER,
    CONSTRAINT pk_movimentacao PRIMARY KEY (id_movimentacao),
    CONSTRAINT fk_movimentacao_produto FOREIGN KEY (id_produto)
        REFERENCES produto (id_produto)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_movimentacao_original FOREIGN KEY (id_movimentacao_original)
        REFERENCES movimentacao (id_movimentacao)
        ON DELETE RESTRICT,
    CONSTRAINT ck_movimentacao_tipo CHECK (tipo IN ('ENTRADA', 'RETIRADA')),
    CONSTRAINT ck_movimentacao_quantidade_positiva CHECK (quantidade > 0),
    CONSTRAINT ck_movimentacao_observacao_nao_vazia CHECK (BTRIM(observacao) <> ''),
    CONSTRAINT ck_movimentacao_motivo CHECK (
        motivo IS NULL OR motivo IN
        ('COMPRA', 'VENDA', 'USO_INTERNO', 'DEVOLUCAO', 'PERDA', 'AJUSTE')
    ),
    CONSTRAINT ck_movimentacao_original_diferente CHECK (
        id_movimentacao_original IS NULL
        OR id_movimentacao_original <> id_movimentacao
    )
);

CREATE TABLE venda (
    id_venda INTEGER GENERATED ALWAYS AS IDENTITY,
    id_movimentacao INTEGER NOT NULL,
    preco_unitario_praticado NUMERIC(10, 2) NOT NULL,
    quantidade INTEGER NOT NULL,
    valor_total NUMERIC(12, 2) GENERATED ALWAYS AS
        (quantidade * preco_unitario_praticado) STORED,
    CONSTRAINT pk_venda PRIMARY KEY (id_venda),
    CONSTRAINT fk_venda_movimentacao FOREIGN KEY (id_movimentacao)
        REFERENCES movimentacao (id_movimentacao) ON DELETE RESTRICT,
    CONSTRAINT uq_venda_movimentacao UNIQUE (id_movimentacao),
    CONSTRAINT ck_venda_preco_positivo CHECK (preco_unitario_praticado > 0),
    CONSTRAINT ck_venda_quantidade_positiva CHECK (quantidade > 0)
);

CREATE OR REPLACE FUNCTION validar_movimentacao_original()
RETURNS TRIGGER AS $$
DECLARE
    produto_original INTEGER;
BEGIN
    IF NEW.id_movimentacao_original IS NOT NULL THEN
        SELECT id_produto INTO produto_original
        FROM movimentacao
        WHERE id_movimentacao = NEW.id_movimentacao_original;

        IF produto_original <> NEW.id_produto THEN
            RAISE EXCEPTION
                'A movimentação original deve pertencer ao mesmo produto';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_validar_movimentacao_original
BEFORE INSERT OR UPDATE ON movimentacao
FOR EACH ROW EXECUTE FUNCTION validar_movimentacao_original();

-- Uma venda deve estar vinculada a uma retirada com motivo VENDA e à mesma quantidade.
CREATE OR REPLACE FUNCTION validar_venda()
RETURNS TRIGGER AS $$
DECLARE
    movimento movimentacao%ROWTYPE;
BEGIN
    SELECT * INTO movimento FROM movimentacao
    WHERE id_movimentacao = NEW.id_movimentacao;

    IF movimento.tipo <> 'RETIRADA' OR movimento.motivo <> 'VENDA' THEN
        RAISE EXCEPTION
            'A venda deve estar vinculada a uma RETIRADA com motivo VENDA';
    END IF;
    IF movimento.quantidade <> NEW.quantidade THEN
        RAISE EXCEPTION
            'A quantidade da venda deve ser igual à quantidade da movimentação';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_validar_venda
BEFORE INSERT OR UPDATE ON venda
FOR EACH ROW EXECUTE FUNCTION validar_venda();

-- Atualiza o saldo de forma atômica e rejeita retirada sem estoque suficiente.
CREATE OR REPLACE FUNCTION atualizar_estoque()
RETURNS TRIGGER AS $$
DECLARE
    estoque_atual INTEGER;
BEGIN
    SELECT quantidade_disponivel INTO estoque_atual FROM produto
    WHERE id_produto = NEW.id_produto FOR UPDATE;

    IF NEW.tipo = 'ENTRADA' THEN
        UPDATE produto SET quantidade_disponivel = quantidade_disponivel + NEW.quantidade
        WHERE id_produto = NEW.id_produto;
    ELSIF NEW.tipo = 'RETIRADA' THEN
        IF estoque_atual < NEW.quantidade THEN
            RAISE EXCEPTION
                'Estoque insuficiente para o produto %: disponível %, solicitado %',
                NEW.id_produto, estoque_atual, NEW.quantidade;
        END IF;
        UPDATE produto SET quantidade_disponivel = quantidade_disponivel - NEW.quantidade
        WHERE id_produto = NEW.id_produto;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_atualizar_estoque
AFTER INSERT ON movimentacao
FOR EACH ROW EXECUTE FUNCTION atualizar_estoque();

-- =========================
-- Dados de teste
-- =========================
INSERT INTO categoria (nome, descricao) VALUES
    ('Periféricos', 'Produtos periféricos de computador'),
    ('Componentes', 'Componentes de computador'),
    ('Armazenamento', 'Produtos para armazenamento de dados');

-- O saldo inicia em zero e é formado pelo histórico de movimentações.
INSERT INTO produto
    (codigo, nome, descricao, id_categoria, preco_unitario, quantidade_minima)
VALUES
    ('P001', 'Mouse Gamer', 'Mouse para computador', 1, 100.00, 5),
    ('P002', 'Teclado Mecânico', 'Teclado para computador', 1, 200.00, 5),
    ('P003', 'SSD 480GB', 'SSD para computador', 3, 300.00, 3);

INSERT INTO movimentacao
    (id_produto, tipo, quantidade, data, observacao, motivo)
VALUES
    (1, 'ENTRADA', 10, '2026-08-12 09:00:00', 'Compra inicial de mouses', 'COMPRA'),
    (2, 'ENTRADA', 4, '2026-08-12 09:10:00', 'Compra inicial de teclados', 'COMPRA'),
    (3, 'ENTRADA', 8, '2026-08-12 09:20:00', 'Compra inicial de SSDs', 'COMPRA');

INSERT INTO movimentacao
    (id_produto, tipo, quantidade, data, observacao, motivo)
VALUES
    (1, 'RETIRADA', 2, '2026-08-12 11:00:00', 'Venda de mouse', 'VENDA');

INSERT INTO venda (id_movimentacao, preco_unitario_praticado, quantidade)
VALUES (4, 100.00, 2);

-- Retirada válida que deixa o produto no estoque mínimo.
INSERT INTO movimentacao
    (id_produto, tipo, quantidade, data, observacao, motivo)
VALUES
    (2, 'RETIRADA', 1, '2026-08-12 12:00:00', 'Uso interno', 'USO_INTERNO');

-- Tentativa inválida: a exceção é capturada para o script continuar;
-- portanto, a retirada não entra no histórico nem altera o saldo.
DO $$
BEGIN
    BEGIN
        INSERT INTO movimentacao
            (id_produto, tipo, quantidade, data, observacao, motivo)
        VALUES
            (2, 'RETIRADA', 10, '2026-08-12 13:00:00',
             'Tentativa acima do estoque disponível', 'VENDA');
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE 'Teste aprovado — retirada rejeitada: %', SQLERRM;
    END;
END;
$$;

-- Produtos no estoque mínimo ou abaixo dele.
SELECT id_produto, codigo, nome, quantidade_disponivel, quantidade_minima
FROM produto
WHERE quantidade_disponivel <= quantidade_minima
ORDER BY id_produto;

-- Histórico completo de movimentações.
SELECT m.id_movimentacao, p.codigo, p.nome, m.tipo, m.quantidade,
       m.data, m.motivo, m.observacao
FROM movimentacao AS m
JOIN produto AS p ON p.id_produto = m.id_produto
ORDER BY m.data DESC, m.id_movimentacao DESC;

-- Valor atual por produto e valor total do estoque.
SELECT id_produto, codigo, nome, quantidade_disponivel, preco_unitario,
       quantidade_disponivel * preco_unitario AS valor_estoque
FROM produto ORDER BY id_produto;

SELECT SUM(quantidade_disponivel * preco_unitario) AS valor_total_estoque
FROM produto;