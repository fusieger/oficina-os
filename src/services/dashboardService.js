// Dados analíticos do dashboard. Usa SQL com parâmetros nomeados
// (replacements), que o Sequelize escapa — nada é concatenado na query.
const { QueryTypes } = require('sequelize');
const { sequelize, Cliente, Veiculo, Servico, Usuario } = require('../models');

async function consultar(sql, replacements = {}) {
  return sequelize.query(sql, { replacements, type: QueryTypes.SELECT });
}

async function obterResumo(usuarioLogado) {
  const ehAdmin = usuarioLogado.perfil === 'admin';

  // Mecânico vê os números apenas das OS dele
  const filtroMecanico = ehAdmin ? '' : 'WHERE os.mecanico_id = :mecanicoId';
  const parametros = { mecanicoId: usuarioLogado.id };

  const [ordensPorStatus, servicosMaisRealizados, faturamento] = await Promise.all([
    consultar(
      `SELECT os.status, CAST(COUNT(*) AS int) AS total
         FROM ordens_servico os ${filtroMecanico}
        GROUP BY os.status`,
      parametros
    ),
    consultar(
      `SELECT s.nome, CAST(COUNT(*) AS int) AS total
         FROM ordens_servico os
         JOIN servicos s ON s.id = os.servico_id
         ${filtroMecanico ? `${filtroMecanico} AND` : 'WHERE'} os.status <> 'cancelada'
        GROUP BY s.nome
        ORDER BY total DESC, s.nome
        LIMIT 5`,
      parametros
    ),
    consultar(
      `SELECT CAST(COALESCE(SUM(os.valor), 0) AS float) AS total
         FROM ordens_servico os
         ${filtroMecanico ? `${filtroMecanico} AND` : 'WHERE'} os.status = 'concluida'
          AND os.data_conclusao >= NOW() - INTERVAL '30 days'`,
      parametros
    ),
  ]);

  // Garante as quatro chaves mesmo quando algum status não tem nenhuma OS
  const ordens = { aberta: 0, em_andamento: 0, concluida: 0, cancelada: 0 };
  ordensPorStatus.forEach(({ status, total }) => { ordens[status] = total; });

  const resumo = {
    ordens,
    servicosMaisRealizados,
    faturamento30Dias: faturamento[0].total,
    atualizadoEm: new Date().toISOString(),
  };

  if (ehAdmin) {
    const [clientes, veiculos, servicosAtivos, mecanicosAtivos, ordensPorMecanico] = await Promise.all([
      Cliente.count(),
      Veiculo.count(),
      Servico.count({ where: { ativo: true } }),
      Usuario.count({ where: { perfil: 'mecanico', ativo: true } }),
      consultar(
        `SELECT u.nome,
                CAST(COUNT(os.id) FILTER (WHERE os.status IN ('aberta', 'em_andamento')) AS int) AS pendentes,
                CAST(COUNT(os.id) FILTER (WHERE os.status = 'concluida') AS int) AS concluidas
           FROM usuarios u
           LEFT JOIN ordens_servico os ON os.mecanico_id = u.id
          WHERE u.perfil = 'mecanico'
          GROUP BY u.id, u.nome
          ORDER BY pendentes DESC, u.nome`
      ),
    ]);

    resumo.totais = { clientes, veiculos, servicosAtivos, mecanicosAtivos };
    resumo.ordensPorMecanico = ordensPorMecanico;
  }

  return resumo;
}

module.exports = { obterResumo };
