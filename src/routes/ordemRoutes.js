// Rotas de ordens de serviço
//  - admin: CRUD completo
//  - mecânico: lista/consulta as OS dele e atualiza status/observações
//    (o filtro "só as dele" é aplicado no ordemService)
const { Router } = require('express');
const ordemController = require('../controllers/ordemController');
const { ordemSchema, andamentoSchema } = require('../validators/ordemValidator');
const autenticar = require('../middlewares/autenticar');
const autorizar = require('../middlewares/autorizar');
const validar = require('../middlewares/validar');

const router = Router();

router.use(autenticar);

router.get('/', autorizar('admin', 'mecanico'), ordemController.listar);
router.get('/:id', autorizar('admin', 'mecanico'), ordemController.buscarPorId);
router.patch('/:id/andamento', autorizar('admin', 'mecanico'), validar(andamentoSchema), ordemController.atualizarAndamento);

router.post('/', autorizar('admin'), validar(ordemSchema), ordemController.criar);
router.put('/:id', autorizar('admin'), validar(ordemSchema), ordemController.atualizar);
router.delete('/:id', autorizar('admin'), ordemController.remover);

module.exports = router;
