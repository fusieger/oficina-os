// Tela de veículos
import { api } from '../api.js';
import { iniciarLayout } from '../layout.js';
import { criarPaginaCrud } from '../paginaCrud.js';
import { criarElemento, criarPlaca, formatarPlaca, mostrarAviso } from '../ui.js';
import { preencherSelect } from '../formulario.js';

const selectClienteFiltro = document.getElementById('filtro-cliente');
const selectClienteForm = document.getElementById('veiculo-cliente');

// Lista de clientes para os selects (filtro e formulário)
async function carregarClientes() {
  const clientes = await api.get('/clientes', { ordenarPor: 'nome' });
  preencherSelect(selectClienteFiltro, clientes, { texto: (c) => c.nome, opcaoVazia: 'Todos' });
  preencherSelect(selectClienteForm, clientes, { texto: (c) => c.nome, opcaoVazia: 'Selecione o cliente' });
}

const pagina = criarPaginaCrud({
  recurso: '/veiculos',
  textos: {
    novo: 'Novo veículo',
    editar: 'Editar veículo',
    criado: 'Veículo cadastrado com sucesso.',
    atualizado: 'Veículo atualizado com sucesso.',
    excluido: 'Veículo excluído.',
    confirmarExclusao: (v) => `Deseja excluir o veículo ${formatarPlaca(v.placa)} (${v.modelo})?`,
  },
  colunas: [
    { rotulo: 'Placa', valor: (v) => criarPlaca(v.placa) },
    { rotulo: 'Marca', valor: (v) => v.marca },
    { rotulo: 'Modelo', valor: (v) => criarElemento('span', { classe: 'texto-principal', texto: v.modelo }) },
    { rotulo: 'Ano', valor: (v) => String(v.ano), classe: 'numero' },
    { rotulo: 'Cliente', valor: (v) => v.cliente?.nome },
  ],
  // Atualiza a lista de clientes sempre que o formulário abre
  aoAbrirFormulario: async (formulario, veiculo) => {
    await carregarClientes();
    if (veiculo) selectClienteForm.value = veiculo.clienteId;
  },
});

iniciarLayout()
  .then(async () => {
    try {
      await carregarClientes();
    } catch (erro) {
      mostrarAviso(erro.message, 'erro');
    }
    // Permite abrir a tela já filtrada: /veiculos?clienteId=3
    const clienteId = new URLSearchParams(window.location.search).get('clienteId');
    if (clienteId) selectClienteFiltro.value = clienteId;
    return pagina.iniciar();
  })
  .catch(() => {});
