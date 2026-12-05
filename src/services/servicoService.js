const { Op } = require('sequelize');
const { Servico, OrdemServico } = require('../models');
const ErroApp = require('../utils/ErroApp');
const { montarOrdenacao, textoParaBusca } = require('../utils/consulta');

async function listar(query) {
  const where = {};
  if (query.busca) {
    const termo = textoParaBusca(query.busca);
    where[Op.or] = [{ nome: { [Op.iLike]: termo } }, { descricao: { [Op.iLike]: termo } }];
  }
  if (query.ativo !== undefined) where.ativo = query.ativo === 'true';

  return Servico.findAll({
    where,
    order: montarOrdenacao(query, ['nome', 'precoBase', 'createdAt'], ['nome', 'asc']),
  });
}

async function buscarPorId(id) {
  const servico = await Servico.findByPk(id);
  if (!servico) throw ErroApp.naoEncontrado('Serviço');
  return servico;
}

async function criar(dados) {
  return Servico.create(dados);
}

async function atualizar(id, dados) {
  const servico = await buscarPorId(id);
  return servico.update(dados);
}

async function remover(id) {
  const servico = await buscarPorId(id);

  const totalOrdens = await OrdemServico.count({ where: { servicoId: id } });
  if (totalOrdens > 0) {
    throw new ErroApp(
      `Não é possível excluir: o serviço aparece em ${totalOrdens} ordem(ns). Desative-o em vez de excluir.`,
      409
    );
  }
  await servico.destroy();
}

module.exports = { listar, buscarPorId, criar, atualizar, remover };
