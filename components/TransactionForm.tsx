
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
  onGoToCards?: () => void; // Atalho para a aba de cartões
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ 
  onAdd, 
  onUpdate,
  onCancelEdit,
  editingTransaction,
  cards, 
  expenseCategories, 
  incomeCategories,
  onGoToCards
}) => {
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [method, setMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [cardId, setCardId] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const categories = type === TransactionType.EXPENSE ? expenseCategories : incomeCategories;

  // Sincroniza o cardId inicial se houver cartões
  useEffect(() => {
    if (cards.length > 0 && !cardId) {
      setCardId(cards[0].id);
    }
  }, [cards, cardId]);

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
      resetForm();
    }
  }, [editingTransaction]);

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

  const selectedCard = cards.find(c => c.id === cardId);

  return (
    <form onSubmit={handleSubmit} className={`bg-white p-6 rounded-[2rem] shadow-xl border-2 transition-all duration-300 space-y-5 ${editingTransaction ? 'border-blue-400 bg-blue-50/30' : 'border-slate-50'}`}>
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-xl font-black text-slate-800 tracking-tight">
          {editingTransaction ? 'Editar Lançamento' : 'Novo Lançamento'}
        </h3>
        {editingTransaction && (
          <button type="button" onClick={onCancelEdit} className="text-[10px] font-black uppercase text-rose-500 hover:bg-rose-100 px-3 py-1 rounded-full transition-all">
            Cancelar
          </button>
        )}
      </div>
      
      <div className="flex bg-slate-100 p-1.5 rounded-2xl">
        <button
          type="button"
          onClick={() => setType(TransactionType.EXPENSE)}
          className={`flex-1 py-2.5 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${type === TransactionType.EXPENSE ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Despesa
        </button>
        <button
          type="button"
          onClick={() => setType(TransactionType.INCOME)}
          className={`flex-1 py-2.5 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${type === TransactionType.INCOME ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Receita
        </button>
      </div>

      {type === TransactionType.EXPENSE && (
        <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl">
            <button
              type="button"
              onClick={() => setMethod(PaymentMethod.CASH)}
              className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${method === PaymentMethod.CASH ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Saldo / Pix
            </button>
            <button
              type="button"
              onClick={() => setMethod(PaymentMethod.CREDIT_CARD)}
              className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${method === PaymentMethod.CREDIT_CARD ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Cartão Crédito
            </button>
          </div>

          {method === PaymentMethod.CREDIT_CARD && (
            <div className="space-y-2 animate-in zoom-in-95">
              <label className="block text-[10px] font-black text-slate-400 mb-1 uppercase tracking-widest ml-1">Selecione o Cartão</label>
              {cards.length > 0 ? (
                <div className="grid grid-cols-1 gap-2">
                  <select
                    value={cardId}
                    onChange={(e) => setCardId(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 appearance-none focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  >
                    {cards.map(card => (
                      <option key={card.id} value={card.id}>
                        {card.name} (**** {card.lastFourDigits})
                      </option>
                    ))}
                  </select>
                  {selectedCard && (
                    <div className={`mt-1 p-3 rounded-2xl ${selectedCard.color} text-white flex justify-between items-center shadow-md animate-in slide-in-from-left-2`}>
                       <span className="text-[10px] font-black uppercase">{selectedCard.name}</span>
                       <span className="text-[10px] font-mono opacity-80">**** {selectedCard.lastFourDigits}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl text-center">
                  <p className="text-[10px] font-bold text-amber-700 uppercase mb-2">Nenhum cartão cadastrado</p>
                  <button 
                    type="button"
                    onClick={onGoToCards}
                    className="w-full py-2 bg-amber-500 text-white rounded-xl text-[10px] font-black uppercase hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20"
                  >
                    Cadastrar Cartão Agora
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Descrição</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Supermercado, Aluguel..."
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all text-sm font-medium"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Valor do Lançamento</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">R$</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
                step="0.01"
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all text-sm font-black text-slate-800"
                required
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Categoria</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all text-sm font-medium"
              required
            >
              {categories.length === 0 && <option value="">Sem categorias</option>}
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Data</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all text-sm font-medium"
            />
          </div>
        </div>
      </div>

      {method === PaymentMethod.CREDIT_CARD && cards.length === 0 ? (
        <div className="py-4 text-center text-[10px] font-bold text-slate-400 uppercase italic">
          Aguardando cadastro de cartão...
        </div>
      ) : (
        <button
          type="submit"
          disabled={categories.length === 0}
          className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] text-white transition-all shadow-xl active:scale-[0.98] disabled:opacity-50 ${
            editingTransaction 
              ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/30' 
              : (type === TransactionType.EXPENSE ? 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/30' : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/30')
          }`}
        >
          {editingTransaction ? 'Salvar Alterações' : `Lançar ${type === TransactionType.EXPENSE ? 'Despesa' : 'Receita'}`}
        </button>
      )}
    </form>
  );
};
