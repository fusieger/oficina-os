// =============================================================
// layout.js — partes comuns a todas as páginas internas:
// usuário logado, menu conforme o perfil, menu mobile e logout.
// =============================================================
import { api } from './api.js';
import { mostrarAviso, ROTULOS_PERFIL } from './ui.js';

function configurarMenuMobile() {
  const botaoMenu = document.getElementById('botao-menu');
  const fundo = document.getElementById('fundo-menu');

  const alternarMenu = (abrir) => {
    document.body.classList.toggle('menu-aberto', abrir);
    botaoMenu.setAttribute('aria-expanded', String(abrir));
    fundo.hidden = !abrir;
  };

  botaoMenu.addEventListener('click', () => alternarMenu(!document.body.classList.contains('menu-aberto')));
  fundo.addEventListener('click', () => alternarMenu(false));
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') alternarMenu(false);
  });
}

function marcarPaginaAtual() {
  document.querySelectorAll('.menu-lateral nav a').forEach((link) => {
    if (link.getAttribute('href') === window.location.pathname) {
      link.setAttribute('aria-current', 'page');
    }
  });
}

function configurarLogout() {
  document.getElementById('botao-sair').addEventListener('click', async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      window.location.href = '/';
    }
  });
}

// Inicializa o layout e devolve o usuário logado
export async function iniciarLayout() {
  configurarMenuMobile();
  marcarPaginaAtual();
  configurarLogout();

  try {
    const { usuario } = await api.get('/auth/eu');
    document.body.dataset.perfil = usuario.perfil;
    document.getElementById('nome-usuario').textContent = usuario.nome;
    document.getElementById('perfil-usuario').textContent = ROTULOS_PERFIL[usuario.perfil];
    return usuario;
  } catch (erro) {
    mostrarAviso(erro.message, 'erro');
    throw erro;
  }
}
