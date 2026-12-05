// Agrupa todas as rotas da API sob o prefixo /api
const { Router } = require('express');
const { rotaNaoEncontrada } = require('../middlewares/tratarErros');

const router = Router();

router.get('/status', (req, res) => res.json({ status: 'ok' }));

router.use('/auth', require('./authRoutes'));
router.use('/dashboard', require('./dashboardRoutes'));
router.use('/clientes', require('./clienteRoutes'));
router.use('/veiculos', require('./veiculoRoutes'));
router.use('/servicos', require('./servicoRoutes'));
router.use('/ordens', require('./ordemRoutes'));
router.use('/usuarios', require('./usuarioRoutes'));

// Qualquer outra rota /api/... responde 404 em JSON
router.use(rotaNaoEncontrada);

module.exports = router;
