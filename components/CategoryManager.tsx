
import React, { useState } from 'react';
import { TransactionType } from '../types';

interface CategoryManagerProps {
  expenseCategories: string[];
  incomeCategories: string[];
  onAddCategory: (type: TransactionType, name: string) => void;
  onRemoveCategory: (type: TransactionType, name: string) => void;
}

export const CategoryManager: React.FC<CategoryManagerProps> = ({
  expenseCategories,
  incomeCategories,
  onAddCategory,
  onRemoveCategory,
}) => {
  const [newName, setNewName] = useState('');
  const [activeType, setActiveType] = useState<TransactionType>(TransactionType.EXPENSE);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddCategory(activeType, newName.trim());
    setNewName('');
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Cadastrar Nova Categoria</h3>
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nome da categoria (ex: Academia, Dividendos...)"
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveType(TransactionType.EXPENSE)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeType === TransactionType.EXPENSE ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}
            >
              Despesa
            </button>
            <button
              type="button"
              onClick={() => setActiveType(TransactionType.INCOME)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeType === TransactionType.INCOME ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}
            >
              Receita
            </button>
          </div>
          <button
            type="submit"
            className="px-6 py-2 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-900 transition-all"
          >
            Adicionar
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Lista de Despesas */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h4 className="font-bold text-rose-600 mb-4 flex items-center">
            <span className="w-2 h-2 bg-rose-600 rounded-full mr-2"></span>
            Categorias de Despesas
          </h4>
          <div className="flex flex-wrap gap-2">
            {expenseCategories.map((cat) => (
              <div key={cat} className="group flex items-center bg-rose-50 text-rose-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-rose-100">
                {cat}
                <button
                  onClick={() => onRemoveCategory(TransactionType.EXPENSE, cat)}
                  className="ml-2 text-rose-300 hover:text-rose-600 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Lista de Receitas */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h4 className="font-bold text-emerald-600 mb-4 flex items-center">
            <span className="w-2 h-2 bg-emerald-600 rounded-full mr-2"></span>
            Categorias de Receitas
          </h4>
          <div className="flex flex-wrap gap-2">
            {incomeCategories.map((cat) => (
              <div key={cat} className="group flex items-center bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-emerald-100">
                {cat}
                <button
                  onClick={() => onRemoveCategory(TransactionType.INCOME, cat)}
                  className="ml-2 text-emerald-300 hover:text-emerald-600 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
