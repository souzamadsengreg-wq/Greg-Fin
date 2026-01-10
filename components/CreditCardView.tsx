
import React, { useState } from 'react';
import { Transaction, PaymentMethod, CreditCard } from '../types';

interface CreditCardViewProps {
  transactions: Transaction[];
  cards: CreditCard[];
  onAddCard: (card: Omit<CreditCard, 'id'>) => void;
  onEditTransaction: (t: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

const COLOR_PRESETS = [
  { name: 'Slate', value: 'bg-slate-800' },
  { name: 'Blue', value: 'bg-blue-600' },
  { name: 'Purple', value: 'bg-purple-600' },
  { name: 'Rose', value: 'bg-rose-600' },
  { name: 'Emerald', value: 'bg-emerald-600' },
  { name: 'Amber', value: 'bg-amber-600' },
  { name: 'Indigo', value: 'bg-indigo-600' },
];

export const CreditCardView: React.FC<CreditCardViewProps> = ({ 
  transactions, cards, onAddCard, onEditTransaction, onDeleteTransaction
}) => {
  const [showAddCard, setShowAddCard] = useState(false);
  const [newCardName, setNewCardName] = useState('');
  const [newCardDigits, setNewCardDigits] = useState('');
  const [newCardLimit, setNewCardLimit] = useState('');
  const [newCardColor, setNewCardColor] = useState(COLOR_PRESETS[0].value);
  const [selectedCardId, setSelectedCardId] = useState<string | 'all'>('all');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCardDigits.length !== 4) {
      alert("Os últimos dígitos devem ter exatamente 4 números.");
      return;
    }
    
    onAddCard({
      name: newCardName, 
      lastFourDigits: newCardDigits,
      limit: parseFloat(newCardLimit), 
      color: newCardColor
    });
    
    // Reset
    setNewCardName(''); 
    setNewCardDigits(''); 
    setNewCardLimit('');
    setShowAddCard(false);
  };

  const filteredTransactions = transactions.filter(t => 
    t.method === PaymentMethod.CREDIT_CARD && (selectedCardId === 'all' || t.cardId === selectedCardId)
  );

  const totalSpentAllCards = transactions
    .filter(t => t.method === PaymentMethod.CREDIT_CARD)
    .reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900 p-8 rounded-[2rem] text-white shadow-xl">
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Total em Faturas</p>
          <h4 className="text-4xl font-black">R$ {totalSpentAllCards.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h4>
          <div className="mt-4 flex items-center space-x-2 text-slate-500 text-xs">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <span>Monitorando {cards.length} cartões ativos</span>
          </div>
        </div>
        <button 
          onClick={() => setShowAddCard(!showAddCard)} 
          className={`group flex flex-col items-center justify-center border-2 border-dashed rounded-[2rem] transition-all p-6 ${showAddCard ? 'border-rose-200 bg-rose-50 text-rose-500' : 'border-slate-200 bg-white hover:border-blue-400 hover:text-blue-500'}`}
        >
          <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-all ${showAddCard ? 'bg-rose-500 text-white rotate-45' : 'bg-slate-100 text-slate-400 group-hover:bg-blue-500 group-hover:text-white'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
          </div>
          <span className="font-black text-xs uppercase tracking-widest">{showAddCard ? 'Cancelar Cadastro' : 'Novo Cartão de Crédito'}</span>
        </button>
      </div>

      {/* Add Card Form */}
      {showAddCard && (
        <form onSubmit={handleAdd} className="bg-white p-8 rounded-[2rem] border border-blue-100 shadow-xl space-y-6 animate-in slide-in-from-top-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Instituição</label>
              <input 
                placeholder="Ex: Nubank, Itaú..." 
                value={newCardName} 
                onChange={e => setNewCardName(e.target.value)} 
                className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Últimos 4 Dígitos</label>
              <input 
                placeholder="0000" 
                maxLength={4} 
                value={newCardDigits} 
                onChange={e => setNewCardDigits(e.target.value.replace(/\D/g, ''))} 
                className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Limite Total (R$)</label>
              <input 
                type="number" 
                placeholder="0.00" 
                value={newCardLimit} 
                onChange={e => setNewCardLimit(e.target.value)} 
                className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                required 
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Selecione a Cor do Cartão</label>
            <div className="flex flex-wrap gap-3">
              {COLOR_PRESETS.map(color => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => setNewCardColor(color.value)}
                  className={`w-10 h-10 rounded-full ${color.value} transition-all border-4 ${newCardColor === color.value ? 'border-white ring-2 ring-blue-500 scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'}`}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          <button type="submit" className={`w-full py-4 ${newCardColor} text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg transition-all hover:brightness-110 active:scale-[0.99]`}>
            Salvar Novo Cartão
          </button>
        </form>
      )}

      {/* Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div 
          onClick={() => setSelectedCardId('all')} 
          className={`p-6 rounded-3xl cursor-pointer transition-all border-2 ${selectedCardId === 'all' ? 'border-blue-500 bg-blue-50' : 'border-slate-100 bg-white hover:border-slate-300'}`}
        >
          <div className="w-10 h-10 bg-slate-200 rounded-xl flex items-center justify-center text-slate-500 mb-3">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
          </div>
          <p className="text-sm font-black text-slate-800 uppercase tracking-tight">Todas as Faturas</p>
          <p className="text-xs text-slate-500">Visualização consolidada</p>
        </div>

        {cards.map(card => {
          const spent = transactions
            .filter(t => t.cardId === card.id)
            .reduce((s, t) => s + t.amount, 0);
          const available = Math.max(card.limit - spent, 0);
          const progress = Math.min((spent / card.limit) * 100, 100);

          return (
            <div 
              key={card.id} 
              onClick={() => setSelectedCardId(card.id)} 
              className={`${card.color} p-7 rounded-[2rem] text-white cursor-pointer relative overflow-hidden transition-all shadow-lg hover:shadow-2xl hover:-translate-y-1 ${selectedCardId === card.id ? 'ring-4 ring-blue-400 ring-offset-2' : ''}`}
            >
              {/* Card Design Elements */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
              
              <div className="relative z-10 flex justify-between items-start mb-6">
                <div>
                  <p className="text-[10px] font-black uppercase opacity-60 tracking-widest">{card.name}</p>
                  <h4 className="text-2xl font-black mt-1">R$ {spent.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h4>
                </div>
                <div className="w-10 h-6 bg-amber-400/80 rounded-md shadow-inner"></div> {/* Chip mock */}
              </div>

              <div className="relative z-10 space-y-3">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest opacity-80">
                  <span>Limite Disponível</span>
                  <span>R$ {available.toLocaleString('pt-BR')}</span>
                </div>
                <div className="w-full bg-black/20 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-white h-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                </div>
                <div className="flex justify-between items-end pt-2">
                   <p className="text-xs font-mono tracking-[0.2em] opacity-50">**** {card.lastFourDigits}</p>
                   <div className="flex -space-x-2">
                     <div className="w-6 h-6 rounded-full bg-white/20"></div>
                     <div className="w-6 h-6 rounded-full bg-white/10"></div>
                   </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Transactions Table for selected card */}
      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4">
        <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest">
            {selectedCardId === 'all' ? 'Lançamentos: Todos os Cartões' : `Lançamentos: ${cards.find(c => c.id === selectedCardId)?.name}`}
          </h3>
          <span className="text-[10px] font-black bg-slate-200 text-slate-600 px-3 py-1 rounded-full uppercase">
            {filteredTransactions.length} Itens
          </span>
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
              {filteredTransactions.map(t => (
                <tr key={t.id} className="hover:bg-slate-50 group transition-all">
                  <td className="px-8 py-5 text-xs text-slate-500 font-medium">{t.date}</td>
                  <td className="px-8 py-5">
                    <span className="text-sm font-bold text-slate-700 block">{t.description}</span>
                    <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{t.category}</span>
                  </td>
                  <td className="px-8 py-5 text-sm font-black text-right text-rose-500">
                    R$ {t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex justify-center space-x-3">
                      <button onClick={() => onEditTransaction(t)} className="p-2 text-slate-300 hover:text-blue-500 hover:bg-blue-50 rounded-xl transition-all">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                      </button>
                      <button onClick={() => onDeleteTransaction(t.id)} className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-8 py-12 text-center text-slate-400 italic text-sm">
                    Nenhum lançamento encontrado para este filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
