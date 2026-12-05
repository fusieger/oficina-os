// Rotas de clientes: acesso exclusivo do administrador/atendente
const { Router } = require('express');
const criarCrudController = require('../controllers/criarCrudController');
const clienteService = require('../services/clienteService');
const { clienteSchema } = require('../validators/clienteValidator');
const autenticar = require('../middlewares/autenticar');
const autorizar = require('../middlewares/autorizar');
const validar = require('../middlewares/validar');

const router = Router();
const controller = criarCrudController(clienteService);

router.use(autenticar, autorizar('admin'));

router.get('/', controller.listar);
router.get('/:id', controller.buscarPorId);
router.post('/', validar(clienteSchema), controller.criar);
router.put('/:id', validar(clienteSchema), controller.atualizar);
router.delete('/:id', controller.remover);

module.exports = router;
