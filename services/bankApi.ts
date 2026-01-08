
import { Transaction, TransactionType, PaymentMethod } from '../types';

const MOCK_DESCRIPTIONS = [
  { desc: 'Posto Shell', cat: 'Transporte', type: TransactionType.EXPENSE },
  { desc: 'iFood / Restaurante', cat: 'Alimentação', type: TransactionType.EXPENSE },
  { desc: 'Netflix Mensal', cat: 'Assinaturas', type: TransactionType.EXPENSE },
  { desc: 'Transferência Recebida', cat: 'Outros', type: TransactionType.INCOME },
  { desc: 'Supermercado Pão de Açúcar', cat: 'Alimentação', type: TransactionType.EXPENSE },
  { desc: 'Amazon.com.br', cat: 'Lazer', type: TransactionType.EXPENSE },
  { desc: 'Academia Bluefit', cat: 'Saúde', type: TransactionType.EXPENSE },
  { desc: 'Dividendos Mensais', cat: 'Dividendos', type: TransactionType.INCOME },
];

export const fetchBankTransactions = async (bankId: string): Promise<Transaction[]> => {
  // Simula um delay de rede de 2 segundos
  await new Promise(resolve => setTimeout(resolve, 2000));

  const numTransactions = Math.floor(Math.random() * 5) + 3;
  const newTransactions: Transaction[] = [];

  for (let i = 0; i < numTransactions; i++) {
    const mock = MOCK_DESCRIPTIONS[Math.floor(Math.random() * MOCK_DESCRIPTIONS.length)];
    const amount = mock.type === TransactionType.INCOME 
      ? Math.random() * 1000 + 100 
      : Math.random() * 200 + 10;

    newTransactions.push({
      id: `sync-${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toISOString().split('T')[0],
      description: `[SYNC] ${mock.desc}`,
      amount: parseFloat(amount.toFixed(2)),
      category: mock.cat,
      type: mock.type,
      method: PaymentMethod.BANK_SYNC,
      bankId: bankId
    });
  }

  return newTransactions;
};
