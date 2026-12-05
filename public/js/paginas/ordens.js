// Tela de ordens de serviço
//  - admin: cria, edita, exclui e atualiza qualquer OS
//  - mecânico: vê só as dele e atualiza status/observações
import { api } from '../api.js';
import { iniciarLayout } from '../layout.js';
import { criarPaginaCrud } from '../paginaCrud.js';
import {
  criarElemento,
  criarEtiquetaStatus,
  criarPlaca,
  formatarData,
  formatarMoeda,
  formatarPlaca,
  hojeIso,
  mostrarAviso,
  definirCarregando,
  ROTULOS_STATUS,
} from '../ui.js';
import {
  preencherSelect,
  lerFormulario,
  validarFormulario,
  limparErros,
  mostrarErrosServidor,
} from '../formulario.js';

let usuario = null;
let servicosCadastrados = [];

const campos = {
  filtroMecanico: document.getElementById('filtro-mecanico'),
  filtroServico: document.getElementById('filtro-servico'),
  veiculo: document.getElementById('ordem-veiculo'),
  servico: document.getElementById('ordem-servico'),
  mecanico: document.getElementById('ordem-mecanico'),
  valor: document.getElementById('ordem-valor'),
};

const ehAdmin = () => usuario?.perfil === 'admin';
const estaEncerrada = (ordem) => ['concluida', 'cancelada'].includes(ordem.status);

// Previsão vencida para OS que ainda não terminou
function estaAtrasada(ordem) {
  return !estaEncerrada(ordem) && ordem.dataPrevisao && ordem.dataPrevisao < hojeIso();
}

// ---------- Opções dos selects (somente admin) ----------

async function carregarOpcoes() {
  const [mecanicos, servicos, veiculos] = await Promise.all([
    api.get('/usuarios', { perfil: 'mecanico', ordenarPor: 'nome' }),
    api.get('/servicos', { ordenarPor: 'nome' }),
    api.get('/veiculos', { ordenarPor: 'placa' }),
  ]);
  servicosCadastrados = servicos;

  preencherSelect(campos.filtroMecanico, mecanicos, { texto: (m) => m.nome, opcaoVazia: 'Todos' });
  preencherSelect(campos.filtroServico, servicos, { texto: (s) => s.nome, opcaoVazia: 'Todos' });
  preencherSelect(campos.mecanico, mecanicos.filter((m) => m.ativo), {
    texto: (m) => m.nome,
    opcaoVazia: 'Selecione o mecânico',
  });
  preencherSelect(campos.servico, servicos.filter((s) => s.ativo), {
    texto: (s) => `${s.nome} — ${formatarMoeda(s.precoBase)}`,
    opcaoVazia: 'Selecione o serviço',
  });
  preencherSelect(campos.veiculo, veiculos, {
    texto: (v) => `${formatarPlaca(v.placa)} — ${v.marca} ${v.modelo} (${v.cliente?.nome ?? 'sem cliente'})`,
    opcaoVazia: 'Selecione o veículo',
  });
}

// Mostra o preço base do serviço como sugestão no campo valor
function atualizarSugestaoValor() {
  const servico = servicosCadastrados.find((s) => String(s.id) === campos.servico.value);
  campos.valor.placeholder = servico ? `Preço base: ${formatarMoeda(servico.precoBase)}` : '';
}

// ---------- Listagem e formulário completo ----------

const colunas = [
  {
    rotulo: 'OS',
    valor: (o) => [
      criarElemento('span', { classe: 'texto-principal', texto: `#${o.id}` }),
      criarElemento('span', { classe: 'texto-secundario', texto: formatarData(o.dataAbertura) }),
    ],
  },
  {
    rotulo: 'Veículo',
    valor: (o) => [
      criarPlaca(o.veiculo.placa),
      criarElemento('span', { classe: 'texto-secundario', texto: `${o.veiculo.marca} ${o.veiculo.modelo}` }),
    ],
  },
  { rotulo: 'Cliente', valor: (o) => o.veiculo.cliente?.nome },
  { rotulo: 'Serviço', valor: (o) => o.servico.nome },
  { rotulo: 'Mecânico', valor: (o) => o.mecanico.nome, somenteAdmin: true },
  {
    rotulo: 'Previsão',
    valor: (o) =>
      criarElemento('span', {
        classe: estaAtrasada(o) ? 'atrasada' : '',
        texto: formatarData(o.dataPrevisao) + (estaAtrasada(o) ? ' (atrasada)' : ''),
      }),
  },
  { rotulo: 'Status', valor: (o) => criarEtiquetaStatus(o.status) },
  { rotulo: 'Valor', valor: (o) => formatarMoeda(o.valor), classe: 'numero' },
];

const pagina = criarPaginaCrud({
  recurso: '/ordens',
  textos: {
    novo: 'Nova ordem de serviço',
    editar: 'Editar ordem de serviço',
    criado: 'Ordem de serviço aberta com sucesso.',
    atualizado: 'Ordem de serviço atualizada.',
    excluido: 'Ordem de serviço excluída.',
    confirmarExclusao: (o) => `Deseja excluir a OS #${o.id} (${formatarPlaca(o.veiculo.placa)} — ${o.servico.nome})?`,
  },
  // A coluna "Mecânico" só faz sentido para o admin
  get colunas() {
    return ehAdmin() ? colunas : colunas.filter((coluna) => !coluna.somenteAdmin);
  },
  paraFormulario: (o) => ({
    veiculoId: o.veiculoId,
    servicoId: o.servicoId,
    mecanicoId: o.mecanicoId,
    dataPrevisao: o.dataPrevisao,
    status: o.status,
    valor: o.valor,
    observacoes: o.observacoes,
  }),
  aoAbrirFormulario: async (formulario, ordem) => {
    await carregarOpcoes();
    if (ordem) {
      campos.veiculo.value = ordem.veiculoId;
      campos.servico.value = ordem.servicoId;
      campos.mecanico.value = ordem.mecanicoId;
    }
    atualizarSugestaoValor();
  },
  // Admin: editar/excluir (o status muda pelo "Editar").
  // Mecânico: só "Andamento", desabilitado em OS já encerrada.
  acoesLinha: (ordem, acoesPadrao) => {
    if (ehAdmin()) return acoesPadrao;
    return [{ texto: 'Andamento', aoClicar: () => abrirAndamento(ordem), desabilitado: estaEncerrada(ordem) }];
  },
});

campos.servico.addEventListener('change', atualizarSugestaoValor);

// ---------- Diálogo de andamento (status + observações) ----------

const dialogoAndamento = document.getElementById('dialogo-andamento');
const formAndamento = document.getElementById('form-andamento');
const resumoAndamento = document.getElementById('resumo-andamento');
const statusAndamento = document.getElementById('andamento-status');
let ordemEmAndamento = null;

function preencherResumo(ordem) {
  const itens = [
    ['OS', `#${ordem.id}`],
    ['Veículo', `${formatarPlaca(ordem.veiculo.placa)} — ${ordem.veiculo.marca} ${ordem.veiculo.modelo}`],
    ['Cliente', ordem.veiculo.cliente?.nome ?? '—'],
    ['Serviço', ordem.servico.nome],
    ['Previsão', formatarData(ordem.dataPrevisao)],
  ];
  resumoAndamento.replaceChildren(
    ...itens.flatMap(([rotulo, valor]) => [criarElemento('dt', { texto: rotulo }), criarElemento('dd', { texto: valor })])
  );
}

function abrirAndamento(ordem) {
  ordemEmAndamento = ordem;
  formAndamento.reset();
  limparErros(formAndamento);
  preencherResumo(ordem);

  // Mecânico não pode cancelar uma OS
  const status = ehAdmin() ? Object.keys(ROTULOS_STATUS) : ['aberta', 'em_andamento', 'concluida'];
  statusAndamento.replaceChildren(...status.map((s) => new Option(ROTULOS_STATUS[s], s)));
  statusAndamento.value = ordem.status;
  formAndamento.elements.observacoes.value = ordem.observacoes || '';

  dialogoAndamento.showModal();
}

formAndamento.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  if (!validarFormulario(formAndamento)) return;

  const botao = formAndamento.querySelector('[type="submit"]');
  definirCarregando(botao, true);
  try {
    await api.patch(`/ordens/${ordemEmAndamento.id}/andamento`, lerFormulario(formAndamento));
    dialogoAndamento.close();
    mostrarAviso(`OS #${ordemEmAndamento.id} atualizada.`);
    await pagina.carregar();
  } catch (erro) {
    const semCampo = mostrarErrosServidor(formAndamento, erro.detalhes);
    mostrarAviso([erro.message, ...semCampo].join(' '), 'erro');
  } finally {
    definirCarregando(botao, false);
  }
});

dialogoAndamento.querySelectorAll('[data-fechar]').forEach((botao) => {
  botao.addEventListener('click', () => dialogoAndamento.close());
});

// ---------- Inicialização ----------

// Filtros vindos da URL, ex.: /ordens?status=aberta (links do dashboard)
function aplicarFiltrosDaUrl() {
  const filtros = document.getElementById('form-filtros');
  new URLSearchParams(window.location.search).forEach((valor, chave) => {
    const campo = filtros.elements.namedItem(chave);
    if (campo) campo.value = valor;
  });
}

iniciarLayout()
  .then(async (usuarioLogado) => {
    usuario = usuarioLogado;
    if (ehAdmin()) {
      try {
        await carregarOpcoes();
      } catch (erro) {
        mostrarAviso(erro.message, 'erro');
      }
    }
    aplicarFiltrosDaUrl();
    return pagina.iniciar();
  })
  .catch(() => {});
