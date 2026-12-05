// =============================================================
// formulario.js — ler, preencher e validar formulários.
// Convenções usadas no HTML:
//   name="campo"            -> chave enviada para a API
//   data-tipo="numero"      -> converte o valor para número
//   data-validar="cpf"      -> aplica um validador personalizado
//   data-erro-para="campo"  -> <span> onde aparece o erro do campo
// =============================================================
import { validadoresPersonalizados } from './validacoes.js';

function camposComNome(formulario) {
  return [...formulario.elements].filter((elemento) => elemento.name);
}

export function preencherFormulario(formulario, dados = {}) {
  camposComNome(formulario).forEach((campo) => {
    const valor = dados[campo.name];
    if (valor === undefined) return; // mantém o valor padrão do HTML
    if (campo.type === 'checkbox') {
      campo.checked = Boolean(valor);
    } else {
      campo.value = valor === null ? '' : valor;
    }
  });
}

export function lerFormulario(formulario) {
  const dados = {};
  camposComNome(formulario).forEach((campo) => {
    if (campo.type === 'checkbox') {
      dados[campo.name] = campo.checked;
    } else if (campo.dataset.tipo === 'numero') {
      // Número vazio não é enviado (o servidor aplica o valor padrão)
      if (campo.value.trim() !== '') dados[campo.name] = Number(campo.value);
    } else {
      dados[campo.name] = campo.value.trim();
    }
  });
  return dados;
}

export function limparErros(formulario) {
  formulario.querySelectorAll('[data-erro-para]').forEach((span) => { span.textContent = ''; });
  formulario.querySelectorAll('[aria-invalid]').forEach((campo) => campo.removeAttribute('aria-invalid'));
}

function mostrarErroCampo(formulario, nomeCampo, mensagem) {
  const span = formulario.querySelector(`[data-erro-para="${nomeCampo}"]`);
  const campo = formulario.elements.namedItem(nomeCampo);
  if (span) span.textContent = mensagem;
  if (campo && campo.setAttribute) campo.setAttribute('aria-invalid', 'true');
  return Boolean(span);
}

// Mostra os erros que vieram do servidor ({ campo, mensagem }).
// Devolve as mensagens que não têm um campo correspondente na tela.
export function mostrarErrosServidor(formulario, detalhes = []) {
  return detalhes
    .filter(({ campo, mensagem }) => !mostrarErroCampo(formulario, campo, mensagem))
    .map(({ mensagem }) => mensagem);
}

// Mensagens em português, independentemente do idioma do navegador
function mensagemValidacao(campo) {
  const { validity } = campo;
  if (validity.customError) return campo.validationMessage;
  if (validity.valueMissing) return 'Campo obrigatório.';
  if (validity.tooShort) return `Informe pelo menos ${campo.minLength} caracteres.`;
  if (validity.tooLong) return `Informe no máximo ${campo.maxLength} caracteres.`;
  if (validity.typeMismatch && campo.type === 'email') return 'Informe um e-mail válido.';
  if (validity.rangeUnderflow) return `O valor mínimo é ${campo.min}.`;
  if (validity.rangeOverflow) return `O valor máximo é ${campo.max}.`;
  if (validity.stepMismatch) return 'Valor com casas decimais inválidas.';
  return 'Valor inválido.';
}

// Validação no navegador: regras do HTML (required, maxlength,
// type="email"...) + validadores personalizados (CPF, placa, telefone)
export function validarFormulario(formulario) {
  limparErros(formulario);
  let primeiroInvalido = null;

  camposComNome(formulario).forEach((campo) => {
    const regra = validadoresPersonalizados[campo.dataset.validar];
    if (regra) {
      const preenchido = campo.value.trim() !== '';
      campo.setCustomValidity(preenchido && !regra.validar(campo.value) ? regra.mensagem : '');
    }

    if (!campo.checkValidity()) {
      mostrarErroCampo(formulario, campo.name, mensagemValidacao(campo));
      primeiroInvalido = primeiroInvalido || campo;
    }
  });

  if (primeiroInvalido) primeiroInvalido.focus();
  return !primeiroInvalido;
}

// Preenche um <select> com opções vindas da API
export function preencherSelect(select, itens, { valor = 'id', texto, opcaoVazia } = {}) {
  const selecionado = select.value;
  select.replaceChildren();
  if (opcaoVazia !== undefined) select.append(new Option(opcaoVazia, ''));
  itens.forEach((item) => select.append(new Option(texto(item), item[valor])));
  if ([...select.options].some((opcao) => opcao.value === selecionado)) select.value = selecionado;
}
