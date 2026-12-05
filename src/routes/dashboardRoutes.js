const { Router } = require('express');
const dashboardController = require('../controllers/dashboardController');
const autenticar = require('../middlewares/autenticar');
const autorizar = require('../middlewares/autorizar');

const router = Router();

router.get('/', autenticar, autorizar('admin', 'mecanico'), dashboardController.resumo);

module.exports = router;
