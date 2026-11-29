-- =====================================================================
-- Oficina OS - Dados iniciais para teste (PostgreSQL)
-- Execute DEPOIS do schema.sql:
--   psql -U postgres -d oficina_os -f database/seed.sql
--
-- Usuários de teste:
--   admin@oficina.com     / admin123     (perfil admin)
--   carlos@oficina.com    / mecanico123  (perfil mecanico)
--   joana@oficina.com     / mecanico123  (perfil mecanico)
-- =====================================================================

-- pgcrypto gera o hash bcrypt das senhas direto no banco
-- (formato $2a$, compatível com a biblioteca bcrypt do Node).
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------
-- Usuários
-- ---------------------------------------------------------------------
INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES
('Administrador',  'admin@oficina.com',  crypt('admin123',    gen_salt('bf', 10)), 'admin'),
('Carlos Pereira', 'carlos@oficina.com', crypt('mecanico123', gen_salt('bf', 10)), 'mecanico'),
('Joana Martins',  'joana@oficina.com',  crypt('mecanico123', gen_salt('bf', 10)), 'mecanico');

-- ---------------------------------------------------------------------
-- Serviços
-- ---------------------------------------------------------------------
INSERT INTO servicos (nome, descricao, valor_padrao) VALUES
('Troca de óleo',            'Troca de óleo do motor e filtro de óleo',            180.00),
('Alinhamento',              'Alinhamento da direção',                               90.00),
('Balanceamento',            'Balanceamento das quatro rodas',                       80.00),
('Revisão completa',         'Revisão preventiva conforme manual do fabricante',    450.00),
('Troca de pastilhas',       'Substituição das pastilhas de freio dianteiras',      220.00),
('Troca de bateria',         'Substituição e teste do sistema de carga',            120.00),
('Higienização do ar-cond.', 'Limpeza do sistema de ar-condicionado',               150.00),
('Diagnóstico eletrônico',   'Leitura de falhas com scanner',                       100.00);

-- ---------------------------------------------------------------------
-- Clientes (CPFs fictícios, mas com dígitos verificadores válidos)
-- ---------------------------------------------------------------------
INSERT INTO clientes (nome, cpf, telefone, email) VALUES
('Ana Souza',       '52601815906', '49999110001', 'ana.souza@email.com'),
('Bruno Lima',      '08301661305', '49999110002', 'bruno.lima@email.com'),
('Camila Rocha',    '18609139034', '49999110003', NULL),
('Diego Ferreira',  '99603082430', '49999110004', 'diego.f@email.com'),
('Eduarda Costa',   '62819482112', '49999110005', 'eduarda.costa@email.com');

-- ---------------------------------------------------------------------
-- Veículos
-- ---------------------------------------------------------------------
INSERT INTO veiculos (placa, marca, modelo, ano, cliente_id) VALUES
('ABC1D23', 'Volkswagen', 'Gol',     2018, 1),
('QWE4R56', 'Fiat',       'Argo',    2021, 2),
('MNB7654', 'Chevrolet',  'Onix',    2016, 3),
('JKL2M34', 'Toyota',     'Corolla', 2022, 4),
('ZXC9V87', 'Honda',      'Fit',     2015, 5),
('RTY3U45', 'Fiat',       'Strada',  2023, 1);

-- ---------------------------------------------------------------------
-- Ordens de serviço (datas relativas a hoje, para o dashboard ter dados)
-- ---------------------------------------------------------------------
INSERT INTO ordens_servico (veiculo_id, responsavel_id, status, data_abertura, data_conclusao, observacoes) VALUES
(1, 2, 'CONCLUIDA',    NOW() - INTERVAL '20 days', NOW() - INTERVAL '19 days', 'Cliente pediu óleo sintético.'),
(2, 3, 'CONCLUIDA',    NOW() - INTERVAL '15 days', NOW() - INTERVAL '14 days', NULL),
(3, 2, 'EM_ANDAMENTO', NOW() - INTERVAL '3 days',  NULL,                       'Aguardando chegada das pastilhas.'),
(4, 3, 'EM_ANDAMENTO', NOW() - INTERVAL '2 days',  NULL,                       NULL),
(5, 2, 'ABERTA',       NOW() - INTERVAL '1 day',   NULL,                       'Barulho ao frear.'),
(6, NULL, 'ABERTA',    NOW(),                      NULL,                       'Ainda sem mecânico atribuído.'),
(2, 3, 'CANCELADA',    NOW() - INTERVAL '10 days', NULL,                       'Cliente desistiu do serviço.');

-- ---------------------------------------------------------------------
-- Itens das ordens
-- ---------------------------------------------------------------------
INSERT INTO itens_os (ordem_id, servico_id, valor) VALUES
(1, 1, 180.00), (1, 3, 80.00),
(2, 2, 90.00),  (2, 3, 80.00), (2, 1, 180.00),
(3, 5, 220.00),
(4, 4, 450.00), (4, 7, 150.00),
(5, 5, 220.00), (5, 8, 100.00),
(6, 1, 180.00),
(7, 6, 120.00);

-- Valor total de cada OS = soma dos seus itens
UPDATE ordens_servico o
   SET valor_total = COALESCE((SELECT SUM(i.valor) FROM itens_os i WHERE i.ordem_id = o.id), 0);
