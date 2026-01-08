
import React, { useState } from 'react';
import { Transaction, TransactionType, PaymentMethod } from '../types';

interface ImportToolProps {
  onImport: (transactions: Transaction[]) => void;
}

export const ImportTool: React.FC<ImportToolProps> = ({ onImport }) => {
  const [data, setData] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const handleImport = () => {
    if (!data.trim()) return;

    try {
      // Very simple CSV parsing (date, description, amount, type, category)
      const lines = data.trim().split('\n');
      // Added missing 'method' property to comply with the Transaction interface
      const imported: Transaction[] = lines.map((line, index) => {
        const [date, description, amount, type, category] = line.split(',').map(s => s.trim());
        
        if (!date || !description || isNaN(parseFloat(amount))) {
          throw new Error(`Linha ${index + 1} inválida.`);
        }

        return {
          id: Math.random().toString(36).substr(2, 9),
          date: date || new Date().toISOString().split('T')[0],
          description,
          amount: Math.abs(parseFloat(amount)),
          type: type?.toUpperCase() === 'INCOME' ? TransactionType.INCOME : TransactionType.EXPENSE,
          category: category || 'Outros',
          method: PaymentMethod.CASH
        };
      });

      onImport(imported);
      setData('');
      setStatus(`Sucesso! ${imported.length} transações importadas.`);
      setTimeout(() => setStatus(null), 3000);
    } catch (err: any) {
      setStatus(`Erro: ${err.message}`);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
      <h3 className="text-lg font-semibold text-slate-800 mb-2">Importar Transações</h3>
      <p className="text-sm text-slate-500 mb-4">
        Cole dados no formato CSV (data, descrição, valor, tipo, categoria). Exemplo:<br/>
        <code className="bg-slate-100 px-1 rounded">2023-10-27, Mercado, 150.00, expense, Alimentação</code>
      </p>
      
      <textarea
        value={data}
        onChange={(e) => setData(e.target.value)}
        className="w-full h-32 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none mb-4 font-mono text-sm"
        placeholder="Cole aqui..."
      />

      <div className="flex items-center justify-between">
        <button
          onClick={handleImport}
          className="px-6 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-medium transition-all"
        >
          Processar Importação
        </button>
        {status && (
          <span className={`text-sm ${status.includes('Erro') ? 'text-rose-500' : 'text-emerald-500'}`}>
            {status}
          </span>
        )}
      </div>
    </div>
  );
};
