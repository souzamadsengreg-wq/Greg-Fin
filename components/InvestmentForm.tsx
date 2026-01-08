
import React, { useState } from 'react';
import { InvestmentType, Investment } from '../types';

interface InvestmentFormProps {
  onAdd: (investment: Omit<Investment, 'id'>) => void;
}

export const InvestmentForm: React.FC<InvestmentFormProps> = ({ onAdd }) => {
  const [assetName, setAssetName] = useState('');
  const [type, setType] = useState<InvestmentType>(InvestmentType.STOCK);
  const [amountInvested, setAmountInvested] = useState('');
  const [currentValue, setCurrentValue] = useState('');
  const [quantity, setQuantity] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetName || !amountInvested) return;

    onAdd({
      assetName,
      type,
      amountInvested: parseFloat(amountInvested),
      currentValue: parseFloat(currentValue || amountInvested),
      quantity: quantity ? parseFloat(quantity) : undefined,
      purchaseDate
    });

    setAssetName('');
    setAmountInvested('');
    setCurrentValue('');
    setQuantity('');
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
      <h3 className="text-lg font-black text-slate-800 mb-2 uppercase tracking-tight">Novo Ativo</h3>
      
      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className="block text-[10px] font-black text-slate-400 mb-1 uppercase tracking-widest">Ativo / Ticker</label>
          <input
            type="text"
            value={assetName}
            onChange={(e) => setAssetName(e.target.value)}
            placeholder="Ex: PETR4, BTC, Tesouro..."
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            required
          />
        </div>
        <div>
          <label className="block text-[10px] font-black text-slate-400 mb-1 uppercase tracking-widest">Tipo</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as InvestmentType)}
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value={InvestmentType.STOCK}>Ações / FIIs</option>
            <option value={InvestmentType.FIXED_INCOME}>Renda Fixa</option>
            <option value={InvestmentType.CRYPTO}>Criptomoedas</option>
            <option value={InvestmentType.REAL_ESTATE}>Imóveis</option>
            <option value={InvestmentType.OTHERS}>Outros</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-[10px] font-black text-slate-400 mb-1 uppercase tracking-widest">Investido (R$)</label>
          <input
            type="number"
            value={amountInvested}
            onChange={(e) => setAmountInvested(e.target.value)}
            placeholder="0.00"
            step="0.01"
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            required
          />
        </div>
        <div>
          <label className="block text-[10px] font-black text-slate-400 mb-1 uppercase tracking-widest">Quantidade</label>
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="Ex: 0.01 ou 100"
            step="0.00000001"
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98]"
      >
        Registrar na Carteira
      </button>
    </form>
  );
};
