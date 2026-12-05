// Fábrica de controllers CRUD. Todas as entidades têm as mesmas cinco
// operações; em vez de repetir o mesmo código em cinco arquivos (DRY),
// o controller só traduz HTTP <-> service. As regras ficam nos services.
//
// O usuário logado (req.usuario) é sempre repassado como último argumento;
// services que não precisam dele simplesmente o ignoram.
const { lerId } = require('../utils/consulta');

function criarCrudController(service) {
  return {
    async listar(req, res) {
      const registros = await service.listar(req.query, req.usuario);
      res.json(registros);
    },

    async buscarPorId(req, res) {
      const registro = await service.buscarPorId(lerId(req.params.id), req.usuario);
      res.json(registro);
    },

    async criar(req, res) {
      const registro = await service.criar(req.body, req.usuario);
      res.status(201).json(registro);
    },

    async atualizar(req, res) {
      const registro = await service.atualizar(lerId(req.params.id), req.body, req.usuario);
      res.json(registro);
    },

    async remover(req, res) {
      await service.remover(lerId(req.params.id), req.usuario);
      res.status(204).end();
    },
  };
}

module.exports = criarCrudController;
