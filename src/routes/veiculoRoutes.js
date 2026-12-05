// Rotas de veiculos: acesso exclusivo do administrador/atendente
const { Router } = require('express');
const criarCrudController = require('../controllers/criarCrudController');
const veiculoService = require('../services/veiculoService');
const { veiculoSchema } = require('../validators/veiculoValidator');
const autenticar = require('../middlewares/autenticar');
const autorizar = require('../middlewares/autorizar');
const validar = require('../middlewares/validar');

const router = Router();
const controller = criarCrudController(veiculoService);

router.use(autenticar, autorizar('admin'));

router.get('/', controller.listar);
router.get('/:id', controller.buscarPorId);
router.post('/', validar(veiculoSchema), controller.criar);
router.put('/:id', validar(veiculoSchema), controller.atualizar);
router.delete('/:id', controller.remover);

module.exports = router;
