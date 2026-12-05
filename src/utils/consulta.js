// Funções auxiliares para montar filtros e ordenação a partir da query string.
const ErroApp = require('./ErroApp');

/**
 * Monta o "order" do Sequelize a partir de ?ordenarPor=campo&direcao=asc|desc.
 * Só aceita campos de uma lista branca, impedindo que o usuário ordene
 * (ou injete) colunas arbitrárias.
 */
function montarOrdenacao(query, camposPermitidos, padrao) {
  const campo = query.ordenarPor || padrao[0];
  const direcao = String(query.direcao || padrao[1]).toUpperCase();

  if (!camposPermitidos.includes(campo)) {
    throw new ErroApp(`Não é possível ordenar por "${campo}". Use: ${camposPermitidos.join(', ')}.`);
  }
  if (!['ASC', 'DESC'].includes(direcao)) {
    throw new ErroApp('A direção da ordenação deve ser "asc" ou "desc".');
  }

  return [[campo, direcao]];
}

// Converte ?id=abc em número inteiro positivo ou lança erro 400
function lerId(valor, nomeCampo = 'id') {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErroApp(`O parâmetro "${nomeCampo}" deve ser um número inteiro positivo.`);
  }
  return id;
}

// Escapa os curingas do LIKE (% e _) digitados pelo usuário
function textoParaBusca(texto) {
  return `%${String(texto).trim().replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

module.exports = { montarOrdenacao, lerId, textoParaBusca };
