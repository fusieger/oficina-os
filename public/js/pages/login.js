// js/pages/login.js
import { obterToken } from '../api.js';
import { fazerLogin } from '../auth.js';
import {
  mostrarMensagem,
  esconderMensagem,
  marcarErroCampo,
  limparErroCampo,
  definirCarregando,
} from '../ui.js';

const formulario = document.getElementById('formulario-login');
const campoEmail = document.getElementById('campo-email');
const campoSenha = document.getElementById('campo-senha');
const erroEmail = document.getElementById('erro-email');
const erroSenha = document.getElementById('erro-senha');
const mensagemLogin = document.getElementById('mensagem-login');
const botaoEntrar = document.getElementById('botao-entrar');

// Já logado? Vai direto para o dashboard.
if (obterToken()) {
  window.location.replace('dashboard.html');
}

// Veio redirecionado por sessão expirada?
if (new URLSearchParams(window.location.search).get('sessao') === 'expirada') {
  mostrarMensagem(mensagemLogin, 'Sua sessão expirou. Faça login novamente.', 'aviso');
}

/** Validação no cliente (o servidor valida de novo). */
function validarFormulario() {
  let valido = true;
  limparErroCampo(campoEmail, erroEmail);
  limparErroCampo(campoSenha, erroSenha);

  if (!campoEmail.value.trim()) {
    marcarErroCampo(campoEmail, erroEmail, 'Informe o e-mail.');
    valido = false;
  } else if (!campoEmail.validity.valid) {
    marcarErroCampo(campoEmail, erroEmail, 'Informe um e-mail válido.');
    valido = false;
  }

  if (!campoSenha.value) {
    marcarErroCampo(campoSenha, erroSenha, 'Informe a senha.');
    valido = false;
  }

  return valido;
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  esconderMensagem(mensagemLogin);

  if (!validarFormulario()) return;

  definirCarregando(botaoEntrar, true, 'Entrando...');
  try {
    await fazerLogin(campoEmail.value.trim(), campoSenha.value);
    window.location.replace('dashboard.html');
  } catch (erro) {
    mostrarMensagem(mensagemLogin, erro.message, 'erro');
    campoSenha.value = '';
    campoSenha.focus();
  } finally {
    definirCarregando(botaoEntrar, false);
  }
});
