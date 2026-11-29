-- =====================================================================
-- Oficina OS - Script de criação das tabelas (PostgreSQL)
-- Execute ANTES do seed.sql:
--   psql -U postgres -d oficina_os -f database/schema.sql
-- ATENÇÃO: o script apaga e recria as tabelas (dados existentes são perdidos).
-- =====================================================================

DROP TABLE IF EXISTS itens_os CASCADE;
DROP TABLE IF EXISTS ordens_servico CASCADE;
DROP TABLE IF EXISTS servicos CASCADE;
DROP TABLE IF EXISTS veiculos CASCADE;
DROP TABLE IF EXISTS clientes CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;

-- ---------------------------------------------------------------------
-- Usuários do sistema (login). O mecânico é um usuário com perfil 'mecanico'.
-- ---------------------------------------------------------------------
CREATE TABLE usuarios (
    id          SERIAL       PRIMARY KEY,
    nome        VARCHAR(100) NOT NULL,
    email       VARCHAR(120) NOT NULL UNIQUE,
    senha_hash  VARCHAR(100) NOT NULL,                -- hash bcrypt, nunca a senha
    perfil      VARCHAR(20)  NOT NULL
                CHECK (perfil IN ('admin', 'mecanico')),
    ativo       BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em   TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- Clientes da oficina
-- ---------------------------------------------------------------------
CREATE TABLE clientes (
    id          SERIAL       PRIMARY KEY,
    nome        VARCHAR(100) NOT NULL,
    cpf         CHAR(11)     NOT NULL UNIQUE,         -- somente dígitos
    telefone    VARCHAR(15),                          -- somente dígitos
    email       VARCHAR(120),
    criado_em   TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- Veículos (cada veículo pertence a um cliente)
-- ---------------------------------------------------------------------
CREATE TABLE veiculos (
    id          SERIAL       PRIMARY KEY,
    placa       VARCHAR(7)   NOT NULL UNIQUE,         -- ABC1234 ou ABC1D23, sem hífen
    marca       VARCHAR(50)  NOT NULL,
    modelo      VARCHAR(60)  NOT NULL,
    ano         SMALLINT     NOT NULL
                CHECK (ano BETWEEN 1950 AND 2100),
    cliente_id  INTEGER      NOT NULL
                REFERENCES clientes(id) ON DELETE RESTRICT,
    criado_em   TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- Catálogo de serviços oferecidos
-- ---------------------------------------------------------------------
CREATE TABLE servicos (
    id            SERIAL        PRIMARY KEY,
    nome          VARCHAR(80)   NOT NULL UNIQUE,
    descricao     TEXT,
    valor_padrao  NUMERIC(10,2) NOT NULL CHECK (valor_padrao >= 0),
    ativo         BOOLEAN       NOT NULL DEFAULT TRUE
);

-- ---------------------------------------------------------------------
-- Ordens de serviço
-- ---------------------------------------------------------------------
CREATE TABLE ordens_servico (
    id              SERIAL        PRIMARY KEY,
    veiculo_id      INTEGER       NOT NULL
                    REFERENCES veiculos(id) ON DELETE RESTRICT,
    responsavel_id  INTEGER
                    REFERENCES usuarios(id) ON DELETE SET NULL,
    status          VARCHAR(20)   NOT NULL DEFAULT 'ABERTA'
                    CHECK (status IN ('ABERTA', 'EM_ANDAMENTO', 'CONCLUIDA', 'CANCELADA')),
    data_abertura   TIMESTAMP     NOT NULL DEFAULT NOW(),
    data_conclusao  TIMESTAMP,
    observacoes     TEXT,
    valor_total     NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (valor_total >= 0),
    CHECK (data_conclusao IS NULL OR data_conclusao >= data_abertura)
);

-- ---------------------------------------------------------------------
-- Itens da OS (relação N:N entre ordens_servico e servicos)
-- O valor é copiado do serviço no momento da OS (pode ter desconto).
-- ---------------------------------------------------------------------
CREATE TABLE itens_os (
    id          SERIAL        PRIMARY KEY,
    ordem_id    INTEGER       NOT NULL
                REFERENCES ordens_servico(id) ON DELETE CASCADE,
    servico_id  INTEGER       NOT NULL
                REFERENCES servicos(id) ON DELETE RESTRICT,
    valor       NUMERIC(10,2) NOT NULL CHECK (valor >= 0)
);

-- Índices para os filtros mais usados
CREATE INDEX idx_veiculos_cliente     ON veiculos (cliente_id);
CREATE INDEX idx_ordens_status        ON ordens_servico (status);
CREATE INDEX idx_ordens_responsavel   ON ordens_servico (responsavel_id);
CREATE INDEX idx_ordens_data_abertura ON ordens_servico (data_abertura);
CREATE INDEX idx_itens_ordem          ON itens_os (ordem_id);
CREATE INDEX idx_itens_servico        ON itens_os (servico_id);
