// src/routes/index.js
// Junta todas as rotas da API sob o prefixo /api (montado em app.js).
const express = require('express');
const authRoutes = require('./authRoutes');

const router = express.Router();

router.use('/auth', authRoutes);

// Próximas etapas (descomentar conforme forem criadas):
// router.use('/clientes', require('./clienteRoutes'));
// router.use('/veiculos', require('./veiculoRoutes'));
// router.use('/servicos', require('./servicoRoutes'));
// router.use('/usuarios', require('./usuarioRoutes'));
// router.use('/ordens', require('./ordemServicoRoutes'));
// router.use('/dashboard', require('./dashboardRoutes'));

module.exports = router;
