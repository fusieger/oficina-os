// js/auth.js
// Login, logout e proteção das páginas no frontend.
// IMPORTANTE: isto só melhora a navegação. A segurança de verdade está
// no backend (middlewares autenticar/autorizar), que recusa com 401/403.
import { api, salvarSessao, limparSessao, obterToken, obterUsuario } from './api.js';

export async function fazerLogin(email, senha) {
  const { token, usuario } = await api.post('/auth/login', { email, senha });
  salvarSessao(token, usuario);
  return usuario;
}

export function sair() {
  limparSessao();
  window.location.href = 'index.html';
}

/**
 * Deve ser a primeira chamada de toda página interna.
 * Sem sessão -> login. Perfil sem permissão -> dashboard.
 * @param {string[]} perfisPermitidos ex.: ['admin'] ou ['admin', 'mecanico']
 * @returns {object|null} usuário logado
 */
export function protegerPagina(perfisPermitidos) {
  const usuario = obterUsuario();

  if (!obterToken() || !usuario) {
    window.location.replace('index.html');
    return null;
  }
  if (!perfisPermitidos.includes(usuario.perfil)) {
    window.location.replace('dashboard.html');
    return null;
  }
  return usuario;
}

/** Remove da tela elementos marcados com data-perfil que não sejam do usuário. */
export function aplicarPerfilNaTela(usuario) {
  document.querySelectorAll('[data-perfil]').forEach((elemento) => {
    const perfis = elemento.dataset.perfil.split(',').map((perfil) => perfil.trim());
    if (!perfis.includes(usuario.perfil)) elemento.remove();
  });
}

const NOMES_PERFIS = { admin: 'Administrador', mecanico: 'Mecânico' };

/** Preenche o cabeçalho (nome, perfil, sair, menu mobile). */
export function montarCabecalho(usuario) {
  document.getElementById('nome-usuario').textContent = usuario.nome;
  document.getElementById('perfil-usuario').textContent = NOMES_PERFIS[usuario.perfil] || usuario.perfil;
  document.getElementById('botao-sair').addEventListener('click', sair);

  const botaoMenu = document.getElementById('botao-menu');
  const menu = document.getElementById('menu-principal');
  botaoMenu.addEventListener('click', () => {
    const aberto = menu.classList.toggle('menu--aberto');
    botaoMenu.setAttribute('aria-expanded', String(aberto));
  });

  aplicarPerfilNaTela(usuario);
}
