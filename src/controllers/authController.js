// src/controllers/authController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../models');
const AppError = require('../utils/AppError');
const { validarEmail } = require('../utils/validacoes');

// Mensagem genérica de propósito: não revela se o e-mail existe.
const MENSAGEM_CREDENCIAIS_INVALIDAS = 'E-mail ou senha inválidos.';

/** POST /api/auth/login  { email, senha } -> { token, usuario } */
async function login(req, res) {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const senha = String(req.body?.senha ?? '');

  if (!email || !senha) {
    throw new AppError('Informe e-mail e senha.', 400);
  }
  if (!validarEmail(email)) {
    throw new AppError('Informe um e-mail válido.', 400);
  }

  const usuario = await db.Usuario.scope('comSenha').findOne({ where: { email } });

  if (!usuario || !(await bcrypt.compare(senha, usuario.senhaHash))) {
    throw new AppError(MENSAGEM_CREDENCIAIS_INVALIDAS, 401);
  }
  if (!usuario.ativo) {
    throw new AppError('Usuário desativado. Procure o administrador.', 403);
  }

  // O payload leva só o mínimo necessário (nunca a senha).
  const token = jwt.sign(
    { id: usuario.id, nome: usuario.nome, perfil: usuario.perfil },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  res.json({
    token,
    usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil },
  });
}

/** GET /api/auth/me -> dados do usuário logado (valida o token no servidor) */
async function usuarioLogado(req, res) {
  const usuario = await db.Usuario.findByPk(req.usuario.id);
  if (!usuario || !usuario.ativo) {
    throw new AppError('Sessão inválida. Faça login novamente.', 401);
  }
  res.json(usuario);
}

module.exports = { login, usuarioLogado };
