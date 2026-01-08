
export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE'
}

export enum PaymentMethod {
  CASH = 'CASH',
  CREDIT_CARD = 'CREDIT_CARD',
  // Added BANK_SYNC to support automated bank synchronization
  BANK_SYNC = 'BANK_SYNC'
}

export enum InvestmentType {
  STOCK = 'STOCK',
  FIXED_INCOME = 'FIXED_INCOME',
  CRYPTO = 'CRYPTO',
  REAL_ESTATE = 'REAL_ESTATE',
  OTHERS = 'OTHERS'
}

export interface CreditCard {
  id: string;
  name: string;
  limit: number;
  color: string;
  lastFourDigits: string;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: string;
  type: TransactionType;
  method: PaymentMethod;
  cardId?: string;
  // Added bankId to associate transactions with specific bank connections
  bankId?: string;
}

export interface Investment {
  id: string;
  assetName: string;
  type: InvestmentType;
  amountInvested: number;
  currentValue: number;
  quantity?: number;
  purchaseDate: string;
}

export interface InvestmentGoal {
  id: string;
  title: string;
  targetValue?: number;
  targetQuantity?: number;
  unit: string; // 'BRL', 'BTC', 'ETH', 'un'
  linkedAssetName?: string;
}

// Added BankConnection interface to resolve module export error for components using bank syncing
export interface BankConnection {
  id: string;
  bankName: string;
  accountType: string;
  lastSync: string;
  status: 'active' | 'error';
  color: string;
}

export interface FinancialState {
  transactions: Transaction[];
  investments: Investment[];
  cards: CreditCard[];
  goals: InvestmentGoal[];
  // Added connections to track linked banking accounts
  connections: BankConnection[];
}

export interface AIAdvice {
  summary: string;
  tips: string[];
  healthScore: number;
}
