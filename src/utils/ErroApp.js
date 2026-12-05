// Erro "esperado" da aplicação: carrega o status HTTP e uma mensagem
// que pode ser mostrada ao usuário final sem expor detalhes técnicos.
class ErroApp extends Error {
  constructor(mensagem, status = 400, detalhes = undefined) {
    super(mensagem);
    this.name = 'ErroApp';
    this.status = status;
    this.detalhes = detalhes;
  }

  static naoEncontrado(recurso) {
    return new ErroApp(`${recurso} não encontrado(a).`, 404);
  }
}

module.exports = ErroApp;
