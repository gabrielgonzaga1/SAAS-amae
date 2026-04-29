import { useState } from 'react';
import { Plus, ShoppingCart, Trash2, X, UserPlus } from 'lucide-react';
import type { Produto, Venda, Cliente } from '../types';

interface Props {
  produtos: Produto[];
  clientes: Cliente[];
  vendas: Venda[];
  registrarVenda: (v: Omit<Venda, 'id' | 'total'>) => void;
  removerVenda: (id: string) => void;
  adicionarCliente: (c: Omit<Cliente, 'id' | 'criadoEm' | 'totalGasto' | 'quantidadeCompras'>) => void;
}

function formatarDinheiro(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function Vendas({ produtos, clientes, vendas, registrarVenda, removerVenda, adicionarCliente }: Props) {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [mostrarNovoCliente, setMostrarNovoCliente] = useState(false);
  const [produtoId, setProdutoId] = useState('');
  const [quantidade, setQuantidade] = useState(1);
  const [clienteId, setClienteId] = useState('');
  const [clienteNome, setClienteNome] = useState('');
  const [data, setData] = useState(new Date().toISOString().split('T')[0]);
  const [filtroMes, setFiltroMes] = useState('');
  
  // Form novo cliente
  const [novoClienteNome, setNovoClienteNome] = useState('');
  const [novoClienteTelefone, setNovoClienteTelefone] = useState('');
  const [novoClienteEmail, setNovoClienteEmail] = useState('');

  const produtoSelecionado = produtos.find(p => p.id === produtoId);
  const produtosDisponiveis = produtos.filter(p => p.quantidade > 0);

  const salvar = () => {
    if (!produtoSelecionado || quantidade <= 0) return;
    registrarVenda({
      produtoId: produtoSelecionado.id,
      produtoNome: produtoSelecionado.nome,
      quantidade,
      precoUnitario: produtoSelecionado.precoVenda,
      clienteId: clienteId || undefined,
      clienteNome: clienteNome || undefined,
      data,
    });
    setMostrarForm(false);
    setProdutoId('');
    setQuantidade(1);
    setClienteId('');
    setClienteNome('');
    setData(new Date().toISOString().split('T')[0]);
  };

  const salvarNovoCliente = () => {
    if (!novoClienteNome.trim()) return;
    adicionarCliente({
      nome: novoClienteNome,
      telefone: novoClienteTelefone,
      email: novoClienteEmail || undefined,
      observacoes: undefined,
    });
    setMostrarNovoCliente(false);
    setNovoClienteNome('');
    setNovoClienteTelefone('');
    setNovoClienteEmail('');
  };

  const vendasFiltradas = filtroMes
    ? vendas.filter(v => v.data.startsWith(filtroMes))
    : vendas;

  const totalFiltrado = vendasFiltradas.reduce((acc, v) => acc + v.total, 0);

  const meses = [...new Set(vendas.map(v => v.data.slice(0, 7)))].sort().reverse();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">🛒 Vendas</h1>
          <p className="text-gray-500 mt-1">{vendas.length} vendas realizadas</p>
        </div>
        <button
          onClick={() => setMostrarForm(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Nova Venda
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <select
          value={filtroMes}
          onChange={e => setFiltroMes(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none bg-white"
        >
          <option value="">Todos os meses</option>
          {meses.map(m => (
            <option key={m} value={m}>
              {new Date(m + '-01').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </option>
          ))}
        </select>
        <div className="bg-emerald-50 px-4 py-2 rounded-xl text-emerald-700 font-medium text-sm">
          Total: {formatarDinheiro(totalFiltrado)} ({vendasFiltradas.length} vendas)
        </div>
      </div>

      {/* Modal Nova Venda */}
      {mostrarForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setMostrarForm(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">🛒 Registrar Venda</h2>
              <button onClick={() => setMostrarForm(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Produto *</label>
                <select
                  value={produtoId}
                  onChange={e => {
                    setProdutoId(e.target.value);
                    setQuantidade(1);
                  }}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                >
                  <option value="">Selecione um produto</option>
                  {produtosDisponiveis.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.nome} - {p.tamanho} {p.cor ? `(${p.cor})` : ''} - {formatarDinheiro(p.precoVenda)} ({p.quantidade} disp.)
                    </option>
                  ))}
                </select>
                {produtosDisponiveis.length === 0 && (
                  <p className="text-xs text-red-500 mt-1">Nenhum produto disponível no estoque!</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Quantidade</label>
                  <input
                    type="number"
                    min="1"
                    max={produtoSelecionado?.quantidade || 1}
                    value={quantidade}
                    onChange={e => setQuantidade(parseInt(e.target.value) || 1)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                  />
                  {produtoSelecionado && (
                    <p className="text-xs text-gray-400 mt-1">Máx: {produtoSelecionado.quantidade}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Data</label>
                  <input
                    type="date"
                    value={data}
                    onChange={e => setData(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Cliente (opcional)</label>
                <div className="flex gap-2">
                  <select
                    value={clienteId}
                    onChange={e => {
                      setClienteId(e.target.value);
                      const cliente = clientes.find(c => c.id === e.target.value);
                      setClienteNome(cliente?.nome || '');
                    }}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                  >
                    <option value="">Selecione</option>
                    {clientes.map(c => (
                      <option key={c.id} value={c.id}>{c.nome}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => setMostrarNovoCliente(true)}
                    className="px-3 py-2 bg-violet-100 text-violet-600 rounded-xl hover:bg-violet-200 transition-colors"
                    title="Novo cliente"
                  >
                    <UserPlus className="w-5 h-5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={clienteNome}
                  onChange={e => {
                    setClienteNome(e.target.value);
                    setClienteId('');
                  }}
                  placeholder="Ou digite o nome"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none mt-2"
                />
              </div>
              {produtoSelecionado && (
                <div className="bg-violet-50 rounded-xl p-4 space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Preço unitário:</span>
                    <span className="text-gray-700">{formatarDinheiro(produtoSelecionado.precoVenda)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Quantidade:</span>
                    <span className="text-gray-700">{quantidade}x</span>
                  </div>
                  <div className="flex justify-between font-bold text-base pt-2 border-t border-violet-200">
                    <span className="text-violet-700">Total:</span>
                    <span className="text-violet-700">{formatarDinheiro(produtoSelecionado.precoVenda * quantidade)}</span>
                  </div>
                  {produtoSelecionado.precoCompra > 0 && (
                    <div className="flex justify-between text-sm pt-1">
                      <span className="text-emerald-600">Lucro:</span>
                      <span className="text-emerald-600 font-medium">
                        {formatarDinheiro((produtoSelecionado.precoVenda - produtoSelecionado.precoCompra) * quantidade)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="p-5 border-t border-gray-100 flex gap-3 justify-end">
              <button
                onClick={() => setMostrarForm(false)}
                className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={salvar}
                disabled={!produtoSelecionado || quantidade <= 0}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Registrar Venda
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Novo Cliente */}
      {mostrarNovoCliente && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setMostrarNovoCliente(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">👤 Novo Cliente</h2>
              <button onClick={() => setMostrarNovoCliente(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Nome *</label>
                <input
                  type="text"
                  value={novoClienteNome}
                  onChange={e => setNovoClienteNome(e.target.value)}
                  placeholder="Ex: Maria Silva"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Telefone</label>
                <input
                  type="tel"
                  value={novoClienteTelefone}
                  onChange={e => setNovoClienteTelefone(e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Email (opcional)</label>
                <input
                  type="email"
                  value={novoClienteEmail}
                  onChange={e => setNovoClienteEmail(e.target.value)}
                  placeholder="email@exemplo.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                />
              </div>
            </div>
            <div className="p-5 border-t border-gray-100 flex gap-3 justify-end">
              <button
                onClick={() => setMostrarNovoCliente(false)}
                className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={salvarNovoCliente}
                disabled={!novoClienteNome.trim()}
                className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Salvar Cliente
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lista de Vendas */}
      {vendasFiltradas.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
          <ShoppingCart className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-500">Nenhuma venda registrada</h3>
          <p className="text-gray-400 mt-1">Clique em "Nova Venda" para começar!</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-gray-400 uppercase px-5 py-3">Produto</th>
                  <th className="text-left text-xs font-semibold text-gray-400 uppercase px-5 py-3">Cliente</th>
                  <th className="text-center text-xs font-semibold text-gray-400 uppercase px-5 py-3">Qtd</th>
                  <th className="text-right text-xs font-semibold text-gray-400 uppercase px-5 py-3">Total</th>
                  <th className="text-center text-xs font-semibold text-gray-400 uppercase px-5 py-3">Data</th>
                  <th className="text-center text-xs font-semibold text-gray-400 uppercase px-5 py-3 w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {vendasFiltradas.map(v => (
                  <tr key={v.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <span className="font-medium text-gray-700 text-sm">{v.produtoNome}</span>
                    </td>
                    <td className="px-5 py-3 text-sm text-gray-500">{v.clienteNome || '—'}</td>
                    <td className="px-5 py-3 text-center text-sm text-gray-600">{v.quantidade}</td>
                    <td className="px-5 py-3 text-right font-semibold text-emerald-600 text-sm">{formatarDinheiro(v.total)}</td>
                    <td className="px-5 py-3 text-center text-sm text-gray-500">{new Date(v.data).toLocaleDateString('pt-BR')}</td>
                    <td className="px-5 py-3 text-center">
                      <button
                        onClick={() => {
                          if (confirm('Remover esta venda?')) removerVenda(v.id);
                        }}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
