export interface DailyHeader {
  date: string;
  day: string;
  shopName: string;
  openingTime: string;
  closingTime: string;
}

export interface SaleEntry {
  id: string;
  time: string;
  itemName: string;
  quantity: number;
  rate: number;
  paymentMode: 'Cash' | 'UPI' | 'Card';
  amount: number;
}

export interface CashSystem {
  openingCash: number;
  sales: SaleEntry[];
  totalCashSales: number;
  totalUpiCardSales: number;
  totalSales: number;
  closingCash: number;
}

export interface InventoryItem {
  id: string;
  itemName: string;
  openingStock: number;
  soldToday: number;
  closingStock: number;
}

export interface PurchaseEntry {
  id: string;
  date: string;
  supplierName: string;
  item: string;
  quantity: number;
  rate: number;
  totalAmount: number;
  status: 'Paid' | 'Due';
}

export interface DailyChecklist {
  allSalesEntered: boolean;
  cashMatched: boolean;
  inventoryChecked: boolean;
  newStockRecorded: boolean;
  drawerLocked: boolean;
}

export interface WeeklyAudit {
  weekFrom: string;
  weekTo: string;
  totalWeeklySales: number;
  totalExpenses: number;
  profit: number;
  lowStockItems: string[];
}

export interface DayData {
  header: DailyHeader;
  cashSystem: CashSystem;
  inventory: InventoryItem[];
  purchases: PurchaseEntry[];
  checklist: DailyChecklist;
}
