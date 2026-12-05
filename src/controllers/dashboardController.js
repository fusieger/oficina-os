const dashboardService = require('../services/dashboardService');

async function resumo(req, res) {
  const dados = await dashboardService.obterResumo(req.usuario);
  res.json(dados);
}

module.exports = { resumo };
