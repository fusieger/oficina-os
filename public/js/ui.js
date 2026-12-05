// =============================================================
// ui.js — funções de interface reutilizadas por todas as páginas:
// criação de elementos, avisos, confirmação e formatação de dados.
// Todo texto vindo da API é inserido com textContent (nunca
// innerHTML), o que impede ataques XSS.
// =============================================================

// ---------- Criação de elementos ----------

export function criarElemento(tag, { classe, texto, atributos = {} } = {}, filhos = []) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto !== undefined && texto !== null) elemento.textContent = texto;
  Object.entries(atributos).forEach(([nome, valor]) => elemento.setAttribute(nome, valor));
  filhos.filter(Boolean).forEach((filho) => elemento.append(filho));
  return elemento;
}

// ---------- Avisos (toasts) ----------

export function mostrarAviso(mensagem, tipo = 'sucesso') {
  let container = document.getElementById('avisos');
  if (!container) {
    container = criarElemento('div', { classe: 'avisos', atributos: { id: 'avisos', 'aria-live': 'polite' } });
    document.body.append(container);
  }

  const aviso = criarElemento('div', {
    classe: `aviso aviso-${tipo}`,
    texto: mensagem,
    atributos: { role: tipo === 'erro' ? 'alert' : 'status' },
  });
  container.append(aviso);

  const duracao = tipo === 'erro' ? 6000 : 3500;
  setTimeout(() => aviso.remove(), duracao);
}

// ---------- Diálogo de confirmação ----------

export function confirmar(mensagem, { titulo = 'Confirmar exclusão', textoBotao = 'Excluir' } = {}) {
  return new Promise((resolver) => {
    const dialogo = criarElemento('dialog', { classe: 'dialogo dialogo-pequeno' });
    const formulario = criarElemento('form', { atributos: { method: 'dialog' } }, [
      criarElemento('header', { classe: 'dialogo-cabecalho' }, [criarElemento('h2', { texto: titulo })]),
      criarElemento('div', { classe: 'dialogo-corpo' }, [criarElemento('p', { texto: mensagem })]),
      criarElemento('footer', { classe: 'dialogo-rodape' }, [
        criarElemento('button', { classe: 'botao botao-secundario', texto: 'Cancelar', atributos: { value: 'nao' } }),
        criarElemento('button', { classe: 'botao botao-perigo', texto: textoBotao, atributos: { value: 'sim' } }),
      ]),
    ]);

    dialogo.append(formulario);
    document.body.append(dialogo);
    dialogo.addEventListener('close', () => {
      resolver(dialogo.returnValue === 'sim');
      dialogo.remove();
    });
    dialogo.showModal();
  });
}

// ---------- Estado de carregamento em botões ----------

export function definirCarregando(botao, carregando) {
  if (!botao) return;
  botao.disabled = carregando;
  botao.setAttribute('aria-busy', String(carregando));
}

// ---------- Formatação ----------

const formatadorMoeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function formatarMoeda(valor) {
  return formatadorMoeda.format(Number(valor) || 0);
}

// Aceita "AAAA-MM-DD" (sem fuso) ou data/hora ISO
export function formatarData(valor) {
  if (!valor) return '—';
  const somenteData = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  if (somenteData) return `${somenteData[3]}/${somenteData[2]}/${somenteData[1]}`;
  return new Date(valor).toLocaleDateString('pt-BR');
}

export function formatarDataHora(valor) {
  if (!valor) return '—';
  return new Date(valor).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export function formatarCpf(cpf) {
  const d = String(cpf || '').replace(/\D/g, '');
  return d.length === 11 ? `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}` : cpf || '—';
}

export function formatarTelefone(telefone) {
  const d = String(telefone || '').replace(/\D/g, '');
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return telefone || '—';
}

// Placa antiga ganha hífen (ABC-1234); Mercosul fica como está (ABC1D23)
export function formatarPlaca(placa) {
  const p = String(placa || '').toUpperCase();
  return /^[A-Z]{3}\d{4}$/.test(p) ? `${p.slice(0, 3)}-${p.slice(3)}` : p;
}

export const ROTULOS_STATUS = {
  aberta: 'Aberta',
  em_andamento: 'Em andamento',
  concluida: 'Concluída',
  cancelada: 'Cancelada',
};

export const ROTULOS_PERFIL = {
  admin: 'Administrador',
  mecanico: 'Mecânico',
};

export function criarEtiqueta(texto, variante) {
  return criarElemento('span', { classe: `etiqueta etiqueta-${variante}`, texto });
}

export function criarEtiquetaStatus(status) {
  return criarEtiqueta(ROTULOS_STATUS[status] || status, status);
}

export function criarPlaca(placa) {
  return criarElemento('span', { classe: 'placa', texto: formatarPlaca(placa) });
}

// Data de hoje no formato AAAA-MM-DD (horário local)
export function hojeIso() {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

// Espera o usuário parar de digitar antes de executar (evita uma
// requisição a cada tecla nos campos de busca)
export function aguardarDigitacao(funcao, espera = 350) {
  let temporizador;
  return (...argumentos) => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => funcao(...argumentos), espera);
  };
}
