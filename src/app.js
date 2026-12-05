// Configuração do Express: middlewares globais, arquivos estáticos e rotas.
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const rotasApi = require('./routes');
const { tratarErros } = require('./middlewares/tratarErros');

const app = express();

app.disable('x-powered-by'); // não anuncia que o servidor é Express

app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// API REST
app.use('/api', rotasApi);

// Arquivos públicos (login, CSS, JS). As páginas protegidas serão
// servidas por rotas com autenticação (etapa do frontend).
app.use(express.static(path.join(__dirname, '..', 'public')));

// Tratamento central de erros (sempre por último)
app.use(tratarErros);

module.exports = app;
