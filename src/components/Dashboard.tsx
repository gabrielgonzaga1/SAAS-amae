import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Package,
  ShoppingBag,
  AlertTriangle,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
} from 'lucide-react';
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
import type { Produto, Transacao, Venda } from '../types';

interface Props {
  totalEntradas: number;
  totalSaidas: number;
  saldo: number;
  totalProdutos: number;
  valorEstoque: number;
  produtosBaixoEstoque: Produto[];
  transacoes: Transacao[];
  vendas: Venda[];
  produtos: Produto[];
}

function formatarDinheiro(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Cores dos gráficos
const COLORS = ['#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#ef4444'];

export default function Dashboard({
  totalEntradas,
  totalSaidas,
  saldo,
  totalProdutos,
  valorEstoque,
  produtosBaixoEstoque,
  transacoes,
  vendas,
  produtos,
}: Props) {
  // Dados para gráfico de vendas por dia (últimos 7 dias)
  const hoje = new Date();
  const ultimos7Dias = [];
  for (let i = 6; i >= 0; i--) {
    const data = new Date(hoje);
    data.setDate(data.getDate() - i);
    const dataStr = data.toISOString().split('T')[0];
    const vendasDoDia = vendas
      .filter(v => v.data === dataStr)
      .reduce((acc, v) => acc + v.total, 0);
    ultimos7Dias.push({
      data: data.toLocaleDateString('pt-BR', { weekday: 'short' }),
      valor: vendasDoDia,
    });
  }

  // Dados para gráfico de categorias de produtos
  const categoriasData = [...new Set(produtos.map((p: Produto) => p.categoria))].map(cat => {
    const itens = produtos.filter((p: Produto) => p.categoria === cat);
    return {
      nome: cat,
      quantidade: itens.reduce((acc: number, p: Produto) => acc + p.quantidade, 0),
    };
  }).sort((a, b) => b.quantidade - a.quantidade).slice(0, 5);

  // Vendas do mês atual
  const mesAtual = new Date().toISOString().slice(0, 7);
  const vendasMes = vendas.filter(v => v.data.startsWith(mesAtual));
  const totalVendasMes = vendasMes.reduce((acc, v) => acc + v.total, 0);

  // Vendas da semana atual
  // Vendas da semana atual
  const inicioSemana = new Date();
  inicioSemana.setDate(inicioSemana.getDate() - inicioSemana.getDay());
  const fimSemana = new Date(inicioSemana);
  fimSemana.setDate(fimSemana.getDate() + 6);
  const vendasSemana = vendas.filter(v => {
    const dataVenda = new Date(v.data);
    return dataVenda >= inicioSemana && dataVenda <= fimSemana;
  });

  // Top 3 produtos vendidos
  const produtosVendidos = [...new Set(vendas.map(v => v.produtoId))].map(prodId => {
    const vendasDoProduto = vendas.filter(v => v.produtoId === prodId);
    const produto = produtos.find(p => p.id === prodId);
    return {
      nome: produto?.nome || 'Produto',
      quantidade: vendasDoProduto.reduce((acc, v) => acc + v.quantidade, 0),
      valor: vendasDoProduto.reduce((acc, v) => acc + v.total, 0),
    };
  }).sort((a, b) => b.quantidade - a.quantidade).slice(0, 3);

  const ultimasVendas = vendas.slice(0, 5);
  const ultimasTransacoes = transacoes.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">📊 Painel Geral</h1>
          <p className="text-gray-500 mt-1">Visão completa da sua loja</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500 bg-white px-4 py-2 rounded-xl border border-gray-100">
          <Calendar className="w-4 h-4" />
          <span>{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        </div>
      </div>

      {/* Cards de KPIs - Linha 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Saldo */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            {saldo >= 0 ? (
              <div className="flex items-center gap-1 text-emerald-600 text-sm font-medium">
                <ArrowUpRight className="w-4 h-4" />
                Positivo
              </div>
            ) : (
              <div className="flex items-center gap-1 text-red-500 text-sm font-medium">
                <ArrowDownRight className="w-4 h-4" />
                Negativo
              </div>
            )}
          </div>
          <p className="text-sm text-gray-500 mb-1">Saldo Atual</p>
          <p className={`text-2xl font-bold ${saldo >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {formatarDinheiro(saldo)}
          </p>
        </div>

        {/* Entradas */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-500 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <span className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-1 rounded-full">
              +{vendasMes.length} vendas
            </span>
          </div>
          <p className="text-sm text-gray-500 mb-1">Total Entradas</p>
          <p className="text-2xl font-bold text-emerald-600">{formatarDinheiro(totalEntradas)}</p>
        </div>

        {/* Saídas */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-400 to-red-500 flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-white" />
            </div>
            <span className="text-xs text-red-600 font-medium bg-red-50 px-2 py-1 rounded-full">
              {transacoes.filter(t => t.tipo === 'saida').length} despesas
            </span>
          </div>
          <p className="text-sm text-gray-500 mb-1">Total Saídas</p>
          <p className="text-2xl font-bold text-red-500">{formatarDinheiro(totalSaidas)}</p>
        </div>

        {/* Vendas do Mês */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <span className="text-xs text-violet-600 font-medium bg-violet-50 px-2 py-1 rounded-full">
              {vendasSemana.length} esta semana
            </span>
          </div>
          <p className="text-sm text-gray-500 mb-1">Vendas do Mês</p>
          <p className="text-2xl font-bold text-violet-600">{formatarDinheiro(totalVendasMes)}</p>
        </div>
      </div>

      {/* Cards de Estoque - Linha 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-5 shadow-sm text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Peças em Estoque</p>
              <p className="text-3xl font-bold mt-1">{totalProdutos}</p>
              <p className="text-blue-100 text-xs mt-1">{produtos.length} tipos diferentes</p>
            </div>
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
              <Package className="w-7 h-7" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-5 shadow-sm text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-100 text-sm">Valor do Estoque</p>
              <p className="text-3xl font-bold mt-1">{formatarDinheiro(valorEstoque)}</p>
              <p className="text-amber-100 text-xs mt-1">Preço de venda</p>
            </div>
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
              <ShoppingBag className="w-7 h-7" />
            </div>
          </div>
        </div>

        <div className={`rounded-2xl p-5 shadow-sm ${
          produtosBaixoEstoque.length === 0
            ? 'bg-gradient-to-br from-emerald-500 to-teal-500 text-white'
            : 'bg-gradient-to-br from-orange-500 to-red-500 text-white'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm">Estoque Baixo</p>
              <p className="text-3xl font-bold mt-1">{produtosBaixoEstoque.length}</p>
              <p className="text-white/80 text-xs mt-1">
                {produtosBaixoEstoque.length === 0 ? 'Tudo em dia!' : 'precisa atenção'}
              </p>
            </div>
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Vendas por Dia */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-gray-800">📈 Vendas Últimos 7 Dias</h2>
              <p className="text-xs text-gray-400 mt-0.5">Evolução diária</p>
            </div>
            <div className="bg-violet-50 px-3 py-1.5 rounded-lg">
              <span className="text-sm font-bold text-violet-700">
                {formatarDinheiro(ultimos7Dias.reduce((acc, d) => acc + d.valor, 0))}
              </span>
            </div>
          </div>
          <div className="p-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ultimos7Dias}>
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
                  labelStyle={{ color: '#6b7280', marginBottom: '4px' }}
                  formatter={(value: unknown) => [formatarDinheiro(Number(value) || 0), 'Vendas']}
                  labelFormatter={(label) => `Dia: ${label}`}
                />
                <Bar dataKey="valor" fill="#8b5cf6" radius={[6, 6, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico de Categorias de Estoque */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-gray-800">👗 Distribuição por Categoria</h2>
              <p className="text-xs text-gray-400 mt-0.5">Top 5 categorias</p>
            </div>
            <div className="bg-blue-50 px-3 py-1.5 rounded-lg">
              <span className="text-sm font-bold text-blue-700">{totalProdutos} peças</span>
            </div>
          </div>
          <div className="p-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoriasData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="quantidade"
                >
                  {categoriasData.map((_, index) => (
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
          {/* Legenda */}
          <div className="px-5 pb-5">
            <div className="flex flex-wrap gap-2 justify-center">
              {categoriasData.map((cat, index) => (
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

      {/* Linha com Top Produtos e Alertas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Produtos Vendidos */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">🏆 Top Produtos Vendidos</h2>
            <p className="text-xs text-gray-400 mt-0.5">Melhores performas</p>
          </div>
          {produtosVendidos.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <ShoppingBag className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Nenhuma venda ainda</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {produtosVendidos.map((p, i) => (
                <div key={i} className="px-5 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                      i === 0 ? 'bg-yellow-100 text-yellow-600' :
                      i === 1 ? 'bg-gray-100 text-gray-600' :
                      'bg-orange-100 text-orange-600'
                    }`}>
                      {i + 1}°
                    </div>
                    <div>
                      <p className="font-medium text-gray-700 text-sm">{p.nome}</p>
                      <p className="text-xs text-gray-400">{p.quantidade}x vendidos</p>
                    </div>
                  </div>
                  <span className="font-semibold text-emerald-600 text-sm">{formatarDinheiro(p.valor)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Últimas Vendas */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">🛒 Últimas Vendas</h2>
            <p className="text-xs text-gray-400 mt-0.5">Histórico recente</p>
          </div>
          {ultimasVendas.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <ShoppingBag className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Nenhuma venda registrada</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50 max-h-48 overflow-y-auto">
              {ultimasVendas.map(v => (
                <div key={v.id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-700 text-sm truncate max-w-[140px]">{v.produtoNome}</p>
                    <p className="text-xs text-gray-400">{v.quantidade}x • {new Date(v.data).toLocaleDateString('pt-BR')}</p>
                  </div>
                  <span className="font-semibold text-emerald-600 text-sm">{formatarDinheiro(v.total)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Alertas de Estoque */}
        <div className={`rounded-2xl shadow-sm border overflow-hidden ${
          produtosBaixoEstoque.length === 0
            ? 'bg-emerald-50 border-emerald-200'
            : 'bg-orange-50 border-orange-200'
        }`}>
          <div className="p-5 border-b border-gray-200/50">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
              {produtosBaixoEstoque.length === 0 ? '✅' : '⚠️'}
              {produtosBaixoEstoque.length === 0 ? 'Estoque em Dia' : 'Atenção: Estoque Baixo'}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {produtosBaixoEstoque.length === 0 ? 'Todos os produtos com quantidade normal' : `${produtosBaixoEstoque.length} produtos precisam atenção`}
            </p>
          </div>
          {produtosBaixoEstoque.length === 0 ? (
            <div className="p-6 text-center text-emerald-600">
              <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-medium">Tudo ótimo!</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200/50 max-h-48 overflow-y-auto">
              {produtosBaixoEstoque.map(p => (
                <div key={p.id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-700 text-sm">{p.nome}</p>
                    <p className="text-xs text-gray-400">{p.tamanho} • {p.cor}</p>
                  </div>
                  <span className={`text-sm font-bold px-2 py-1 rounded-lg ${
                    p.quantidade === 0
                      ? 'bg-red-100 text-red-600'
                      : 'bg-orange-100 text-orange-600'
                  }`}>
                    {p.quantidade === 0 ? 'Esgotado' : `${p.quantidade} un.`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Últimas Movimentações Financeiras */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-800">💰 Últimas Movimentações</h2>
            <p className="text-xs text-gray-400 mt-0.5">Entradas e saídas recentes</p>
          </div>
          <div className="flex gap-2">
            <div className="bg-emerald-50 px-3 py-1.5 rounded-lg">
              <span className="text-xs font-bold text-emerald-700">+{formatarDinheiro(totalEntradas)}</span>
            </div>
            <div className="bg-red-50 px-3 py-1.5 rounded-lg">
              <span className="text-xs font-bold text-red-700">-{formatarDinheiro(totalSaidas)}</span>
            </div>
          </div>
        </div>
        {ultimasTransacoes.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <DollarSign className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Nenhuma movimentação registrada</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {ultimasTransacoes.map(t => (
              <div key={t.id} className="px-5 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${t.tipo === 'entrada' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                  <div>
                    <p className="font-medium text-gray-700 text-sm">{t.descricao}</p>
                    <p className="text-xs text-gray-400">
                      {t.categoria} • {new Date(t.data).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
                <span className={`font-semibold text-sm ${t.tipo === 'entrada' ? 'text-emerald-600' : 'text-red-500'}`}>
                  {t.tipo === 'entrada' ? '+' : '-'}{formatarDinheiro(t.valor)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
