// Rotas de servicos: acesso exclusivo do administrador/atendente
const { Router } = require('express');
const criarCrudController = require('../controllers/criarCrudController');
const servicoService = require('../services/servicoService');
const { servicoSchema } = require('../validators/servicoValidator');
const autenticar = require('../middlewares/autenticar');
const autorizar = require('../middlewares/autorizar');
const validar = require('../middlewares/validar');

const router = Router();
const controller = criarCrudController(servicoService);

router.use(autenticar, autorizar('admin'));

router.get('/', controller.listar);
router.get('/:id', controller.buscarPorId);
router.post('/', validar(servicoSchema), controller.criar);
router.put('/:id', validar(servicoSchema), controller.atualizar);
router.delete('/:id', controller.remover);

module.exports = router;
