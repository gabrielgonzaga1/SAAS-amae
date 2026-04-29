import { useState } from 'react';
import { Plus, Edit2, Trash2, X, User, Phone, Mail, TrendingUp } from 'lucide-react';
import type { Cliente } from '../types';

interface Props {
  clientes: Cliente[];
  adicionarCliente: (c: Omit<Cliente, 'id' | 'criadoEm' | 'totalGasto' | 'quantidadeCompras'>) => void;
  editarCliente: (id: string, dados: Partial<Cliente>) => void;
  removerCliente: (id: string) => void;
}

function formatarDinheiro(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const formInicial = { nome: '', telefone: '', email: '', observacoes: '' };

export default function Clientes({ clientes, adicionarCliente, editarCliente, removerCliente }: Props) {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState(formInicial);
  const [busca, setBusca] = useState('');

  const abrirNovo = () => {
    setForm(formInicial);
    setEditandoId(null);
    setMostrarForm(true);
  };

  const abrirEdicao = (c: Cliente) => {
    setForm({
      nome: c.nome,
      telefone: c.telefone,
      email: c.email || '',
      observacoes: c.observacoes || '',
    });
    setEditandoId(c.id);
    setMostrarForm(true);
  };

  const salvar = () => {
    if (!form.nome.trim()) return;
    if (editandoId) {
      editarCliente(editandoId, form);
    } else {
      adicionarCliente(form);
    }
    setMostrarForm(false);
    setForm(formInicial);
    setEditandoId(null);
  };

  const clientesFiltrados = clientes.filter(c =>
    c.nome.toLowerCase().includes(busca.toLowerCase()) ||
    c.telefone.includes(busca)
  );

  const clientesOrdenados = [...clientesFiltrados].sort((a, b) => b.totalGasto - a.totalGasto);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">👥 Clientes</h1>
          <p className="text-gray-500 mt-1">{clientes.length} clientes cadastrados</p>
        </div>
        <button
          onClick={abrirNovo}
          className="bg-violet-600 hover:bg-violet-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Novo Cliente
        </button>
      </div>

      {/* Busca */}
      <div className="relative">
        <User className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Buscar por nome ou telefone..."
          value={busca}
          onChange={e => setBusca(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none transition-all bg-white"
        />
      </div>

      {/* Modal Form */}
      {mostrarForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setMostrarForm(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">
                {editandoId ? '✏️ Editar Cliente' : '➕ Novo Cliente'}
              </h2>
              <button onClick={() => setMostrarForm(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Nome *</label>
                <input
                  type="text"
                  value={form.nome}
                  onChange={e => setForm({ ...form, nome: e.target.value })}
                  placeholder="Ex: Maria Silva"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Telefone</label>
                <input
                  type="tel"
                  value={form.telefone}
                  onChange={e => setForm({ ...form, telefone: e.target.value })}
                  placeholder="(00) 00000-0000"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Email (opcional)</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="email@exemplo.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Observações (opcional)</label>
                <textarea
                  value={form.observacoes}
                  onChange={e => setForm({ ...form, observacoes: e.target.value })}
                  placeholder="Ex: Gosta de vestidos, prefere tamanhos M e G..."
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none resize-none"
                />
              </div>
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

      {/* Lista de Clientes */}
      {clientesOrdenados.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
          <User className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-500">Nenhum cliente cadastrado</h3>
          <p className="text-gray-400 mt-1">Clique em "Novo Cliente" para começar!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {clientesOrdenados.map((c, i) => (
            <div key={c.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              {i === 0 && c.totalGasto > 0 && (
                <div className="flex items-center gap-1 text-amber-600 text-xs font-medium mb-2">
                  <TrendingUp className="w-3 h-3" />
                  Melhor cliente
                </div>
              )}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-800">{c.nome}</h3>
                  {c.telefone && (
                    <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                      <Phone className="w-3.5 h-3.5" />
                      {c.telefone}
                    </div>
                  )}
                  {c.email && (
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Mail className="w-3.5 h-3.5" />
                      {c.email}
                    </div>
                  )}
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => abrirEdicao(c)}
                    className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Remover "${c.nome}"?`)) removerCliente(c.id);
                    }}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100">
                <div>
                  <p className="text-xs text-gray-400">Total gasto</p>
                  <p className="font-bold text-emerald-600 text-sm">{formatarDinheiro(c.totalGasto)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Compras</p>
                  <p className="font-bold text-gray-800 text-sm">{c.quantidadeCompras}</p>
                </div>
              </div>
              {c.ultimaCompra && (
                <p className="text-xs text-gray-400 mt-2">Última compra: {new Date(c.ultimaCompra).toLocaleDateString('pt-BR')}</p>
              )}
              {c.observacoes && (
                <p className="text-xs text-gray-500 mt-2 bg-gray-50 p-2 rounded-lg">{c.observacoes}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
