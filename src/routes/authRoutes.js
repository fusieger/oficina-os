// src/routes/authRoutes.js
const express = require('express');
const asyncHandler = require('../middlewares/asyncHandler');
const autenticar = require('../middlewares/autenticar');
const authController = require('../controllers/authController');

const router = express.Router();

router.post('/login', asyncHandler(authController.login));
router.get('/me', autenticar, asyncHandler(authController.usuarioLogado));

module.exports = router;
