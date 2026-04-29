import { useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  ShoppingCart,
  DollarSign,
  Menu,
  X,
  Users,
  Truck,
  FileText,
} from 'lucide-react';
import { useStore } from './hooks/useStore';
import Dashboard from './components/Dashboard';
import Produtos from './components/Produtos';
import Vendas from './components/Vendas';
import Financeiro from './components/Financeiro';
import Clientes from './components/Clientes';
import Fornecedores from './components/Fornecedores';
import Relatorios from './components/Relatorios';
import type { Pagina } from './types';

const menuItems: { id: Pagina; label: string; icon: typeof LayoutDashboard; emoji: string }[] = [
  { id: 'dashboard', label: 'Painel', icon: LayoutDashboard, emoji: '📊' },
  { id: 'produtos', label: 'Estoque', icon: ShoppingBag, emoji: '👗' },
  { id: 'vendas', label: 'Vendas', icon: ShoppingCart, emoji: '🛒' },
  { id: 'clientes', label: 'Clientes', icon: Users, emoji: '👥' },
  { id: 'fornecedores', label: 'Fornecedores', icon: Truck, emoji: '📦' },
  { id: 'financeiro', label: 'Financeiro', icon: DollarSign, emoji: '💰' },
  { id: 'relatorios', label: 'Relatórios', icon: FileText, emoji: '📋' },
];

export default function App() {
  const [pagina, setPagina] = useState<Pagina>('dashboard');
  const [menuAberto, setMenuAberto] = useState(false);
  const store = useStore();

  const navegar = (p: Pagina) => {
    setPagina(p);
    setMenuAberto(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Overlay mobile */}
      {menuAberto && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          onClick={() => setMenuAberto(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-white border-r border-gray-100 shadow-sm z-40 flex flex-col transition-transform duration-300 ${
          menuAberto ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-pink-500 rounded-xl flex items-center justify-center text-white text-lg">
              👗
            </div>
            <div>
              <h1 className="font-bold text-gray-800 text-lg leading-tight">D'Meninas Modas</h1>
              <p className="text-xs text-gray-400">Sua loja, organizada!</p>
            </div>
          </div>
        </div>

        {/* Menu */}
        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map(item => {
            const isAtiva = pagina === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => navegar(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-medium transition-all ${
                  isAtiva
                    ? 'bg-violet-50 text-violet-700 shadow-sm'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                }`}
              >
                <Icon className={`w-5 h-5 ${isAtiva ? 'text-violet-600' : 'text-gray-400'}`} />
                <span>{item.label}</span>
                {item.id === 'produtos' && store.produtosBaixoEstoque.length > 0 && (
                  <span className="ml-auto bg-orange-100 text-orange-600 text-xs font-bold px-2 py-0.5 rounded-full">
                    {store.produtosBaixoEstoque.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer sidebar */}
        <div className="p-4 border-t border-gray-100">
          <div className="bg-gradient-to-br from-violet-50 to-pink-50 rounded-xl p-4">
            <p className="text-xs text-gray-500 mb-1">Peças em estoque</p>
            <p className="text-2xl font-bold text-violet-700">{store.totalProdutos}</p>
            <p className="text-xs text-gray-400 mt-1">
              Valor: {store.valorEstoque.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {/* Top bar mobile */}
        <header className="lg:hidden bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
          <button
            onClick={() => setMenuAberto(true)}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            <span className="text-lg">👗</span>
            <span className="font-bold text-gray-800">D'Meninas Modas</span>
          </div>
          <div className="w-10" />
        </header>

        {/* Close button mobile sidebar */}
        {menuAberto && (
          <button
            onClick={() => setMenuAberto(false)}
            className="fixed top-4 left-[17rem] z-50 lg:hidden p-2 bg-white rounded-full shadow-md text-gray-600 hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Page Content */}
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {pagina === 'dashboard' && (
            <Dashboard
              totalEntradas={store.totalEntradas}
              totalSaidas={store.totalSaidas}
              saldo={store.saldo}
              totalProdutos={store.totalProdutos}
              valorEstoque={store.valorEstoque}
              produtosBaixoEstoque={store.produtosBaixoEstoque}
              transacoes={store.transacoes}
              vendas={store.vendas}
              produtos={store.produtos}
            />
          )}
          {pagina === 'produtos' && (
            <Produtos
              produtos={store.produtos}
              adicionarProduto={store.adicionarProduto}
              editarProduto={store.editarProduto}
              removerProduto={store.removerProduto}
            />
          )}
          {pagina === 'vendas' && (
            <Vendas
              produtos={store.produtos}
              clientes={store.clientes}
              vendas={store.vendas}
              registrarVenda={store.registrarVenda}
              removerVenda={store.removerVenda}
              adicionarCliente={store.adicionarCliente}
            />
          )}
          {pagina === 'clientes' && (
            <Clientes
              clientes={store.clientes}
              adicionarCliente={store.adicionarCliente}
              editarCliente={store.editarCliente}
              removerCliente={store.removerCliente}
            />
          )}
          {pagina === 'fornecedores' && (
            <Fornecedores
              fornecedores={store.fornecedores}
              adicionarFornecedor={store.adicionarFornecedor}
              editarFornecedor={store.editarFornecedor}
              removerFornecedor={store.removerFornecedor}
            />
          )}
          {pagina === 'relatorios' && (
            <Relatorios
              vendas={store.vendas}
              produtos={store.produtos}
              lucro={store.lucro}
              custoProdutosVendidos={store.custoProdutosVendidos}
            />
          )}
          {pagina === 'financeiro' && (
            <Financeiro
              transacoes={store.transacoes}
              adicionarTransacao={store.adicionarTransacao}
              removerTransacao={store.removerTransacao}
              totalEntradas={store.totalEntradas}
              totalSaidas={store.totalSaidas}
              saldo={store.saldo}
            />
          )}
        </div>
      </main>
    </div>
  );
}
