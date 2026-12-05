// Configuração do Express: middlewares globais, rotas e arquivos estáticos.
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const rotasApi = require('./routes');
const rotasPaginas = require('./routes/paginaRoutes');
const { tratarErros } = require('./middlewares/tratarErros');

const app = express();

app.disable('x-powered-by'); // não anuncia que o servidor é Express

app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// API REST
app.use('/api', rotasApi);

// Páginas HTML (login e páginas protegidas por perfil)
app.use(rotasPaginas);

// CSS, JavaScript e imagens do frontend
app.use(express.static(path.join(__dirname, '..', 'public'), { index: false }));

// Qualquer outro endereço volta para a tela inicial
app.use((req, res) => res.redirect('/'));

// Tratamento central de erros (sempre por último)
app.use(tratarErros);

module.exports = app;
