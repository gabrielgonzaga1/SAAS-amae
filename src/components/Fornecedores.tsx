import { useState } from 'react';
import { Plus, Edit2, Trash2, X, Truck, Phone, Mail, MapPin } from 'lucide-react';
import type { Fornecedor } from '../types';

interface Props {
  fornecedores: Fornecedor[];
  adicionarFornecedor: (f: Omit<Fornecedor, 'id' | 'criadoEm' | 'totalComprado' | 'quantidadePedidos'>) => void;
  editarFornecedor: (id: string, dados: Partial<Fornecedor>) => void;
  removerFornecedor: (id: string) => void;
}

// formatarDinheiro não usado neste componente

const formInicial = { nome: '', telefone: '', email: '', endereco: '', observacoes: '' };

export default function Fornecedores({ fornecedores, adicionarFornecedor, editarFornecedor, removerFornecedor }: Props) {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState(formInicial);
  const [busca, setBusca] = useState('');

  const abrirNovo = () => {
    setForm(formInicial);
    setEditandoId(null);
    setMostrarForm(true);
  };

  const abrirEdicao = (f: Fornecedor) => {
    setForm({
      nome: f.nome,
      telefone: f.telefone,
      email: f.email || '',
      endereco: f.endereco || '',
      observacoes: f.observacoes || '',
    });
    setEditandoId(f.id);
    setMostrarForm(true);
  };

  const salvar = () => {
    if (!form.nome.trim()) return;
    if (editandoId) {
      editarFornecedor(editandoId, form);
    } else {
      adicionarFornecedor(form);
    }
    setMostrarForm(false);
    setForm(formInicial);
    setEditandoId(null);
  };

  const fornecedoresFiltrados = fornecedores.filter(f =>
    f.nome.toLowerCase().includes(busca.toLowerCase()) ||
    f.telefone.includes(busca)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">📦 Fornecedores</h1>
          <p className="text-gray-500 mt-1">{fornecedores.length} fornecedores cadastrados</p>
        </div>
        <button
          onClick={abrirNovo}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Novo Fornecedor
        </button>
      </div>

      {/* Busca */}
      <div className="relative">
        <Truck className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Buscar por nome ou telefone..."
          value={busca}
          onChange={e => setBusca(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all bg-white"
        />
      </div>

      {/* Modal Form */}
      {mostrarForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setMostrarForm(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">
                {editandoId ? '✏️ Editar Fornecedor' : '➕ Novo Fornecedor'}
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
                  placeholder="Ex: Atacado Moda Rio"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Telefone</label>
                <input
                  type="tel"
                  value={form.telefone}
                  onChange={e => setForm({ ...form, telefone: e.target.value })}
                  placeholder="(00) 00000-0000"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Email (opcional)</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="email@exemplo.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Endereço (opcional)</label>
                <input
                  type="text"
                  value={form.endereco}
                  onChange={e => setForm({ ...form, endereco: e.target.value })}
                  placeholder="Ex: Rua das Flores, 123 - Centro"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Observações (opcional)</label>
                <textarea
                  value={form.observacoes}
                  onChange={e => setForm({ ...form, observacoes: e.target.value })}
                  placeholder="Ex: Entrega em 3 dias, aceita PIX com 5% de desconto..."
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none resize-none"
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
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editandoId ? 'Salvar' : 'Cadastrar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lista de Fornecedores */}
      {fornecedoresFiltrados.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
          <Truck className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-500">Nenhum fornecedor cadastrado</h3>
          <p className="text-gray-400 mt-1">Clique em "Novo Fornecedor" para começar!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {fornecedoresFiltrados.map(f => (
            <div key={f.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-800">{f.nome}</h3>
                  {f.telefone && (
                    <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                      <Phone className="w-3.5 h-3.5" />
                      {f.telefone}
                    </div>
                  )}
                  {f.email && (
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Mail className="w-3.5 h-3.5" />
                      {f.email}
                    </div>
                  )}
                  {f.endereco && (
                    <div className="flex items-start gap-1 text-sm text-gray-500 mt-1">
                      <MapPin className="w-3.5 h-3.5 mt-0.5" />
                      {f.endereco}
                    </div>
                  )}
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => abrirEdicao(f)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Remover "${f.nome}"?`)) removerFornecedor(f.id);
                    }}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {f.observacoes && (
                <p className="text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">{f.observacoes}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
