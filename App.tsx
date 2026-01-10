
import React, { useState, useEffect } from 'react';
import { Transaction, Investment, AIAdvice, TransactionType, PaymentMethod, CreditCard, InvestmentGoal } from './types';
import { Dashboard } from './components/Dashboard';
import { TransactionForm } from './components/TransactionForm';
import { InvestmentForm } from './components/InvestmentForm';
import { ImportTool } from './components/ImportTool';
import { CreditCardView } from './components/CreditCardView';
import { CategoryManager } from './components/CategoryManager';
import { InvestmentGoals } from './components/InvestmentGoals';
import { getFinancialAdvice } from './services/gemini';
import { EXPENSE_CATEGORIES as DEFAULT_EXPENSES, INCOME_CATEGORIES as DEFAULT_INCOME } from './constants';

const Icons = {
  Dashboard: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>,
  Transactions: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/></svg>,
  CreditCard: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>,
  Investments: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>,
  Categories: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 11h.01M7 15h.01M11 7h.01M11 11h.01M11 15h.01M15 7h.01M15 11h.01M15 15h.01"></path></svg>,
  Import: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>,
  AI: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.674a1 1 0 00.922-.606l7-15A1 1 0 0021 0H3a1 1 0 00-.922 1.394l7 15a1 1 0 00.922.606zM12 18v3m0 0h.01M12 21h-3m3 0h3"/></svg>
};

type AppTab = 'dashboard' | 'transactions' | 'credit-card' | 'investments' | 'categories' | 'import';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [goals, setGoals] = useState<InvestmentGoal[]>([]);
  const [expenseCategories, setExpenseCategories] = useState<string[]>(DEFAULT_EXPENSES);
  const [incomeCategories, setIncomeCategories] = useState<string[]>(DEFAULT_INCOME);
  const [advice, setAdvice] = useState<AIAdvice | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  useEffect(() => {
    const savedT = localStorage.getItem('gre_t');
    const savedI = localStorage.getItem('gre_i');
    const savedC = localStorage.getItem('gre_c');
    const savedG = localStorage.getItem('gre_g');
    if (savedT) setTransactions(JSON.parse(savedT));
    if (savedI) setInvestments(JSON.parse(savedI));
    if (savedC) setCards(JSON.parse(savedC));
    if (savedG) setGoals(JSON.parse(savedG));
  }, []);

  useEffect(() => {
    localStorage.setItem('gre_t', JSON.stringify(transactions));
    localStorage.setItem('gre_i', JSON.stringify(investments));
    localStorage.setItem('gre_c', JSON.stringify(cards));
    localStorage.setItem('gre_g', JSON.stringify(goals));
  }, [transactions, investments, cards, goals]);

  const handleAddTransaction = (newT: Omit<Transaction, 'id'>) => {
    setTransactions(prev => [{ ...newT, id: crypto.randomUUID() }, ...prev]);
  };

  const handleUpdateTransaction = (updatedT: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === updatedT.id ? updatedT : t));
    setEditingTransaction(null);
  };

  const handleDeleteTransaction = (id: string) => {
    if (confirm('Deseja excluir esta transação permanentemente?')) {
      setTransactions(prev => prev.filter(t => t.id !== id));
      if (editingTransaction?.id === id) setEditingTransaction(null);
    }
  };

  const handleAddInvestment = (newI: Omit<Investment, 'id'>) => {
    setInvestments(prev => [...prev, { ...newI, id: crypto.randomUUID() }]);
  };

  const handleDeleteInvestment = (id: string) => {
    if (confirm('Deseja remover este ativo da sua carteira?')) {
      setInvestments(prev => prev.filter(i => i.id !== id));
    }
  };

  const handleAddGoal = (newG: Omit<InvestmentGoal, 'id'>) => {
    setGoals(prev => [...prev, { ...newG, id: crypto.randomUUID() }]);
  };

  const handleUpdateGoal = (updatedG: InvestmentGoal) => {
    setGoals(prev => prev.map(g => g.id === updatedG.id ? updatedG : g));
  };

  const handleDeleteGoal = (id: string) => {
    if (confirm('Deseja excluir esta meta de investimento?')) {
      setGoals(prev => prev.filter(g => g.id !== id));
    }
  };

  const handleAddCard = (newCard: Omit<CreditCard, 'id'>) => {
    setCards(prev => [...prev, { ...newCard, id: crypto.randomUUID() }]);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <nav className="w-full md:w-64 bg-slate-900 text-white p-6 flex flex-col sticky top-0 md:h-screen z-50">
        <div className="mb-10 flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold">G</div>
          <h1 className="text-xl font-bold tracking-tight">GregInvest</h1>
        </div>
        <ul className="space-y-1 flex-1">
          {[
            { id: 'dashboard', label: 'Início', icon: <Icons.Dashboard /> },
            { id: 'transactions', label: 'Fluxo de Caixa', icon: <Icons.Transactions /> },
            { id: 'credit-card', label: 'Cartões', icon: <Icons.CreditCard /> },
            { id: 'investments', label: 'Investimentos', icon: <Icons.Investments /> },
            { id: 'categories', label: 'Categorias', icon: <Icons.Categories /> },
            { id: 'import', label: 'Importar', icon: <Icons.Import /> },
          ].map((tab) => (
            <li key={tab.id}>
              <button
                onClick={() => setActiveTab(tab.id as AppTab)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'text-slate-400 hover:bg-slate-800'}`}
              >
                {tab.icon}
                <span className="font-medium text-sm">{tab.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        {activeTab === 'dashboard' && <Dashboard transactions={transactions} investments={investments} />}

        {(activeTab === 'transactions' || activeTab === 'credit-card') && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <TransactionForm 
                onAdd={handleAddTransaction} 
                onUpdate={handleUpdateTransaction}
                onCancelEdit={() => setEditingTransaction(null)}
                editingTransaction={editingTransaction}
                cards={cards} 
                expenseCategories={expenseCategories}
                incomeCategories={incomeCategories}
                onGoToCards={() => setActiveTab('credit-card')}
              />
            </div>
            <div className="lg:col-span-2">
              {activeTab === 'transactions' ? (
                <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
                  <div className="p-8 border-b border-slate-50 font-black text-slate-800 uppercase text-[10px] tracking-widest bg-slate-50/50">
                    Transações Recentes
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50/50 text-slate-400 text-[10px] uppercase font-black">
                        <tr>
                          <th className="px-8 py-5">Data</th>
                          <th className="px-8 py-5">Descrição</th>
                          <th className="px-8 py-5 text-right">Valor</th>
                          <th className="px-8 py-5 text-center">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {transactions
                          .filter(t => t.method !== PaymentMethod.CREDIT_CARD)
                          .map(t => (
                            <tr key={t.id} className="hover:bg-slate-50 group transition-all">
                              <td className="px-8 py-5 text-xs text-slate-500 font-medium">{t.date}</td>
                              <td className="px-8 py-5">
                                <span className="text-sm font-bold text-slate-700 block">{t.description}</span>
                                <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{t.category}</span>
                              </td>
                              <td className={`px-8 py-5 text-sm font-black text-right ${t.type === TransactionType.INCOME ? 'text-emerald-500' : 'text-rose-500'}`}>
                                R$ {t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </td>
                              <td className="px-8 py-5">
                                <div className="flex justify-center space-x-3">
                                  <button onClick={() => { setEditingTransaction(t); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="p-2 text-slate-300 hover:text-blue-500 hover:bg-blue-50 rounded-xl transition-all">✎</button>
                                  <button onClick={() => handleDeleteTransaction(t.id)} className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all">🗑</button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        {transactions.filter(t => t.method !== PaymentMethod.CREDIT_CARD).length === 0 && (
                          <tr><td colSpan={4} className="px-8 py-12 text-center text-slate-400 italic text-sm">Nenhum lançamento em conta encontrado.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <CreditCardView 
                  transactions={transactions} 
                  cards={cards} 
                  onAddCard={handleAddCard}
                  onEditTransaction={(t) => { setEditingTransaction(t); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  onDeleteTransaction={handleDeleteTransaction}
                />
              )}
            </div>
          </div>
        )}

        {activeTab === 'investments' && (
          <div className="space-y-12">
            <InvestmentGoals 
              goals={goals} 
              investments={investments} 
              onAddGoal={handleAddGoal} 
              onUpdateGoal={handleUpdateGoal} 
              onDeleteGoal={handleDeleteGoal}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1">
                <InvestmentForm onAdd={handleAddInvestment} />
              </div>
              <div className="lg:col-span-2 bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
                <div className="p-8 border-b border-slate-50 font-black text-slate-800 uppercase text-[10px] tracking-widest bg-slate-50/50">Minha Carteira</div>
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50 text-slate-400 uppercase text-[10px] font-black">
                    <tr>
                      <th className="px-8 py-5">Ativo</th>
                      <th className="px-8 py-5 text-center">Quantidade</th>
                      <th className="px-8 py-5 text-right">Valor Atual</th>
                      <th className="px-8 py-5 text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {investments.map(i => (
                      <tr key={i.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-8 py-5 font-bold text-slate-700">{i.assetName}</td>
                        <td className="px-8 py-5 text-center text-slate-500">{i.quantity?.toLocaleString('pt-BR', { maximumFractionDigits: 8 }) || '-'}</td>
                        <td className="px-8 py-5 text-right font-black">R$ {i.currentValue.toLocaleString('pt-BR')}</td>
                        <td className="px-8 py-5 text-center">
                          <button onClick={() => handleDeleteInvestment(i.id)} className="text-rose-200 hover:text-rose-600 transition-colors">🗑</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <CategoryManager 
            expenseCategories={expenseCategories} incomeCategories={incomeCategories}
            onAddCategory={(type, name) => {
              if (type === TransactionType.EXPENSE) setExpenseCategories(p => [...p, name]);
              else setIncomeCategories(p => [...p, name]);
            }} 
            onRemoveCategory={(type, name) => {
              if (type === TransactionType.EXPENSE) setExpenseCategories(p => p.filter(c => c !== name));
              else setIncomeCategories(p => p.filter(c => c !== name));
            }}
          />
        )}

        {activeTab === 'import' && <ImportTool onImport={(t) => setTransactions(p => [...t, ...p])} />}
      </main>
    </div>
  );
};

export default App;
