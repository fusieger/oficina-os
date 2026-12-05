// Tela de clientes
import { iniciarLayout } from '../layout.js';
import { criarPaginaCrud } from '../paginaCrud.js';
import { criarElemento, formatarCpf, formatarTelefone } from '../ui.js';

const pagina = criarPaginaCrud({
  recurso: '/clientes',
  textos: {
    novo: 'Novo cliente',
    editar: 'Editar cliente',
    criado: 'Cliente cadastrado com sucesso.',
    atualizado: 'Cliente atualizado com sucesso.',
    excluido: 'Cliente excluído.',
    confirmarExclusao: (cliente) => `Deseja excluir o cliente "${cliente.nome}"? Esta ação não pode ser desfeita.`,
  },
  colunas: [
    { rotulo: 'Nome', valor: (c) => criarElemento('span', { classe: 'texto-principal', texto: c.nome }) },
    { rotulo: 'CPF', valor: (c) => formatarCpf(c.cpf) },
    { rotulo: 'Telefone', valor: (c) => formatarTelefone(c.telefone) },
    { rotulo: 'E-mail', valor: (c) => c.email || '—' },
  ],
});

iniciarLayout().then(() => pagina.iniciar()).catch(() => {});
