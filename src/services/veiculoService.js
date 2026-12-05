const { Op } = require('sequelize');
const { Veiculo, Cliente, OrdemServico } = require('../models');
const ErroApp = require('../utils/ErroApp');
const { montarOrdenacao, textoParaBusca, lerId } = require('../utils/consulta');

const incluirCliente = { model: Cliente, as: 'cliente', attributes: ['id', 'nome', 'telefone'] };

async function listar(query) {
  const where = {};
  if (query.busca) {
    const termo = textoParaBusca(query.busca);
    const condicoes = [
      { marca: { [Op.iLike]: termo } },
      { modelo: { [Op.iLike]: termo } },
      { '$cliente.nome$': { [Op.iLike]: termo } },
    ];
    // "abc-1234" também encontra a placa ABC1234
    const placa = String(query.busca).replace(/[^A-Za-z0-9]/g, '');
    if (placa) condicoes.push({ placa: { [Op.iLike]: textoParaBusca(placa) } });
    where[Op.or] = condicoes;
  }
  if (query.clienteId) where.clienteId = lerId(query.clienteId, 'clienteId');

  return Veiculo.findAll({
    where,
    include: [incluirCliente],
    order: montarOrdenacao(query, ['placa', 'marca', 'modelo', 'ano', 'createdAt'], ['placa', 'asc']),
  });
}

async function buscarPorId(id) {
  const veiculo = await Veiculo.findByPk(id, { include: [incluirCliente] });
  if (!veiculo) throw ErroApp.naoEncontrado('Veículo');
  return veiculo;
}

async function garantirClienteExiste(clienteId) {
  const cliente = await Cliente.findByPk(clienteId);
  if (!cliente) throw new ErroApp('O cliente informado não existe.', 400);
}

async function criar(dados) {
  await garantirClienteExiste(dados.clienteId);
  const veiculo = await Veiculo.create(dados);
  return buscarPorId(veiculo.id);
}

async function atualizar(id, dados) {
  const veiculo = await Veiculo.findByPk(id);
  if (!veiculo) throw ErroApp.naoEncontrado('Veículo');
  await garantirClienteExiste(dados.clienteId);
  await veiculo.update(dados);
  return buscarPorId(id);
}

async function remover(id) {
  const veiculo = await Veiculo.findByPk(id);
  if (!veiculo) throw ErroApp.naoEncontrado('Veículo');

  const totalOrdens = await OrdemServico.count({ where: { veiculoId: id } });
  if (totalOrdens > 0) {
    throw new ErroApp(
      `Não é possível excluir: o veículo possui ${totalOrdens} ordem(ns) de serviço.`,
      409
    );
  }
  await veiculo.destroy();
}

module.exports = { listar, buscarPorId, criar, atualizar, remover };
