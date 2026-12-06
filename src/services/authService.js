const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { Usuario } = require('../models');
const ErroApp = require('../utils/ErroApp');

async function login(email, senha) {
  const usuario = await Usuario.scope('comSenha').findOne({ where: { email } });

  // Mesma mensagem para e-mail inexistente e senha errada: não revela quais e-mails existem
  const senhaConfere = usuario ? await bcrypt.compare(senha, usuario.senhaHash) : false;
  if (!senhaConfere) {
    throw new ErroApp('E-mail ou senha incorretos.', 401);
  }
  if (!usuario.ativo) {
    throw new ErroApp('Usuário inativo. Procure o administrador.', 403);
  }

  const token = jwt.sign({ id: usuario.id, perfil: usuario.perfil }, env.jwt.segredo, {
    expiresIn: env.jwt.expiraEm,
  });

  return {
    token,
    usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil },
  };
}

module.exports = { login };
