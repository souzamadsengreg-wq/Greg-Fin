
import React, { useState } from 'react';
import { Transaction, PaymentMethod, CreditCard } from '../types';

interface CreditCardViewProps {
  transactions: Transaction[];
  cards: CreditCard[];
  onAddCard: (card: Omit<CreditCard, 'id'>) => void;
  onEditTransaction: (t: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

export const CreditCardView: React.FC<CreditCardViewProps> = ({ 
  transactions, cards, onAddCard, onEditTransaction, onDeleteTransaction
}) => {
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCardName, setNewCardName] = useState('');
  const [newCardDigits, setNewCardDigits] = useState('');
  const [newCardLimit, setNewCardLimit] = useState('');
  const [newCardColor, setNewCardColor] = useState('bg-slate-800');
  const [selectedCardId, setSelectedCardId] = useState<string | 'all'>('all');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    onAddCard({
      name: newCardName, lastFourDigits: newCardDigits,
      limit: parseFloat(newCardLimit), color: newCardColor
    });
    setNewCardName(''); setNewCardDigits(''); setNewCardLimit('');
    setShowAddCard(false);
  };

  const filtered = transactions.filter(t => 
    t.method === PaymentMethod.CREDIT_CARD && (selectedCardId === 'all' || t.cardId === selectedCardId)
  );

  const totalInv = transactions.filter(t => t.method === PaymentMethod.CREDIT_CARD).reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900 p-6 rounded-3xl text-white">
          <p className="text-[10px] font-black uppercase text-slate-400">Total em Faturas</p>
          {/* Fix: Changed minFractionDigits to minimumFractionDigits to follow Intl.NumberFormatOptions spec */}
          <h4 className="text-3xl font-black">R$ {totalInv.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h4>
        </div>
        <button onClick={() => setShowAddCard(!showAddCard)} className="bg-white border-2 border-dashed border-slate-200 rounded-3xl font-black text-slate-400 hover:border-blue-400 hover:text-blue-500 transition-all">
          {showAddCard ? 'Fechar' : '+ Adicionar Novo Cartão'}
        </button>
      </div>

      {showAddCard && (
        <form onSubmit={handleAdd} className="bg-white p-6 rounded-3xl border border-blue-100 grid grid-cols-1 md:grid-cols-4 gap-4">
          <input placeholder="Instituição" value={newCardName} onChange={e => setNewCardName(e.target.value)} className="px-4 py-2 bg-slate-50 rounded-xl text-sm" required />
          <input placeholder="4 Últimos Dígitos" maxLength={4} value={newCardDigits} onChange={e => setNewCardDigits(e.target.value)} className="px-4 py-2 bg-slate-50 rounded-xl text-sm" required />
          <input type="number" placeholder="Limite" value={newCardLimit} onChange={e => setNewCardLimit(e.target.value)} className="px-4 py-2 bg-slate-50 rounded-xl text-sm" required />
          <button type="submit" className="bg-slate-900 text-white rounded-xl font-bold text-xs uppercase">Salvar</button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map(card => {
          const spent = transactions.filter(t => t.cardId === card.id).reduce((s, t) => s + t.amount, 0);
          return (
            <div key={card.id} onClick={() => setSelectedCardId(card.id)} className={`${card.color} p-6 rounded-3xl text-white cursor-pointer relative overflow-hidden ${selectedCardId === card.id ? 'ring-4 ring-blue-400' : ''}`}>
              <p className="text-xs font-bold opacity-60">{card.name}</p>
              <h4 className="text-xl font-black mt-1">R$ {spent.toLocaleString('pt-BR')}</h4>
              <p className="text-[10px] mt-4 opacity-40">**** {card.lastFourDigits}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-400 text-[10px] uppercase font-black">
            <tr><th className="px-6 py-4">Data</th><th className="px-6 py-4">Descrição</th><th className="px-6 py-4 text-right">Valor</th><th className="px-6 py-4 text-center">Ações</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map(t => (
              <tr key={t.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-xs text-slate-500">{t.date}</td>
                <td className="px-6 py-4 font-bold text-slate-700 text-sm">{t.description}</td>
                <td className="px-6 py-4 text-right font-black text-rose-500">R$ {t.amount.toLocaleString('pt-BR')}</td>
                <td className="px-6 py-4 text-center space-x-2">
                  <button onClick={() => onEditTransaction(t)} className="text-slate-300 hover:text-blue-500">✎</button>
                  <button onClick={() => onDeleteTransaction(t.id)} className="text-slate-300 hover:text-rose-500">✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
