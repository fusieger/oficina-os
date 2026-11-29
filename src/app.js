// src/app.js
// Configura o Express: JSON, arquivos estáticos do frontend, rotas e erros.
const path = require('path');
const express = require('express');
const rotasApi = require('./routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(express.json({ limit: '100kb' }));

// Frontend (HTML/CSS/JS) servido pelo próprio Express: mesma origem, sem CORS.
app.use(express.static(path.join(__dirname, '..', 'public')));

// API REST
app.use('/api', rotasApi);

// Rota da API inexistente
app.use('/api', (req, res) => {
  res.status(404).json({ erro: 'Recurso não encontrado.' });
});

// Deve ser o ÚLTIMO middleware
app.use(errorHandler);

module.exports = app;
