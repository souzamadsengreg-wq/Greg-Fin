
import React, { useState } from 'react';
import { InvestmentGoal, Investment } from '../types';

interface InvestmentGoalsProps {
  goals: InvestmentGoal[];
  investments: Investment[];
  onAddGoal: (goal: Omit<InvestmentGoal, 'id'>) => void;
  onUpdateGoal: (goal: InvestmentGoal) => void;
  onDeleteGoal: (id: string) => void;
}

export const InvestmentGoals: React.FC<InvestmentGoalsProps> = ({ goals, investments, onAddGoal, onUpdateGoal, onDeleteGoal }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [title, setTitle] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [targetQuantity, setTargetQuantity] = useState('');
  const [unit, setUnit] = useState('BRL');
  const [linkedAssetName, setLinkedAssetName] = useState('');

  const handleEdit = (goal: InvestmentGoal) => {
    setEditingId(goal.id);
    setTitle(goal.title);
    setUnit(goal.unit);
    setTargetValue(goal.targetValue?.toString() || '');
    setTargetQuantity(goal.targetQuantity?.toString() || '');
    setLinkedAssetName(goal.linkedAssetName || '');
    setIsAdding(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      title,
      targetValue: unit === 'BRL' ? parseFloat(targetValue) : undefined,
      targetQuantity: unit !== 'BRL' ? parseFloat(targetQuantity) : undefined,
      unit,
      linkedAssetName: linkedAssetName || undefined
    };

    if (editingId) {
      onUpdateGoal({ ...data, id: editingId });
    } else {
      onAddGoal(data);
    }

    reset();
  };

  const reset = () => {
    setTitle('');
    setTargetValue('');
    setTargetQuantity('');
    setLinkedAssetName('');
    setEditingId(null);
    setIsAdding(false);
  };

  const getCurrentVal = (goal: InvestmentGoal) => {
    // Soma todos os ativos que combinam com o nome vinculado ou com o próprio título da meta
    const related = investments.filter(i => 
      (goal.linkedAssetName && i.assetName.toLowerCase() === goal.linkedAssetName.toLowerCase()) || 
      (!goal.linkedAssetName && i.assetName.toLowerCase() === goal.title.toLowerCase())
    );
    
    return goal.unit === 'BRL' 
      ? related.reduce((sum, i) => sum + i.currentValue, 0)
      : related.reduce((sum, i) => sum + (i.quantity || 0), 0);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Metas e Reservas</h3>
        <button onClick={() => setIsAdding(!isAdding)} className="px-4 py-2 bg-blue-600 text-white text-[10px] font-black rounded-xl uppercase hover:bg-blue-700 transition-all">
          {isAdding ? 'Cancelar' : '+ Nova Meta'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl border border-blue-100 shadow-sm space-y-4 animate-in fade-in slide-in-from-top-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase ml-1 tracking-widest">Nome da Meta</label>
              <input placeholder="Ex: Reserva de Emergência" value={title} onChange={e => setTitle(e.target.value)} className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm" required />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase ml-1 tracking-widest">Unidade de Medida</label>
              <select value={unit} onChange={e => setUnit(e.target.value)} className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm">
                <option value="BRL">Real (R$)</option>
                <option value="BTC">BTC</option>
                <option value="ETH">ETH</option>
                <option value="un">Quantidade (un)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black text-slate-400 uppercase ml-1 tracking-widest">Objetivo Final</label>
              <input 
                type="number" step="any" placeholder={`Valor em ${unit}`}
                value={unit === 'BRL' ? targetValue : targetQuantity}
                onChange={e => unit === 'BRL' ? setTargetValue(e.target.value) : setTargetQuantity(e.target.value)}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm" required 
              />
            </div>
          </div>
          <div className="flex flex-col md:flex-row gap-4">
             <div className="flex-1 space-y-1">
                <label className="text-[9px] font-black text-slate-400 uppercase ml-1 tracking-widest">Vincular a um ativo específico?</label>
                <select value={linkedAssetName} onChange={e => setLinkedAssetName(e.target.value)} className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm">
                  <option value="">Nenhum (usar nome da meta como filtro)</option>
                  {Array.from(new Set(investments.map(i => i.assetName))).map(name => <option key={name} value={name}>{name}</option>)}
                </select>
             </div>
             <button type="submit" className="md:w-64 bg-slate-900 text-white rounded-xl font-bold text-xs uppercase hover:bg-black transition-all h-[42px] mt-auto">
               {editingId ? 'Salvar Alterações' : 'Criar Meta'}
             </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goals.map(goal => {
          const cur = getCurrentVal(goal);
          const target = (goal.unit === 'BRL' ? goal.targetValue : goal.targetQuantity) || 1;
          const prog = Math.min((cur / target) * 100, 100);

          return (
            <div key={goal.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative group hover:border-blue-200 transition-all">
              <div className="flex justify-between mb-4">
                <div>
                  <h4 className="font-black text-slate-800 text-lg leading-tight">{goal.title}</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Unidade: {goal.unit}</p>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => handleEdit(goal)} className="p-2 bg-slate-50 text-slate-400 hover:text-blue-500 rounded-lg transition-all" title="Editar Meta">✎</button>
                  <button onClick={() => onDeleteGoal(goal.id)} className="p-2 bg-slate-50 text-slate-400 hover:text-rose-500 rounded-lg transition-all" title="Excluir Meta">🗑</button>
                </div>
              </div>
              <div className="flex justify-between items-end mb-2">
                <span className="text-xs font-black text-slate-600">
                  {cur.toLocaleString('pt-BR')} <span className="text-slate-300 font-medium">/ {target.toLocaleString('pt-BR')} {goal.unit !== 'BRL' ? goal.unit : ''}</span>
                </span>
                <span className="text-xl font-black text-blue-600">{prog.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ${prog >= 100 ? 'bg-emerald-500' : 'bg-blue-500'}`} 
                  style={{ width: `${prog}%` }}
                ></div>
              </div>
            </div>
          );
        })}
        {goals.length === 0 && !isAdding && (
          <div className="col-span-2 py-12 bg-slate-100/30 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center text-slate-400">
            <p className="text-sm font-bold uppercase tracking-widest">Nenhuma meta cadastrada</p>
          </div>
        )}
      </div>
    </div>
  );
};
