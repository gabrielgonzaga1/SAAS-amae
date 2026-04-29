import { useLocalStorage } from './useLocalStorage';
import type { Produto, Transacao, Venda, Cliente, Fornecedor } from '../types';

export function useStore() {
  const [produtos, setProdutos] = useLocalStorage<Produto[]>('dmeninas-produtos', []);
  const [transacoes, setTransacoes] = useLocalStorage<Transacao[]>('dmeninas-transacoes', []);
  const [vendas, setVendas] = useLocalStorage<Venda[]>('dmeninas-vendas', []);
  const [clientes, setClientes] = useLocalStorage<Cliente[]>('dmeninas-clientes', []);
  const [fornecedores, setFornecedores] = useLocalStorage<Fornecedor[]>('dmeninas-fornecedores', []);

  const gerarId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  // Produtos
  const adicionarProduto = (p: Omit<Produto, 'id' | 'criadoEm'>) => {
    const novo: Produto = { ...p, id: gerarId(), criadoEm: new Date().toISOString() };
    setProdutos(prev => [novo, ...prev]);

    // Registrar custo como saída financeira
    if (p.precoCompra > 0 && p.quantidade > 0) {
      adicionarTransacao({
        tipo: 'saida',
        categoria: 'Compra de Estoque',
        descricao: `Compra: ${p.quantidade}x ${p.nome}`,
        valor: p.precoCompra * p.quantidade,
        data: new Date().toISOString().split('T')[0],
        produtoId: novo.id,
      });
    }
  };

  const editarProduto = (id: string, dados: Partial<Produto>) => {
    setProdutos(prev => prev.map(p => p.id === id ? { ...p, ...dados } : p));
  };

  const removerProduto = (id: string) => {
    setProdutos(prev => prev.filter(p => p.id !== id));
  };

  // Transações
  const adicionarTransacao = (t: Omit<Transacao, 'id'>) => {
    const nova: Transacao = { ...t, id: gerarId() };
    setTransacoes(prev => [nova, ...prev]);
  };

  const removerTransacao = (id: string) => {
    setTransacoes(prev => prev.filter(t => t.id !== id));
  };

  // Vendas
  const registrarVenda = (v: Omit<Venda, 'id' | 'total'>) => {
    const total = v.quantidade * v.precoUnitario;
    const clienteNome = v.clienteNome || 'Sem cliente';
    const nova: Venda = { ...v, id: gerarId(), total, clienteNome };
    setVendas(prev => [nova, ...prev]);

    // Atualizar estoque
    setProdutos(prev =>
      prev.map(p =>
        p.id === v.produtoId
          ? { ...p, quantidade: Math.max(0, p.quantidade - v.quantidade) }
          : p
      )
    );

    // Atualizar cliente se existir
    if (v.clienteId) {
      setClientes(prev =>
        prev.map(c =>
          c.id === v.clienteId
            ? {
                ...c,
                totalGasto: c.totalGasto + total,
                quantidadeCompras: c.quantidadeCompras + 1,
                ultimaCompra: v.data,
              }
            : c
        )
      );
    }

    // Registrar entrada financeira
    adicionarTransacao({
      tipo: 'entrada',
      categoria: 'Venda',
      descricao: `Venda: ${v.quantidade}x ${v.produtoNome}${clienteNome !== 'Sem cliente' ? ` - ${clienteNome}` : ''}`,
      valor: total,
      data: v.data,
      produtoId: v.produtoId,
    });
  };

  const removerVenda = (id: string) => {
    setVendas(prev => prev.filter(v => v.id !== id));
  };

  // Clientes
  const adicionarCliente = (c: Omit<Cliente, 'id' | 'criadoEm' | 'totalGasto' | 'quantidadeCompras'>) => {
    const novo: Cliente = {
      ...c,
      id: gerarId(),
      criadoEm: new Date().toISOString(),
      totalGasto: 0,
      quantidadeCompras: 0,
    };
    setClientes(prev => [novo, ...prev]);
  };

  const editarCliente = (id: string, dados: Partial<Cliente>) => {
    setClientes(prev => prev.map(c => c.id === id ? { ...c, ...dados } : c));
  };

  const removerCliente = (id: string) => {
    setClientes(prev => prev.filter(c => c.id !== id));
  };

  // Fornecedores
  const adicionarFornecedor = (f: Omit<Fornecedor, 'id' | 'criadoEm' | 'totalComprado' | 'quantidadePedidos'>) => {
    const novo: Fornecedor = {
      ...f,
      id: gerarId(),
      criadoEm: new Date().toISOString(),
      totalComprado: 0,
      quantidadePedidos: 0,
    };
    setFornecedores(prev => [novo, ...prev]);
  };

  const editarFornecedor = (id: string, dados: Partial<Fornecedor>) => {
    setFornecedores(prev => prev.map(f => f.id === id ? { ...f, ...dados } : f));
  };

  const removerFornecedor = (id: string) => {
    setFornecedores(prev => prev.filter(f => f.id !== id));
  };

  // Cálculos
  const totalEntradas = transacoes
    .filter(t => t.tipo === 'entrada')
    .reduce((acc, t) => acc + t.valor, 0);

  const totalSaidas = transacoes
    .filter(t => t.tipo === 'saida')
    .reduce((acc, t) => acc + t.valor, 0);

  const saldo = totalEntradas - totalSaidas;

  const totalProdutos = produtos.reduce((acc, p) => acc + p.quantidade, 0);

  const valorEstoque = produtos.reduce((acc, p) => acc + p.precoVenda * p.quantidade, 0);

  const produtosBaixoEstoque = produtos.filter(p => p.quantidade <= 2);

  // Lucro = Vendas - Custo dos produtos vendidos
  const custoProdutosVendidos = vendas.reduce((acc, v) => {
    const produto = produtos.find(p => p.id === v.produtoId);
    return acc + (produto?.precoCompra || 0) * v.quantidade;
  }, 0);
  const lucro = totalEntradas - custoProdutosVendidos;

  return {
    produtos,
    transacoes,
    vendas,
    clientes,
    fornecedores,
    adicionarProduto,
    editarProduto,
    removerProduto,
    adicionarTransacao,
    removerTransacao,
    registrarVenda,
    removerVenda,
    adicionarCliente,
    editarCliente,
    removerCliente,
    adicionarFornecedor,
    editarFornecedor,
    removerFornecedor,
    totalEntradas,
    totalSaidas,
    saldo,
    totalProdutos,
    valorEstoque,
    produtosBaixoEstoque,
    custoProdutosVendidos,
    lucro,
  };
}
