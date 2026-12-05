-- =============================================================
-- Oficina OS - Script de criação das tabelas (PostgreSQL)
-- Execute com:  psql -U postgres -d oficina_os -f database/schema.sql
-- =============================================================

-- Remove as tabelas na ordem inversa das dependências (permite reexecutar o script)
DROP TABLE IF EXISTS ordens_servico;
DROP TABLE IF EXISTS veiculos;
DROP TABLE IF EXISTS servicos;
DROP TABLE IF EXISTS clientes;
DROP TABLE IF EXISTS usuarios;

-- -------------------------------------------------------------
-- Usuários do sistema (login e perfil de acesso)
-- -------------------------------------------------------------
CREATE TABLE usuarios (
    id          SERIAL PRIMARY KEY,
    nome        VARCHAR(100) NOT NULL,
    email       VARCHAR(120) NOT NULL UNIQUE,
    senha_hash  VARCHAR(100) NOT NULL,            -- hash bcrypt, nunca a senha pura
    perfil      VARCHAR(20)  NOT NULL CHECK (perfil IN ('admin', 'mecanico')),
    ativo       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- Clientes da oficina
-- -------------------------------------------------------------
CREATE TABLE clientes (
    id          SERIAL PRIMARY KEY,
    nome        VARCHAR(100) NOT NULL,
    cpf         CHAR(11)     NOT NULL UNIQUE,      -- somente dígitos
    telefone    VARCHAR(11)  NOT NULL,             -- somente dígitos (DDD + número)
    email       VARCHAR(120),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- Veículos (cada veículo pertence a um cliente)
-- -------------------------------------------------------------
CREATE TABLE veiculos (
    id          SERIAL PRIMARY KEY,
    placa       CHAR(7)      NOT NULL UNIQUE,      -- ABC1234 ou Mercosul ABC1D23
    marca       VARCHAR(50)  NOT NULL,
    modelo      VARCHAR(60)  NOT NULL,
    ano         SMALLINT     NOT NULL CHECK (ano BETWEEN 1950 AND 2100),
    cliente_id  INTEGER      NOT NULL REFERENCES clientes (id) ON DELETE RESTRICT,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_veiculos_cliente ON veiculos (cliente_id);

-- -------------------------------------------------------------
-- Catálogo de serviços (troca de óleo, alinhamento, ...)
-- -------------------------------------------------------------
CREATE TABLE servicos (
    id          SERIAL PRIMARY KEY,
    nome        VARCHAR(80)   NOT NULL UNIQUE,
    descricao   VARCHAR(255),
    preco_base  NUMERIC(10,2) NOT NULL CHECK (preco_base >= 0),
    ativo       BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- Ordens de serviço
-- -------------------------------------------------------------
CREATE TABLE ordens_servico (
    id              SERIAL PRIMARY KEY,
    veiculo_id      INTEGER       NOT NULL REFERENCES veiculos (id) ON DELETE RESTRICT,
    servico_id      INTEGER       NOT NULL REFERENCES servicos (id) ON DELETE RESTRICT,
    mecanico_id     INTEGER       NOT NULL REFERENCES usuarios (id) ON DELETE RESTRICT,
    data_abertura   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    data_previsao   DATE,
    data_conclusao  TIMESTAMPTZ,
    status          VARCHAR(20)   NOT NULL DEFAULT 'aberta'
                    CHECK (status IN ('aberta', 'em_andamento', 'concluida', 'cancelada')),
    observacoes     TEXT,
    valor           NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (valor >= 0),
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ordens_veiculo  ON ordens_servico (veiculo_id);
CREATE INDEX idx_ordens_servico  ON ordens_servico (servico_id);
CREATE INDEX idx_ordens_mecanico ON ordens_servico (mecanico_id);
CREATE INDEX idx_ordens_status   ON ordens_servico (status);
