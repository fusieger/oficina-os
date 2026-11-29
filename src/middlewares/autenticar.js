// src/middlewares/autenticar.js
// AUTENTICAÇÃO: "quem é você?"
// Lê o header "Authorization: Bearer <token>", verifica o JWT e
// preenche req.usuario = { id, nome, perfil }. Sem token válido -> 401.
const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

function autenticar(req, res, next) {
  const cabecalho = req.headers.authorization || '';
  const [tipo, token] = cabecalho.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return next(new AppError('Faça login para continuar.', 401));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = { id: payload.id, nome: payload.nome, perfil: payload.perfil };
    return next();
  } catch (erro) {
    const mensagem =
      erro.name === 'TokenExpiredError'
        ? 'Sua sessão expirou. Faça login novamente.'
        : 'Sessão inválida. Faça login novamente.';
    return next(new AppError(mensagem, 401));
  }
}

module.exports = autenticar;
