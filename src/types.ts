export interface Produto {
  id: string;
  nome: string;
  categoria: string;
  tamanho: string;
  cor: string;
  precoCompra: number;
  precoVenda: number;
  quantidade: number;
  criadoEm: string;
}

export interface Transacao {
  id: string;
  tipo: 'entrada' | 'saida';
  categoria: string;
  descricao: string;
  valor: number;
  data: string;
  produtoId?: string;
}

export interface Venda {
  id: string;
  produtoId: string;
  produtoNome: string;
  quantidade: number;
  precoUnitario: number;
  total: number;
  clienteId?: string;
  clienteNome?: string;
  data: string;
}

export interface Cliente {
  id: string;
  nome: string;
  telefone: string;
  email?: string;
  observacoes?: string;
  totalGasto: number;
  quantidadeCompras: number;
  ultimaCompra?: string;
  criadoEm: string;
}

export interface Fornecedor {
  id: string;
  nome: string;
  telefone: string;
  email?: string;
  endereco?: string;
  observacoes?: string;
  totalComprado: number;
  quantidadePedidos: number;
  ultimoPedido?: string;
  criadoEm: string;
}

export type Pagina = 'dashboard' | 'produtos' | 'vendas' | 'financeiro' | 'clientes' | 'fornecedores' | 'relatorios';
