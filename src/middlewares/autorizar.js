// src/middlewares/autorizar.js
// AUTORIZAÇÃO: "o que você pode fazer?"
// Uso nas rotas (sempre DEPOIS de autenticar):
//   router.post('/', autenticar, autorizar('admin'), controller.criar);
//   router.get('/', autenticar, autorizar('admin', 'mecanico'), controller.listar);
// Perfil não permitido -> 403.
const AppError = require('../utils/AppError');

function autorizar(...perfisPermitidos) {
  return (req, res, next) => {
    if (!req.usuario) {
      return next(new AppError('Faça login para continuar.', 401));
    }
    if (!perfisPermitidos.includes(req.usuario.perfil)) {
      return next(new AppError('Você não tem permissão para realizar esta ação.', 403));
    }
    return next();
  };
}

module.exports = autorizar;
