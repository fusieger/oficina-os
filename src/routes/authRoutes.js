const { Router } = require('express');
const authController = require('../controllers/authController');
const { loginSchema } = require('../validators/usuarioValidator');
const autenticar = require('../middlewares/autenticar');
const validar = require('../middlewares/validar');

const router = Router();

router.post('/login', validar(loginSchema), authController.login);
router.post('/logout', authController.logout);
router.get('/eu', autenticar, authController.usuarioAtual);

module.exports = router;
