import { useState } from 'react';
import { Plus, Trash2, X, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import type { Transacao } from '../types';

interface Props {
  transacoes: Transacao[];
  adicionarTransacao: (t: Omit<Transacao, 'id'>) => void;
  removerTransacao: (id: string) => void;
  totalEntradas: number;
  totalSaidas: number;
  saldo: number;
}

function formatarDinheiro(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const categoriasEntrada = ['Venda', 'Outras Entradas'];
const categoriasSaida = ['Compra de Estoque', 'Aluguel', 'Transporte', 'Embalagem', 'Marketing', 'Outras Despesas'];

export default function Financeiro({
  transacoes,
  adicionarTransacao,
  removerTransacao,
  totalEntradas,
  totalSaidas,
  saldo,
}: Props) {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [tipo, setTipo] = useState<'entrada' | 'saida'>('saida');
  const [categoria, setCategoria] = useState('');
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState(0);
  const [data, setData] = useState(new Date().toISOString().split('T')[0]);
  const [filtroTipo, setFiltroTipo] = useState<'' | 'entrada' | 'saida'>('');
  const [filtroMes, setFiltroMes] = useState('');

  const resetForm = () => {
    setTipo('saida');
    setCategoria('');
    setDescricao('');
    setValor(0);
    setData(new Date().toISOString().split('T')[0]);
  };

  const salvar = () => {
    if (!descricao.trim() || valor <= 0) return;
    adicionarTransacao({
      tipo,
      categoria: categoria || (tipo === 'entrada' ? 'Outras Entradas' : 'Outras Despesas'),
      descricao,
      valor,
      data,
    });
    setMostrarForm(false);
    resetForm();
  };

  const transacoesFiltradas = transacoes.filter(t => {
    const matchTipo = !filtroTipo || t.tipo === filtroTipo;
    const matchMes = !filtroMes || t.data.startsWith(filtroMes);
    return matchTipo && matchMes;
  });

  // Calcular totais filtrados
  const entradasFiltradas = transacoesFiltradas
    .filter(t => t.tipo === 'entrada')
    .reduce((acc, t) => acc + t.valor, 0);
  const saidasFiltradas = transacoesFiltradas
    .filter(t => t.tipo === 'saida')
    .reduce((acc, t) => acc + t.valor, 0);

  const meses = [...new Set(transacoes.map(t => t.data.slice(0, 7)))].sort().reverse();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">💰 Financeiro</h1>
          <p className="text-gray-500 mt-1">Controle de entradas e saídas</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setMostrarForm(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Nova Movimentação
        </button>
      </div>

      {/* Cards Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Entradas</p>
              <p className="text-xl font-bold text-emerald-600">{formatarDinheiro(totalEntradas)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Saídas</p>
              <p className="text-xl font-bold text-red-500">{formatarDinheiro(totalSaidas)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${saldo >= 0 ? 'bg-emerald-100' : 'bg-red-100'}`}>
              <DollarSign className={`w-5 h-5 ${saldo >= 0 ? 'text-emerald-600' : 'text-red-500'}`} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Saldo</p>
              <p className={`text-xl font-bold ${saldo >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{formatarDinheiro(saldo)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <select
          value={filtroTipo}
          onChange={e => setFiltroTipo(e.target.value as '' | 'entrada' | 'saida')}
          className="px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none bg-white"
        >
          <option value="">Todos os tipos</option>
          <option value="entrada">Entradas</option>
          <option value="saida">Saídas</option>
        </select>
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
        {(filtroTipo || filtroMes) && (
          <div className="bg-blue-50 px-4 py-2 rounded-xl text-blue-700 font-medium text-sm">
            Entradas: {formatarDinheiro(entradasFiltradas)} | Saídas: {formatarDinheiro(saidasFiltradas)} | Saldo: {formatarDinheiro(entradasFiltradas - saidasFiltradas)}
          </div>
        )}
      </div>

      {/* Modal */}
      {mostrarForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setMostrarForm(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">💰 Nova Movimentação</h2>
              <button onClick={() => setMostrarForm(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Tipo</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => { setTipo('entrada'); setCategoria(''); }}
                    className={`py-3 rounded-xl font-medium text-sm transition-all ${
                      tipo === 'entrada'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    ↗ Entrada
                  </button>
                  <button
                    onClick={() => { setTipo('saida'); setCategoria(''); }}
                    className={`py-3 rounded-xl font-medium text-sm transition-all ${
                      tipo === 'saida'
                        ? 'bg-red-500 text-white shadow-sm'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    ↘ Saída
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Categoria</label>
                <select
                  value={categoria}
                  onChange={e => setCategoria(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                >
                  <option value="">Selecione</option>
                  {(tipo === 'entrada' ? categoriasEntrada : categoriasSaida).map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Descrição *</label>
                <input
                  type="text"
                  value={descricao}
                  onChange={e => setDescricao(e.target.value)}
                  placeholder="Ex: Aluguel do mês"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Valor (R$) *</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={valor || ''}
                    onChange={e => setValor(parseFloat(e.target.value) || 0)}
                    placeholder="0,00"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none"
                  />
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
                disabled={!descricao.trim() || valor <= 0}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lista de Transações */}
      {transacoesFiltradas.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
          <DollarSign className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-500">Nenhuma movimentação</h3>
          <p className="text-gray-400 mt-1">As movimentações aparecerão aqui</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-gray-400 uppercase px-5 py-3 w-8"></th>
                  <th className="text-left text-xs font-semibold text-gray-400 uppercase px-5 py-3">Descrição</th>
                  <th className="text-left text-xs font-semibold text-gray-400 uppercase px-5 py-3">Categoria</th>
                  <th className="text-right text-xs font-semibold text-gray-400 uppercase px-5 py-3">Valor</th>
                  <th className="text-center text-xs font-semibold text-gray-400 uppercase px-5 py-3">Data</th>
                  <th className="text-center text-xs font-semibold text-gray-400 uppercase px-5 py-3 w-12"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {transacoesFiltradas.map(t => (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3">
                      <div className={`w-2.5 h-2.5 rounded-full ${t.tipo === 'entrada' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                    </td>
                    <td className="px-5 py-3">
                      <span className="font-medium text-gray-700 text-sm">{t.descricao}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        t.tipo === 'entrada' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
                      }`}>
                        {t.categoria}
                      </span>
                    </td>
                    <td className={`px-5 py-3 text-right font-semibold text-sm ${t.tipo === 'entrada' ? 'text-emerald-600' : 'text-red-500'}`}>
                      {t.tipo === 'entrada' ? '+' : '-'}{formatarDinheiro(t.valor)}
                    </td>
                    <td className="px-5 py-3 text-center text-sm text-gray-500">
                      {new Date(t.data).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <button
                        onClick={() => {
                          if (confirm('Remover esta movimentação?')) removerTransacao(t.id);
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
