import { useState } from 'react';
import { Plus, Search, Edit2, Trash2, X, Package } from 'lucide-react';
import type { Produto } from '../types';

interface Props {
  produtos: Produto[];
  adicionarProduto: (p: Omit<Produto, 'id' | 'criadoEm'>) => void;
  editarProduto: (id: string, dados: Partial<Produto>) => void;
  removerProduto: (id: string) => void;
}

const categorias = ['Vestido', 'Blusa', 'Calça', 'Saia', 'Short', 'Jaqueta', 'Macacão', 'Conjunto', 'Acessório', 'Outro'];
const tamanhos = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'Único'];

function formatarDinheiro(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const formInicial = {
  nome: '',
  categoria: 'Blusa',
  tamanho: 'M',
  cor: '',
  precoCompra: 0,
  precoVenda: 0,
  quantidade: 1,
};

export default function Produtos({ produtos, adicionarProduto, editarProduto, removerProduto }: Props) {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState(formInicial);
  const [busca, setBusca] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');

  const abrirNovo = () => {
    setForm(formInicial);
    setEditandoId(null);
    setMostrarForm(true);
  };

  const abrirEdicao = (p: Produto) => {
    setForm({
      nome: p.nome,
      categoria: p.categoria,
      tamanho: p.tamanho,
      cor: p.cor,
      precoCompra: p.precoCompra,
      precoVenda: p.precoVenda,
      quantidade: p.quantidade,
    });
    setEditandoId(p.id);
    setMostrarForm(true);
  };

  const salvar = () => {
    if (!form.nome.trim()) return;
    if (editandoId) {
      editarProduto(editandoId, form);
    } else {
      adicionarProduto(form);
    }
    setMostrarForm(false);
    setForm(formInicial);
    setEditandoId(null);
  };

  const produtosFiltrados = produtos.filter(p => {
    const matchBusca = p.nome.toLowerCase().includes(busca.toLowerCase()) ||
      p.cor.toLowerCase().includes(busca.toLowerCase());
    const matchCategoria = !filtroCategoria || p.categoria === filtroCategoria;
    return matchBusca && matchCategoria;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">👗 Estoque de Roupas</h1>
          <p className="text-gray-500 mt-1">{produtos.length} produtos cadastrados</p>
        </div>
        <button
          onClick={abrirNovo}
          className="bg-violet-600 hover:bg-violet-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Novo Produto
        </button>
      </div>

      {/* Busca e Filtros */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nome ou cor..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none transition-all bg-white"
          />
        </div>
        <select
          value={filtroCategoria}
          onChange={e => setFiltroCategoria(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none bg-white"
        >
          <option value="">Todas Categorias</option>
          {categorias.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Modal Form */}
      {mostrarForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setMostrarForm(false)}>
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">
                {editandoId ? '✏️ Editar Produto' : '➕ Novo Produto'}
              </h2>
              <button onClick={() => setMostrarForm(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Nome da Peça *</label>
                <input
                  type="text"
                  value={form.nome}
                  onChange={e => setForm({ ...form, nome: e.target.value })}
                  placeholder="Ex: Vestido Floral"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Categoria</label>
                  <select
                    value={form.categoria}
                    onChange={e => setForm({ ...form, categoria: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                  >
                    {categorias.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Tamanho</label>
                  <select
                    value={form.tamanho}
                    onChange={e => setForm({ ...form, tamanho: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                  >
                    {tamanhos.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Cor</label>
                  <input
                    type="text"
                    value={form.cor}
                    onChange={e => setForm({ ...form, cor: e.target.value })}
                    placeholder="Ex: Rosa"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Quantidade</label>
                  <input
                    type="number"
                    min="0"
                    value={form.quantidade}
                    onChange={e => setForm({ ...form, quantidade: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Preço de Compra (R$)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.precoCompra || ''}
                    onChange={e => setForm({ ...form, precoCompra: parseFloat(e.target.value) || 0 })}
                    placeholder="0,00"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Preço de Venda (R$)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.precoVenda || ''}
                    onChange={e => setForm({ ...form, precoVenda: parseFloat(e.target.value) || 0 })}
                    placeholder="0,00"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                  />
                </div>
              </div>
              {form.precoCompra > 0 && form.precoVenda > 0 && (
                <div className="bg-emerald-50 rounded-xl p-3 text-sm text-emerald-700">
                  💡 Lucro por peça: <strong>{formatarDinheiro(form.precoVenda - form.precoCompra)}</strong>{' '}
                  ({((form.precoVenda - form.precoCompra) / form.precoCompra * 100).toFixed(0)}% de margem)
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
                disabled={!form.nome.trim()}
                className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editandoId ? 'Salvar' : 'Cadastrar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lista de Produtos */}
      {produtosFiltrados.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
          <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-500">Nenhum produto encontrado</h3>
          <p className="text-gray-400 mt-1">Clique em "Novo Produto" para começar!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {produtosFiltrados.map(p => (
            <div key={p.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-800">{p.nome}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full">{p.categoria}</span>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{p.tamanho}</span>
                    {p.cor && <span className="text-xs bg-pink-100 text-pink-600 px-2 py-0.5 rounded-full">{p.cor}</span>}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => abrirEdicao(p)}
                    className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Remover "${p.nome}" do estoque?`)) removerProduto(p.id);
                    }}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-gray-100">
                <div>
                  <p className="text-xs text-gray-400">Compra</p>
                  <p className="font-medium text-gray-600 text-sm">{formatarDinheiro(p.precoCompra)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Venda</p>
                  <p className="font-medium text-emerald-600 text-sm">{formatarDinheiro(p.precoVenda)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Estoque</p>
                  <p className={`font-bold text-sm ${p.quantidade === 0 ? 'text-red-500' : p.quantidade <= 2 ? 'text-orange-500' : 'text-gray-800'}`}>
                    {p.quantidade} un.
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
