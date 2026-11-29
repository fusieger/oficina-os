// js/api.js
// Único ponto de comunicação com o backend (fetch).
// - Envia o token JWT no header Authorization
// - Converte qualquer falha em ErroApi com mensagem amigável
// - Sessão expirada (401) -> limpa a sessão e volta ao login

const URL_BASE = '/api';
const CHAVE_TOKEN = 'oficinaOs.token';
const CHAVE_USUARIO = 'oficinaOs.usuario';

export class ErroApi extends Error {
  constructor(mensagem, status = 0, detalhes = null) {
    super(mensagem);
    this.name = 'ErroApi';
    this.status = status;
    this.detalhes = detalhes;
  }
}

/* ---------- Sessão ---------- */

export function salvarSessao(token, usuario) {
  localStorage.setItem(CHAVE_TOKEN, token);
  localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
}

export function obterToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

export function obterUsuario() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_USUARIO));
  } catch {
    return null;
  }
}

export function limparSessao() {
  localStorage.removeItem(CHAVE_TOKEN);
  localStorage.removeItem(CHAVE_USUARIO);
}

/* ---------- Requisições ---------- */

async function requisitar(caminho, { metodo = 'GET', corpo } = {}) {
  const cabecalhos = {};
  const token = obterToken();

  if (corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';
  if (token) cabecalhos.Authorization = `Bearer ${token}`;

  let resposta;
  try {
    resposta = await fetch(`${URL_BASE}${caminho}`, {
      method: metodo,
      headers: cabecalhos,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    // fetch só rejeita em falha de rede (servidor fora do ar, sem internet)
    throw new ErroApi('Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.');
  }

  const dados = resposta.status === 204 ? null : await resposta.json().catch(() => null);

  if (resposta.status === 401 && caminho !== '/auth/login') {
    limparSessao();
    window.location.href = 'index.html?sessao=expirada';
  }

  if (!resposta.ok) {
    throw new ErroApi(
      dados?.erro || 'Ocorreu um erro inesperado. Tente novamente.',
      resposta.status,
      dados?.detalhes || null
    );
  }

  return dados;
}

export const api = {
  get: (caminho) => requisitar(caminho),
  post: (caminho, corpo) => requisitar(caminho, { metodo: 'POST', corpo }),
  put: (caminho, corpo) => requisitar(caminho, { metodo: 'PUT', corpo }),
  patch: (caminho, corpo) => requisitar(caminho, { metodo: 'PATCH', corpo }),
  delete: (caminho) => requisitar(caminho, { metodo: 'DELETE' }),
};
