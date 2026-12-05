// Verifica se a requisição tem um JWT válido e carrega o usuário em req.usuario.
// O token vem do cookie httpOnly "token" (navegador) ou do cabeçalho
// "Authorization: Bearer <token>" (útil para testar no Insomnia/Thunder Client).
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { Usuario } = require('../models');
const ErroApp = require('../utils/ErroApp');

function extrairToken(req) {
  if (req.cookies && req.cookies.token) return req.cookies.token;

  const cabecalho = req.headers.authorization || '';
  const [tipo, token] = cabecalho.split(' ');
  return tipo === 'Bearer' && token ? token : null;
}

// Páginas HTML redirecionam para o login; a API responde JSON 401
function negarAcesso(req, res, next, mensagem) {
  if (!req.originalUrl.startsWith('/api')) {
    res.clearCookie('token');
    return res.redirect('/');
  }
  return next(new ErroApp(mensagem, 401));
}

async function autenticar(req, res, next) {
  const token = extrairToken(req);
  if (!token) return negarAcesso(req, res, next, 'Faça login para continuar.');

  let dados;
  try {
    dados = jwt.verify(token, env.jwt.segredo);
  } catch (erro) {
    const mensagem = erro.name === 'TokenExpiredError'
      ? 'Sua sessão expirou. Faça login novamente.'
      : 'Sessão inválida. Faça login novamente.';
    return negarAcesso(req, res, next, mensagem);
  }

  // Busca o usuário a cada requisição: se ele foi desativado ou excluído,
  // perde o acesso na hora, mesmo com um token ainda dentro da validade.
  const usuario = await Usuario.findByPk(dados.id);
  if (!usuario || !usuario.ativo) {
    return negarAcesso(req, res, next, 'Usuário sem acesso. Procure o administrador.');
  }

  req.usuario = { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil };
  return next();
}

module.exports = autenticar;
