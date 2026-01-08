
import React, { useState, useEffect } from 'react';
import { TransactionType, Transaction, PaymentMethod, CreditCard } from '../types';

interface TransactionFormProps {
  onAdd: (transaction: Omit<Transaction, 'id'>) => void;
  onUpdate?: (transaction: Transaction) => void;
  onCancelEdit?: () => void;
  editingTransaction?: Transaction | null;
  cards: CreditCard[];
  expenseCategories: string[];
  incomeCategories: string[];
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ 
  onAdd, 
  onUpdate,
  onCancelEdit,
  editingTransaction,
  cards, 
  expenseCategories, 
  incomeCategories 
}) => {
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [method, setMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [cardId, setCardId] = useState(cards[0]?.id || '');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const categories = type === TransactionType.EXPENSE ? expenseCategories : incomeCategories;

  // Popula o formulário se estiver editando
  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setMethod(editingTransaction.method);
      setCardId(editingTransaction.cardId || (cards[0]?.id || ''));
      setDescription(editingTransaction.description);
      setAmount(editingTransaction.amount.toString());
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
    } else {
      // Reseta se parar de editar
      resetForm();
    }
  }, [editingTransaction, cards]);

  // Atualiza a categoria padrão quando o tipo ou as categorias mudam (apenas se não estiver editando)
  useEffect(() => {
    if (!editingTransaction && categories.length > 0) {
      setCategory(categories[0]);
    }
  }, [type, expenseCategories, incomeCategories, editingTransaction]);

  const resetForm = () => {
    setDescription('');
    setAmount('');
    if (categories.length > 0) setCategory(categories[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || !category) return;

    const transactionData = {
      type,
      method: type === TransactionType.INCOME ? PaymentMethod.CASH : method,
      cardId: (type === TransactionType.EXPENSE && method === PaymentMethod.CREDIT_CARD) ? cardId : undefined,
      description,
      amount: parseFloat(amount),
      category,
      date
    };

    if (editingTransaction && onUpdate) {
      onUpdate({ ...transactionData, id: editingTransaction.id });
    } else {
      onAdd(transactionData);
      resetForm();
    }
  };

  return (
    <form id="transaction-form" onSubmit={handleSubmit} className={`bg-white p-6 rounded-xl shadow-sm border transition-all duration-300 space-y-4 ${editingTransaction ? 'border-blue-400 ring-2 ring-blue-50 ring-offset-2' : 'border-slate-100'}`}>
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-lg font-semibold text-slate-800">
          {editingTransaction ? 'Editar Lançamento' : 'Novo Lançamento'}
        </h3>
        {editingTransaction && (
          <button 
            type="button" 
            onClick={onCancelEdit}
            className="text-[10px] font-black uppercase text-rose-500 hover:text-rose-700 tracking-widest"
          >
            Cancelar Edição
          </button>
        )}
      </div>
      
      <div className="flex bg-slate-100 p-1 rounded-lg">
        <button
          type="button"
          onClick={() => setType(TransactionType.EXPENSE)}
          className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${type === TransactionType.EXPENSE ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Despesa
        </button>
        <button
          type="button"
          onClick={() => setType(TransactionType.INCOME)}
          className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${type === TransactionType.INCOME ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Receita
        </button>
      </div>

      {type === TransactionType.EXPENSE && (
        <div className="space-y-3">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setMethod(PaymentMethod.CASH)}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${method === PaymentMethod.CASH ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Saldo em Conta
            </button>
            <button
              type="button"
              onClick={() => setMethod(PaymentMethod.CREDIT_CARD)}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${method === PaymentMethod.CREDIT_CARD ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Cartão de Crédito
            </button>
          </div>

          {method === PaymentMethod.CREDIT_CARD && cards.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1 uppercase">Qual Cartão?</label>
              <select
                value={cardId}
                onChange={(e) => setCardId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
              >
                {cards.map(card => (
                  <option key={card.id} value={card.id}>{card.name} (**** {card.lastFourDigits})</option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">Descrição</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex: Mercado, Uber..."
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">Valor (R$)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            step="0.01"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">Categoria</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
            required
          >
            {categories.length === 0 && <option value="">Cadastre categorias primeiro</option>}
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">Data</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={categories.length === 0 || (method === PaymentMethod.CREDIT_CARD && cards.length === 0)}
        className={`w-full py-3 rounded-lg font-semibold text-white transition-all shadow-md active:scale-[0.98] disabled:opacity-50 ${
          editingTransaction 
            ? 'bg-blue-600 hover:bg-blue-700' 
            : (type === TransactionType.EXPENSE ? 'bg-rose-500 hover:bg-rose-600' : 'bg-emerald-500 hover:bg-emerald-600')
        }`}
      >
        {editingTransaction ? 'Salvar Alterações' : `Lançar ${type === TransactionType.EXPENSE ? 'Despesa' : 'Receita'}`}
      </button>
    </form>
  );
};
