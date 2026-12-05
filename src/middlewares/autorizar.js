// Restringe a rota aos perfis informados. Deve vir DEPOIS do autenticar.
// Uso: router.delete('/:id', autorizar('admin'), controller.remover)
const ErroApp = require('../utils/ErroApp');

function autorizar(...perfisPermitidos) {
  return (req, res, next) => {
    if (req.usuario && perfisPermitidos.includes(req.usuario.perfil)) {
      return next();
    }

    // Página HTML: volta para o dashboard; API: 403 em JSON
    if (!req.originalUrl.startsWith('/api')) {
      return res.redirect('/dashboard');
    }
    return next(new ErroApp('Você não tem permissão para realizar esta ação.', 403));
  };
}

module.exports = autorizar;
