const { Op } = require('sequelize');
const { OrdemServico, Veiculo, Cliente, Servico, Usuario } = require('../models');
const ErroApp = require('../utils/ErroApp');
const { montarOrdenacao, lerId } = require('../utils/consulta');
const { normalizarPlaca } = require('../utils/validacoes');

// Dados relacionados que acompanham cada OS na resposta.
// filtroVeiculo permite filtrar as OS por placa ou cliente do veículo.
function montarRelacionamentos(filtroVeiculo = null) {
  return [
    {
      model: Veiculo,
      as: 'veiculo',
      attributes: ['id', 'placa', 'marca', 'modelo', 'ano', 'clienteId'],
      where: filtroVeiculo || undefined,
      include: [{ model: Cliente, as: 'cliente', attributes: ['id', 'nome', 'telefone'] }],
    },
    { model: Servico, as: 'servico', attributes: ['id', 'nome'] },
    { model: Usuario, as: 'mecanico', attributes: ['id', 'nome'] },
  ];
}

const CAMPOS_ORDENACAO = ['dataAbertura', 'dataPrevisao', 'dataConclusao', 'status', 'valor', 'id'];

function ehAdmin(usuario) {
  return usuario.perfil === 'admin';
}

// Lê uma data "AAAA-MM-DD" da query string
function lerData(valor, nomeCampo) {
  const data = new Date(`${valor}T00:00:00`);
  if (Number.isNaN(data.getTime())) {
    throw new ErroApp(`O parâmetro "${nomeCampo}" deve ser uma data no formato AAAA-MM-DD.`);
  }
  return data;
}

// Ao concluir, registra a data de conclusão; se sair de "concluida", limpa
function ajustarDataConclusao(dados, statusAnterior) {
  if (dados.status === 'concluida' && statusAnterior !== 'concluida') {
    dados.dataConclusao = new Date();
  } else if (dados.status && dados.status !== 'concluida') {
    dados.dataConclusao = null;
  }
  return dados;
}

async function listar(query, usuarioLogado) {
  const where = {};
  const filtroVeiculo = {};

  if (query.status) where.status = query.status;
  if (query.servicoId) where.servicoId = lerId(query.servicoId, 'servicoId');
  if (query.veiculoId) where.veiculoId = lerId(query.veiculoId, 'veiculoId');
  if (query.clienteId) filtroVeiculo.clienteId = lerId(query.clienteId, 'clienteId');
  if (query.placa) filtroVeiculo.placa = { [Op.iLike]: `%${normalizarPlaca(query.placa)}%` };

  if (query.dataInicio || query.dataFim) {
    where.dataAbertura = {};
    if (query.dataInicio) where.dataAbertura[Op.gte] = lerData(query.dataInicio, 'dataInicio');
    if (query.dataFim) {
      const fim = lerData(query.dataFim, 'dataFim');
      fim.setDate(fim.getDate() + 1); // inclui o dia final inteiro
      where.dataAbertura[Op.lt] = fim;
    }
  }

  // Regra de negócio: o mecânico só enxerga as OS atribuídas a ele,
  // independentemente do que vier na query string.
  if (ehAdmin(usuarioLogado)) {
    if (query.mecanicoId) where.mecanicoId = lerId(query.mecanicoId, 'mecanicoId');
  } else {
    where.mecanicoId = usuarioLogado.id;
  }

  return OrdemServico.findAll({
    where,
    include: montarRelacionamentos(Object.keys(filtroVeiculo).length ? filtroVeiculo : null),
    order: montarOrdenacao(query, CAMPOS_ORDENACAO, ['dataAbertura', 'desc']),
  });
}

async function buscarPorId(id, usuarioLogado) {
  const ordem = await OrdemServico.findByPk(id, { include: montarRelacionamentos() });

  // Para o mecânico, OS de outro mecânico "não existe" (não revela a existência)
  if (!ordem || (!ehAdmin(usuarioLogado) && ordem.mecanicoId !== usuarioLogado.id)) {
    throw ErroApp.naoEncontrado('Ordem de serviço');
  }
  return ordem;
}

// Confere se veículo, serviço e mecânico informados existem e são válidos
async function validarRelacionamentos(dados) {
  const [veiculo, servico, mecanico] = await Promise.all([
    Veiculo.findByPk(dados.veiculoId),
    Servico.findByPk(dados.servicoId),
    Usuario.findByPk(dados.mecanicoId),
  ]);

  if (!veiculo) throw new ErroApp('O veículo informado não existe.');
  if (!servico) throw new ErroApp('O serviço informado não existe.');
  if (!mecanico || mecanico.perfil !== 'mecanico' || !mecanico.ativo) {
    throw new ErroApp('Selecione um mecânico ativo para a ordem de serviço.');
  }
  return { servico };
}

async function criar(dados, usuarioLogado) {
  const { servico } = await validarRelacionamentos(dados);
  if (!servico.ativo) throw new ErroApp('Este serviço está desativado.');

  const novaOrdem = {
    ...dados,
    valor: dados.valor ?? servico.precoBase, // sem valor informado, usa o preço base
  };
  ajustarDataConclusao(novaOrdem, null);

  const ordem = await OrdemServico.create(novaOrdem);
  return buscarPorId(ordem.id, usuarioLogado);
}

async function atualizar(id, dados, usuarioLogado) {
  const ordem = await buscarPorId(id, usuarioLogado);
  const { servico } = await validarRelacionamentos(dados);

  const alteracoes = { ...dados, valor: dados.valor ?? servico.precoBase };
  ajustarDataConclusao(alteracoes, ordem.status);

  await ordem.update(alteracoes);
  return buscarPorId(id, usuarioLogado);
}

// Atualização feita pelo mecânico: só status e observações
async function atualizarAndamento(id, dados, usuarioLogado) {
  const ordem = await buscarPorId(id, usuarioLogado);

  if (!ehAdmin(usuarioLogado)) {
    if (['concluida', 'cancelada'].includes(ordem.status)) {
      throw new ErroApp('Esta ordem já foi encerrada e não pode mais ser alterada.', 409);
    }
    if (dados.status === 'cancelada') {
      throw new ErroApp('Somente o administrador pode cancelar uma ordem de serviço.', 403);
    }
  }

  const alteracoes = ajustarDataConclusao({ ...dados }, ordem.status);
  await ordem.update(alteracoes);
  return buscarPorId(id, usuarioLogado);
}

async function remover(id, usuarioLogado) {
  const ordem = await buscarPorId(id, usuarioLogado);
  await ordem.destroy();
}

module.exports = { listar, buscarPorId, criar, atualizar, atualizarAndamento, remover };
