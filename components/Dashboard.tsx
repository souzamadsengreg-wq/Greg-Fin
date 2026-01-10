
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Transaction, TransactionType, Investment, PaymentMethod, CreditCard } from '../types';
import { INVESTMENT_COLORS } from '../constants';

interface DashboardProps {
  transactions: Transaction[];
  investments: Investment[];
  cards: CreditCard[];
}

export const Dashboard: React.FC<DashboardProps> = ({ transactions, investments, cards }) => {
  const totalIncome = transactions
    .filter(t => t.type === TransactionType.INCOME)
    .reduce((sum, t) => sum + t.amount, 0);

  const allExpenses = transactions.filter(t => t.type === TransactionType.EXPENSE);
  const totalExpense = allExpenses.reduce((sum, t) => sum + t.amount, 0);

  const totalCreditBill = allExpenses
    .filter(t => t.method === PaymentMethod.CREDIT_CARD)
    .reduce((sum, t) => sum + t.amount, 0);

  const cashExpenses = allExpenses
    .filter(t => t.method === PaymentMethod.CASH)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalCurrentValue = investments.reduce((sum, i) => sum + i.currentValue, 0);
  
  const balance = totalIncome - cashExpenses;

  // Mapa de categorias pegando TUDO (Crédito + Débito)
  const expenseDataMap: Record<string, number> = {};
  allExpenses.forEach(t => {
    expenseDataMap[t.category] = (expenseDataMap[t.category] || 0) + t.amount;
  });
  const expenseChartData = Object.entries(expenseDataMap).map(([name, value]) => ({ name, value }));

  const investmentDataMap: Record<string, number> = {};
  investments.forEach(i => {
    investmentDataMap[i.type] = (investmentDataMap[i.type] || 0) + i.currentValue;
  });
  const investmentChartData = Object.entries(investmentDataMap).map(([name, value]) => ({ name, value }));

  // Dados para o gráfico de barras dos cartões
  const creditCardData = cards.map(card => {
    const spent = transactions
      .filter(t => t.method === PaymentMethod.CREDIT_CARD && t.cardId === card.id)
      .reduce((sum, t) => sum + t.amount, 0);
    
    // Extraindo a classe tailwind para uma cor hexadecimal aproximada para o gráfico
    // Se a cor for customizada, poderíamos ter um mapa, mas vamos usar cores vibrantes do tema.
    return {
      name: card.name,
      valor: spent,
      fill: card.color.includes('purple') ? '#9333ea' : 
            card.color.includes('blue') ? '#2563eb' : 
            card.color.includes('rose') ? '#e11d48' : 
            card.color.includes('emerald') ? '#10b981' : 
            card.color.includes('amber') ? '#d97706' : 
            card.color.includes('slate') ? '#1e293b' : '#6366f1'
    };
  }).filter(c => c.valor > 0);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#6366f1'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Saldo em Conta</p>
          <p className={`text-2xl font-bold mt-1 ${balance >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            R$ {balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">Líquido (Receita - Débito)</p>
        </div>
        <div className="bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-700">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Faturas Totais</p>
          <p className="text-2xl font-bold mt-1 text-white">
            R$ {totalCreditBill.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[10px] text-slate-500 mt-1">Dívida de cartão a vencer</p>
        </div>
        <div className="bg-rose-50 p-5 rounded-2xl shadow-sm border border-rose-100">
          <p className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">Gasto Total no Mês</p>
          <p className="text-2xl font-bold mt-1 text-rose-600">
            R$ {totalExpense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[10px] text-rose-400 mt-1">Crédito + Débito</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Investimentos</p>
          <p className="text-2xl font-bold mt-1 text-blue-600">
            R$ {totalCurrentValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">Total acumulado</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Onde você gastou (Total)</h3>
          <div className="h-64">
            {expenseChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={expenseChartData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {expenseChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `R$ ${value.toFixed(2)}`} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400 text-sm">Nenhuma despesa lançada.</div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Alocação de Investimentos</h3>
          <div className="h-64">
            {investmentChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={investmentChartData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {investmentChartData.map((entry, index) => (
                      <Cell key={`cell-${entry.name}`} fill={INVESTMENT_COLORS[entry.name] || '#ccc'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `R$ ${value.toFixed(2)}`} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400 text-sm">Nenhum investimento cadastrado.</div>
            )}
          </div>
        </div>

        {/* Novo Gráfico de Barras para Cartões de Crédito */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 lg:col-span-2">
          <h3 className="text-lg font-semibold text-slate-800 mb-6 flex items-center">
            <svg className="w-5 h-5 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
            Gastos por Cartão de Crédito
          </h3>
          <div className="h-72">
            {creditCardData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={creditCardData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    tickFormatter={(value) => `R$ ${value}`}
                  />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                    formatter={(value: number) => [`R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Gasto']}
                  />
                  <Bar dataKey="valor" radius={[8, 8, 0, 0]} barSize={40}>
                    {creditCardData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-2">
                <svg className="w-12 h-12 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                <p className="text-sm">Nenhum gasto em cartão registrado.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
