// Rotas de usuários do sistema: acesso exclusivo do administrador
const { Router } = require('express');
const criarCrudController = require('../controllers/criarCrudController');
const usuarioService = require('../services/usuarioService');
const { usuarioCriacaoSchema, usuarioEdicaoSchema } = require('../validators/usuarioValidator');
const autenticar = require('../middlewares/autenticar');
const autorizar = require('../middlewares/autorizar');
const validar = require('../middlewares/validar');

const router = Router();
const controller = criarCrudController(usuarioService);

router.use(autenticar, autorizar('admin'));

router.get('/', controller.listar);
router.get('/:id', controller.buscarPorId);
router.post('/', validar(usuarioCriacaoSchema), controller.criar);
router.put('/:id', validar(usuarioEdicaoSchema), controller.atualizar);
router.delete('/:id', controller.remover);

module.exports = router;
