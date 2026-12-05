// Rotas das páginas HTML.
// As páginas internas ficam em src/views (fora da pasta pública) e só
// são enviadas depois de passar por autenticar/autorizar. Assim, digitar
// /clientes na barra de endereço sem ser admin não abre a página.
const path = require('path');
const { Router } = require('express');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const autenticar = require('../middlewares/autenticar');
const autorizar = require('../middlewares/autorizar');

const router = Router();
const PASTA_VIEWS = path.join(__dirname, '..', 'views');
const PASTA_PUBLICA = path.join(__dirname, '..', '..', 'public');

// Impede que o navegador guarde a página em cache: depois do logout,
// o botão "voltar" não mostra mais o conteúdo protegido.
function semCache(req, res, next) {
  res.set('Cache-Control', 'no-store');
  next();
}

function enviarPagina(nomeArquivo) {
  return (req, res) => res.sendFile(path.join(PASTA_VIEWS, nomeArquivo));
}

// Tela de login: quem já está logado vai direto para o dashboard
router.get('/', (req, res) => {
  try {
    if (req.cookies.token) {
      jwt.verify(req.cookies.token, env.jwt.segredo);
      return res.redirect('/dashboard');
    }
  } catch {
    res.clearCookie('token');
  }
  return res.sendFile(path.join(PASTA_PUBLICA, 'index.html'));
});

// Páginas para todos os perfis
router.get('/dashboard', semCache, autenticar, autorizar('admin', 'mecanico'), enviarPagina('dashboard.html'));
router.get('/ordens', semCache, autenticar, autorizar('admin', 'mecanico'), enviarPagina('ordens.html'));

// Páginas exclusivas do administrador
router.get('/clientes', semCache, autenticar, autorizar('admin'), enviarPagina('clientes.html'));
router.get('/veiculos', semCache, autenticar, autorizar('admin'), enviarPagina('veiculos.html'));
router.get('/servicos', semCache, autenticar, autorizar('admin'), enviarPagina('servicos.html'));
router.get('/usuarios', semCache, autenticar, autorizar('admin'), enviarPagina('usuarios.html'));

module.exports = router;
