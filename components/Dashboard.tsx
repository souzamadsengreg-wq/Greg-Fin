
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Transaction, TransactionType, Investment, PaymentMethod } from '../types';
import { INVESTMENT_COLORS } from '../constants';

interface DashboardProps {
  transactions: Transaction[];
  investments: Investment[];
}

export const Dashboard: React.FC<DashboardProps> = ({ transactions, investments }) => {
  const totalIncome = transactions
    .filter(t => t.type === TransactionType.INCOME)
    .reduce((sum, t) => sum + t.amount, 0);

  // IMPORTANTE: Aqui pegamos TODAS as despesas, idependente do método, para o gráfico de categorias
  const allExpenses = transactions.filter(t => t.type === TransactionType.EXPENSE);
  const totalExpense = allExpenses.reduce((sum, t) => sum + t.amount, 0);

  const totalCreditBill = allExpenses
    .filter(t => t.method === PaymentMethod.CREDIT_CARD)
    .reduce((sum, t) => sum + t.amount, 0);

  const cashExpenses = allExpenses
    .filter(t => t.method === PaymentMethod.CASH)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalCurrentValue = investments.reduce((sum, i) => sum + i.currentValue, 0);
  
  // Saldo real disponível (O que entrou - O que saiu no débito/dinheiro)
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
      </div>
    </div>
  );
};
