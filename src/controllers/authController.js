const env = require('../config/env');
const authService = require('../services/authService');

// Cookie httpOnly: o JavaScript da página não consegue ler o token,
// o que protege a sessão contra roubo via XSS.
const opcoesCookie = {
  httpOnly: true,
  sameSite: 'strict',
  secure: env.emProducao, // em produção (HTTPS) o cookie só trafega cifrado
  path: '/',
};

const OITO_HORAS = 8 * 60 * 60 * 1000;

async function login(req, res) {
  const { token, usuario } = await authService.login(req.body.email, req.body.senha);
  res.cookie('token', token, { ...opcoesCookie, maxAge: OITO_HORAS });
  res.json({ usuario });
}

function logout(req, res) {
  res.clearCookie('token', opcoesCookie);
  res.status(204).end();
}

// Devolve o usuário logado (o front usa para montar o menu conforme o perfil)
function usuarioAtual(req, res) {
  res.json({ usuario: req.usuario });
}

module.exports = { login, logout, usuarioAtual };
