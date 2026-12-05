const criarCrudController = require('./criarCrudController');
const ordemService = require('../services/ordemService');
const { lerId } = require('../utils/consulta');

const ordemController = criarCrudController(ordemService);

// Operação extra, além do CRUD: atualizar status/observações (mecânico)
ordemController.atualizarAndamento = async (req, res) => {
  const ordem = await ordemService.atualizarAndamento(lerId(req.params.id), req.body, req.usuario);
  res.json(ordem);
};

module.exports = ordemController;
