const { Op } = require('sequelize');
const { Cliente, Veiculo } = require('../models');
const ErroApp = require('../utils/ErroApp');
const { montarOrdenacao, textoParaBusca } = require('../utils/consulta');
const { somenteDigitos } = require('../utils/validacoes');

async function listar(query) {
  const where = {};
  if (query.busca) {
    const termo = textoParaBusca(query.busca);
    const condicoes = [{ nome: { [Op.iLike]: termo } }, { email: { [Op.iLike]: termo } }];
    const digitos = somenteDigitos(query.busca);
    if (digitos) {
      condicoes.push({ cpf: { [Op.like]: `%${digitos}%` } }, { telefone: { [Op.like]: `%${digitos}%` } });
    }
    where[Op.or] = condicoes;
  }

  return Cliente.findAll({
    where,
    order: montarOrdenacao(query, ['nome', 'cpf', 'createdAt'], ['nome', 'asc']),
  });
}

async function buscarPorId(id) {
  const cliente = await Cliente.findByPk(id, {
    include: [{ model: Veiculo, as: 'veiculos' }],
  });
  if (!cliente) throw ErroApp.naoEncontrado('Cliente');
  return cliente;
}

async function criar(dados) {
  return Cliente.create(dados);
}

async function atualizar(id, dados) {
  const cliente = await Cliente.findByPk(id);
  if (!cliente) throw ErroApp.naoEncontrado('Cliente');
  return cliente.update(dados);
}

async function remover(id) {
  const cliente = await Cliente.findByPk(id);
  if (!cliente) throw ErroApp.naoEncontrado('Cliente');

  const totalVeiculos = await Veiculo.count({ where: { clienteId: id } });
  if (totalVeiculos > 0) {
    throw new ErroApp(
      `Não é possível excluir: o cliente possui ${totalVeiculos} veículo(s) cadastrado(s).`,
      409
    );
  }
  await cliente.destroy();
}

module.exports = { listar, buscarPorId, criar, atualizar, remover };
