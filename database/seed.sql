-- =============================================================
-- Oficina OS - Dados iniciais para operação e demonstração
-- Execute DEPOIS do schema.sql:
--   psql -U postgres -d oficina_os -f database/seed.sql
--
-- Usuários de teste:
--   admin@oficina.com  / admin123     (perfil admin/atendente)
--   joao@oficina.com   / mecanico123  (perfil mecânico)
--   carla@oficina.com  / mecanico123  (perfil mecânico)
-- As senhas estão armazenadas como hash bcrypt (custo 12).
-- =============================================================

INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES
('Administrador',   'admin@oficina.com', '$2a$12$ggBSy7dmZWnfiOPGlC8ume9M90N90ZAEumKYXTluF.xsWUKyy7y8y', 'admin'),
('João Mecânico',   'joao@oficina.com',  '$2a$12$JblEx8EpbC9v04ShKnmT4uV9ClpSE.u3Wnt/udUpvhywlKA7eYpAy', 'mecanico'),
('Carla Mecânica',  'carla@oficina.com', '$2a$12$JblEx8EpbC9v04ShKnmT4uV9ClpSE.u3Wnt/udUpvhywlKA7eYpAy', 'mecanico');

INSERT INTO servicos (nome, descricao, preco_base) VALUES
('Troca de óleo',        'Troca de óleo do motor e filtro de óleo',          180.00),
('Alinhamento',          'Alinhamento da direção',                            90.00),
('Balanceamento',        'Balanceamento das quatro rodas',                    80.00),
('Revisão completa',     'Revisão geral conforme manual do fabricante',      650.00),
('Troca de pastilhas',   'Substituição das pastilhas de freio dianteiras',   220.00),
('Troca de embreagem',   'Substituição do kit de embreagem',                1200.00),
('Diagnóstico elétrico', 'Leitura de scanner e verificação elétrica',        150.00),
('Higienização do ar',   'Limpeza do sistema de ar-condicionado',            160.00);

INSERT INTO clientes (nome, cpf, telefone, email) VALUES
('Ana Souza',        '52601815906', '49991234567', 'ana.souza@email.com'),
('Bruno Lima',       '08301661305', '49992345678', 'bruno.lima@email.com'),
('Carlos Pereira',   '18609139034', '49993456789', NULL),
('Daniela Rocha',    '99603082430', '49994567890', 'daniela.rocha@email.com'),
('Eduardo Martins',  '62819482112', '4933221100',  'eduardo.m@email.com');

INSERT INTO veiculos (placa, marca, modelo, ano, cliente_id) VALUES
('QJZ4A21', 'Volkswagen', 'Gol',      2019, 1),
('MKT2B45', 'Fiat',       'Argo',     2021, 2),
('ABC1234', 'Chevrolet',  'Onix',     2017, 3),
('RFT7C88', 'Toyota',     'Corolla',  2022, 4),
('IWX5D10', 'Honda',      'Fit',      2015, 5),
('LPQ9E32', 'Renault',    'Duster',   2020, 1);

-- Datas relativas a NOW() para o dashboard sempre parecer atual
INSERT INTO ordens_servico
    (veiculo_id, servico_id, mecanico_id, data_abertura, data_previsao, data_conclusao, status, observacoes, valor) VALUES
(1, 1, 2, NOW() - INTERVAL '20 days', (NOW() - INTERVAL '19 days')::date, NOW() - INTERVAL '19 days', 'concluida',    'Óleo 5W30 sintético.',                        180.00),
(2, 2, 3, NOW() - INTERVAL '15 days', (NOW() - INTERVAL '15 days')::date, NOW() - INTERVAL '15 days', 'concluida',    NULL,                                            90.00),
(3, 4, 2, NOW() - INTERVAL '12 days', (NOW() - INTERVAL '8 days')::date,  NOW() - INTERVAL '9 days',  'concluida',    'Trocadas velas e filtro de ar.',              780.00),
(4, 1, 3, NOW() - INTERVAL '7 days',  (NOW() - INTERVAL '6 days')::date,  NOW() - INTERVAL '6 days',  'concluida',    NULL,                                           180.00),
(5, 5, 2, NOW() - INTERVAL '4 days',  (NOW() + INTERVAL '1 day')::date,   NULL,                       'em_andamento', 'Aguardando peça do fornecedor.',              220.00),
(6, 3, 3, NOW() - INTERVAL '3 days',  (NOW() + INTERVAL '1 day')::date,   NULL,                       'em_andamento', NULL,                                            80.00),
(1, 7, 2, NOW() - INTERVAL '2 days',  (NOW() + INTERVAL '3 days')::date,  NULL,                       'aberta',       'Cliente relata falha na partida.',            150.00),
(2, 1, 3, NOW() - INTERVAL '1 day',   (NOW() + INTERVAL '2 days')::date,  NULL,                       'aberta',       NULL,                                           180.00),
(3, 6, 2, NOW() - INTERVAL '10 days', (NOW() - INTERVAL '5 days')::date,  NULL,                       'cancelada',    'Cliente desistiu do serviço.',               1200.00),
(4, 8, 3, NOW(),                      (NOW() + INTERVAL '1 day')::date,   NULL,                       'aberta',       NULL,                                           160.00);
