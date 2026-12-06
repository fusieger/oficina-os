const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { Usuario } = require('../models');
const ErroApp = require('../utils/ErroApp');
const { montarOrdenacao, textoParaBusca } = require('../utils/consulta');

const CUSTO_BCRYPT = 12;

async function listar(query) {
  const where = {};
  if (query.busca) {
    const termo = textoParaBusca(query.busca);
    where[Op.or] = [{ nome: { [Op.iLike]: termo } }, { email: { [Op.iLike]: termo } }];
  }
  if (query.perfil) where.perfil = query.perfil;
  if (query.ativo !== undefined) where.ativo = query.ativo === 'true';

  return Usuario.findAll({
    where,
    order: montarOrdenacao(query, ['nome', 'email', 'perfil', 'createdAt'], ['nome', 'asc']),
  });
}

async function buscarPorId(id) {
  const usuario = await Usuario.findByPk(id);
  if (!usuario) throw ErroApp.naoEncontrado('Usuário');
  return usuario;
}

async function criar(dados) {
  const { senha, ...resto } = dados;
  const senhaHash = await bcrypt.hash(senha, CUSTO_BCRYPT);
  const usuario = await Usuario.create({ ...resto, senhaHash });
  return buscarPorId(usuario.id); // recarrega sem o hash
}

async function atualizar(id, dados, usuarioLogado) {
  const usuario = await buscarPorId(id);
  const { senha, ...resto } = dados;

  // Impede o admin de se trancar fora do sistema
  if (usuario.id === usuarioLogado.id && (resto.perfil !== 'admin' || resto.ativo === false)) {
    throw new ErroApp('Você não pode remover seu próprio acesso de administrador.');
  }

  if (senha) resto.senhaHash = await bcrypt.hash(senha, CUSTO_BCRYPT);
  await usuario.update(resto);
  return buscarPorId(id);
}

async function remover(id, usuarioLogado) {
  if (Number(id) === usuarioLogado.id) {
    throw new ErroApp('Você não pode excluir o seu próprio usuário.');
  }
  const usuario = await buscarPorId(id);
  await usuario.destroy();
}

module.exports = { listar, buscarPorId, criar, atualizar, remover };
