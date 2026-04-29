import { useState } from 'react';
import { FileText, TrendingUp, DollarSign, ShoppingBag, Award } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import type { Venda, Produto } from '../types';

interface Props {
  vendas: Venda[];
  produtos: Produto[];
  lucro: number;
  custoProdutosVendidos: number;
}

function formatarDinheiro(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const COLORS = ['#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#06b6d4', '#84cc16'];

export default function Relatorios({
  vendas,
  produtos,
  lucro,
  custoProdutosVendidos,
}: Props) {
  const [periodo, setPeriodo] = useState<'todos' | 'mes' | 'semana'>('todos');

  // Filtrar por período
  const hoje = new Date();
  const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const inicioSemana = new Date(hoje);
  inicioSemana.setDate(hoje.getDate() - hoje.getDay());

  const vendasFiltradas = vendas.filter(v => {
    const dataVenda = new Date(v.data);
    if (periodo === 'mes') return dataVenda >= inicioMes;
    if (periodo === 'semana') return dataVenda >= inicioSemana;
    return true;
  });

  const totalVendasFiltrado = vendasFiltradas.reduce((acc, v) => acc + v.total, 0);

  // Produtos mais vendidos
  const produtosVendidos = [...new Set(vendasFiltradas.map(v => v.produtoId))].map(prodId => {
    const vendasDoProduto = vendasFiltradas.filter(v => v.produtoId === prodId);
    const produto = produtos.find(p => p.id === prodId);
    return {
      nome: produto?.nome || 'Produto',
      quantidade: vendasDoProduto.reduce((acc, v) => acc + v.quantidade, 0),
      valor: vendasDoProduto.reduce((acc, v) => acc + v.total, 0),
      custo: produto?.precoCompra || 0,
      lucro: vendasDoProduto.reduce((acc, v) => acc + (v.precoUnitario - (produto?.precoCompra || 0)) * v.quantidade, 0),
    };
  }).sort((a, b) => b.quantidade - a.quantidade);

  // Vendas por dia
  const vendasPorDia = [...new Set(vendasFiltradas.map(v => v.data))].sort().slice(-14).map(data => {
    const doDia = vendasFiltradas.filter(v => v.data === data);
    return {
      data: new Date(data).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      valor: doDia.reduce((acc, v) => acc + v.total, 0),
      quantidade: doDia.reduce((acc, v) => acc + v.quantidade, 0),
    };
  });

  // Categorias mais vendidas
  const categoriasVendidas = [...new Set(vendasFiltradas.map(v => {
    const p = produtos.find(prod => prod.id === v.produtoId);
    return p?.categoria || 'Outro';
  }))].map(cat => {
    const vendasDaCategoria = vendasFiltradas.filter(v => {
      const p = produtos.find(prod => prod.id === v.produtoId);
      return p?.categoria === cat;
    });
    return {
      nome: cat,
      quantidade: vendasDaCategoria.reduce((acc, v) => acc + v.quantidade, 0),
      valor: vendasDaCategoria.reduce((acc, v) => acc + v.total, 0),
    };
  }).sort((a, b) => b.quantidade - a.quantidade);

  // Margem de lucro
  const margemLucro = totalVendasFiltrado > 0
    ? ((lucro / totalVendasFiltrado) * 100).toFixed(1)
    : '0';

  // Total de peças vendidas
  const totalPecasVendidas = vendasFiltradas.reduce((acc, v) => acc + v.quantidade, 0);

  // Ticket médio
  const ticketMedio = vendasFiltradas.length > 0
    ? totalVendasFiltrado / vendasFiltradas.length
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">📋 Relatórios</h1>
          <p className="text-gray-500 mt-1">Análises completas da sua loja</p>
        </div>
        <div className="flex items-center gap-2 bg-white rounded-xl border border-gray-100 p-1">
          {(['todos', 'mes', 'semana'] as const).map(p => (
            <button
              key={p}
              onClick={() => setPeriodo(p)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                periodo === p
                  ? 'bg-violet-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {p === 'todos' ? 'Todos' : p === 'mes' ? 'Este mês' : 'Esta semana'}
            </button>
          ))}
        </div>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Vendas</p>
              <p className="text-lg font-bold text-emerald-600">{formatarDinheiro(totalVendasFiltrado)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Peças</p>
              <p className="text-lg font-bold text-blue-600">{totalPecasVendidas}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Lucro</p>
              <p className="text-lg font-bold text-violet-600">{formatarDinheiro(lucro)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
              <Award className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Margem</p>
              <p className="text-lg font-bold text-amber-600">{margemLucro}%</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-pink-100 flex items-center justify-center">
              <FileText className="w-5 h-5 text-pink-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Ticket Médio</p>
              <p className="text-lg font-bold text-pink-600">{formatarDinheiro(ticketMedio)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Vendas por Dia */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">📈 Vendas por Dia</h2>
            <p className="text-xs text-gray-400 mt-0.5">Últimos 14 dias</p>
          </div>
          <div className="p-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vendasPorDia}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="data" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    padding: '12px',
                  }}
                  formatter={(value: unknown) => [formatarDinheiro(Number(value) || 0), 'Vendas']}
                />
                <Bar dataKey="valor" fill="#8b5cf6" radius={[6, 6, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categorias */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">👗 Categorias Mais Vendidas</h2>
            <p className="text-xs text-gray-400 mt-0.5">Por quantidade</p>
          </div>
          <div className="p-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoriasVendidas.slice(0, 5)}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="quantidade"
                >
                  {categoriasVendidas.slice(0, 5).map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    padding: '12px',
                  }}
                  formatter={(value: unknown) => [`${Number(value) || 0} peças`, 'Quantidade']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="px-5 pb-5">
            <div className="flex flex-wrap gap-2 justify-center">
              {categoriasVendidas.slice(0, 5).map((cat, index) => (
                <div key={cat.nome} className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-xs text-gray-600">{cat.nome}</span>
                  <span className="text-xs font-semibold text-gray-800">({cat.quantidade})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top Produtos */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">🏆 Produtos Mais Vendidos</h2>
          <p className="text-xs text-gray-400 mt-0.5">Melhores performers</p>
        </div>
        {produtosVendidos.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <ShoppingBag className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhuma venda neste período</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {produtosVendidos.slice(0, 10).map((p, i) => (
              <div key={p.nome} className="px-5 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                    i === 0 ? 'bg-yellow-100 text-yellow-600' :
                    i === 1 ? 'bg-gray-100 text-gray-600' :
                    i === 2 ? 'bg-orange-100 text-orange-600' :
                    'bg-gray-50 text-gray-500'
                  }`}>
                    {i + 1}°
                  </div>
                  <div>
                    <p className="font-medium text-gray-700 text-sm">{p.nome}</p>
                    <p className="text-xs text-gray-400">{p.quantidade}x vendidos</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Vendas</p>
                    <p className="font-semibold text-emerald-600 text-sm">{formatarDinheiro(p.valor)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Lucro</p>
                    <p className="font-semibold text-violet-600 text-sm">{formatarDinheiro(p.lucro)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Resumo Financeiro */}
      <div className="bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl p-6 shadow-sm text-white">
        <h2 className="font-semibold text-lg mb-4">💰 Resumo Financeiro</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-xl p-4">
            <p className="text-white/70 text-sm">Total Vendido</p>
            <p className="text-2xl font-bold mt-1">{formatarDinheiro(totalVendasFiltrado)}</p>
          </div>
          <div className="bg-white/10 rounded-xl p-4">
            <p className="text-white/70 text-sm">Custo dos Produtos</p>
            <p className="text-2xl font-bold mt-1">{formatarDinheiro(custoProdutosVendidos)}</p>
          </div>
          <div className="bg-white/10 rounded-xl p-4">
            <p className="text-white/70 text-sm">Lucro Líquido</p>
            <p className="text-2xl font-bold mt-1">{formatarDinheiro(lucro)}</p>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-white/20 flex items-center justify-between">
          <span className="text-white/80">Margem de lucro: <strong>{margemLucro}%</strong></span>
          <span className="text-white/80">{vendasFiltradas.length} vendas • {totalPecasVendidas} peças</span>
        </div>
      </div>
    </div>
  );
}
