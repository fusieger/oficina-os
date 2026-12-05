// =============================================================
// api.js — único ponto de comunicação com o backend.
// Centraliza o fetch, a conversão para JSON e o tratamento de
// erros, para que as páginas não repitam essa lógica.
// =============================================================

const PREFIXO = '/api';

// Erro com mensagem pronta para mostrar ao usuário
export class ErroApi extends Error {
  constructor(mensagem, status = 0, detalhes = []) {
    super(mensagem);
    this.name = 'ErroApi';
    this.status = status;
    this.detalhes = detalhes;
  }
}

const mensagensPadrao = {
  400: 'Os dados enviados são inválidos.',
  401: 'Sua sessão expirou. Faça login novamente.',
  403: 'Você não tem permissão para realizar esta ação.',
  404: 'Registro não encontrado.',
  409: 'A operação não pôde ser concluída por conflito com outros dados.',
  500: 'Erro interno no servidor. Tente novamente mais tarde.',
  503: 'Serviço temporariamente indisponível. Tente novamente em instantes.',
};

// Monta "?busca=x&status=y" ignorando filtros vazios
export function montarQuery(filtros = {}) {
  const parametros = new URLSearchParams();
  Object.entries(filtros).forEach(([chave, valor]) => {
    if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
      parametros.append(chave, String(valor).trim());
    }
  });
  const texto = parametros.toString();
  return texto ? `?${texto}` : '';
}

async function requisitar(metodo, caminho, corpo) {
  const opcoes = {
    method: metodo,
    headers: { Accept: 'application/json' },
    credentials: 'same-origin', // envia o cookie com o token
  };

  if (corpo !== undefined) {
    opcoes.headers['Content-Type'] = 'application/json';
    opcoes.body = JSON.stringify(corpo);
  }

  let resposta;
  try {
    resposta = await fetch(PREFIXO + caminho, opcoes);
  } catch {
    // fetch só lança exceção quando não há resposta (servidor fora, sem rede)
    throw new ErroApi('Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.');
  }

  if (resposta.status === 204) return null;

  let dados = null;
  try {
    dados = await resposta.json();
  } catch {
    // resposta sem JSON: usa a mensagem padrão do status
  }

  if (!resposta.ok) {
    // Sessão expirada em qualquer tela (menos no próprio login): volta ao login
    if (resposta.status === 401 && caminho !== '/auth/login') {
      window.location.href = '/?sessao=expirada';
    }
    const mensagem = dados?.erro || mensagensPadrao[resposta.status] || 'Não foi possível concluir a operação.';
    throw new ErroApi(mensagem, resposta.status, dados?.detalhes || []);
  }

  return dados;
}

export const api = {
  get: (caminho, filtros) => requisitar('GET', caminho + montarQuery(filtros)),
  post: (caminho, corpo) => requisitar('POST', caminho, corpo ?? {}),
  put: (caminho, corpo) => requisitar('PUT', caminho, corpo),
  patch: (caminho, corpo) => requisitar('PATCH', caminho, corpo),
  excluir: (caminho) => requisitar('DELETE', caminho),
};
