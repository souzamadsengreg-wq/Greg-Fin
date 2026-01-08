
import React, { useState } from 'react';
import { BankConnection } from '../types';
import { fetchBankTransactions } from '../services/bankApi';
import { Transaction } from '../types';

interface BankSyncProps {
  connections: BankConnection[];
  onAddConnection: (conn: Omit<BankConnection, 'id'>) => void;
  onSync: (bankId: string, transactions: Transaction[]) => void;
}

const AVAILABLE_BANKS = [
  { name: 'Nubank', color: 'bg-purple-600' },
  { name: 'Itaú', color: 'bg-orange-600' },
  { name: 'Bradesco', color: 'bg-rose-700' },
  { name: 'Banco Inter', color: 'bg-orange-500' },
  { name: 'Santander', color: 'bg-red-600' },
  { name: 'XP Investimentos', color: 'bg-slate-900' }
];

export const BankSync: React.FC<BankSyncProps> = ({ connections, onAddConnection, onSync }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const handleConnect = (bank: typeof AVAILABLE_BANKS[0]) => {
    onAddConnection({
      bankName: bank.name,
      accountType: 'Conta Corrente',
      lastSync: 'Nunca sincronizado',
      status: 'active',
      color: bank.color
    });
    setIsAdding(false);
  };

  const handleSync = async (conn: BankConnection) => {
    setSyncingId(conn.id);
    try {
      const transactions = await fetchBankTransactions(conn.id);
      onSync(conn.id, transactions);
    } catch (error) {
      console.error("Erro no sync", error);
    } finally {
      setSyncingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-slate-800">Conexões Bancárias</h3>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-blue-700 transition-all"
        >
          {isAdding ? 'Cancelar' : '+ Conectar Novo Banco'}
        </button>
      </div>

      {isAdding && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-white p-6 rounded-2xl border border-blue-100 shadow-sm animate-in slide-in-from-top-4">
          {AVAILABLE_BANKS.map(bank => (
            <button
              key={bank.name}
              onClick={() => handleConnect(bank)}
              className="flex items-center space-x-3 p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all group"
            >
              <div className={`w-10 h-10 ${bank.color} rounded-lg flex items-center justify-center text-white font-bold`}>
                {bank.name[0]}
              </div>
              <span className="font-semibold text-slate-700 text-sm group-hover:text-blue-700">{bank.name}</span>
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {connections.length > 0 ? (
          connections.map(conn => (
            <div key={conn.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between group hover:border-blue-200 transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 ${conn.color} rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-inner`}>
                    {conn.bankName[0]}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">{conn.bankName}</h4>
                    <p className="text-xs text-slate-400">{conn.accountType}</p>
                  </div>
                </div>
                <div className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${conn.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                  {conn.status === 'active' ? 'Conectado' : 'Erro'}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Último Sync</span>
                  <span className="font-medium text-slate-700">{conn.lastSync}</span>
                </div>
                <button
                  onClick={() => handleSync(conn)}
                  disabled={syncingId === conn.id}
                  className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center space-x-2 ${
                    syncingId === conn.id ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-slate-900 text-white hover:bg-black'
                  }`}
                >
                  {syncingId === conn.id ? (
                    <><div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div><span>Sincronizando...</span></>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                      <span>Sincronizar Agora</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-2 py-12 bg-slate-100/50 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
            <svg className="w-12 h-12 mb-3 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
            <p className="font-medium">Nenhum banco conectado.</p>
            <p className="text-xs">Conecte sua conta para importar transações automaticamente.</p>
          </div>
        )}
      </div>
    </div>
  );
};
