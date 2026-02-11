import { useState, useEffect } from 'react';
import { DailyHeader, SaleEntry, InventoryItem, PurchaseEntry, DailyChecklist, WeeklyAudit, DayData } from './types';

const generateId = () => Math.random().toString(36).substr(2, 9);

const getDayName = (dateStr: string) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { weekday: 'long' });
};

const getCurrentTime = () => {
  const now = new Date();
  return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
};

// Get all saved dates from localStorage
const getSavedDates = (): string[] => {
  const dates: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('shopData_')) {
      dates.push(key.replace('shopData_', ''));
    }
  }
  return dates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
};

export function App() {
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'history'>('daily');
  const [savedDates, setSavedDates] = useState<string[]>([]);
  const [selectedHistoryDate, setSelectedHistoryDate] = useState<string>('');
  const [historyData, setHistoryData] = useState<DayData | null>(null);
  
  // Daily Header State
  const [header, setHeader] = useState<DailyHeader>({
    date: new Date().toISOString().split('T')[0],
    day: getDayName(new Date().toISOString().split('T')[0]),
    shopName: '',
    openingTime: '09:00',
    closingTime: '21:00',
  });

  // Cash System State
  const [openingCash, setOpeningCash] = useState<number>(0);
  const [sales, setSales] = useState<SaleEntry[]>([]);
  const [closingCash, setClosingCash] = useState<number>(0);

  // New Sale Form
  const [newSale, setNewSale] = useState({
    time: getCurrentTime(),
    itemName: '',
    quantity: 1,
    rate: 0,
    paymentMode: 'Cash' as 'Cash' | 'UPI' | 'Card',
  });

  // Inventory State
  const [inventory, setInventory] = useState<InventoryItem[]>([
    { id: generateId(), itemName: 'Notebook', openingStock: 50, soldToday: 0, closingStock: 50 },
    { id: generateId(), itemName: 'Pen', openingStock: 200, soldToday: 0, closingStock: 200 },
    { id: generateId(), itemName: 'Pencil', openingStock: 150, soldToday: 0, closingStock: 150 },
    { id: generateId(), itemName: 'Eraser', openingStock: 100, soldToday: 0, closingStock: 100 },
    { id: generateId(), itemName: 'Scale', openingStock: 80, soldToday: 0, closingStock: 80 },
  ]);

  const [newInventoryItem, setNewInventoryItem] = useState({ itemName: '', openingStock: 0 });

  // Purchase State
  const [purchases, setPurchases] = useState<PurchaseEntry[]>([]);
  const [newPurchase, setNewPurchase] = useState({
    date: new Date().toISOString().split('T')[0],
    supplierName: '',
    item: '',
    quantity: 0,
    rate: 0,
    status: 'Paid' as 'Paid' | 'Due',
  });

  // Checklist State
  const [checklist, setChecklist] = useState<DailyChecklist>({
    allSalesEntered: false,
    cashMatched: false,
    inventoryChecked: false,
    newStockRecorded: false,
    drawerLocked: false,
  });

  // Weekly Audit State
  const [weeklyAudit, setWeeklyAudit] = useState<WeeklyAudit>({
    weekFrom: '',
    weekTo: '',
    totalWeeklySales: 0,
    totalExpenses: 0,
    profit: 0,
    lowStockItems: ['', ''],
  });

  // Calculations
  const totalCashSales = sales.filter(s => s.paymentMode === 'Cash').reduce((sum, s) => sum + s.amount, 0);
  const totalUpiCardSales = sales.filter(s => s.paymentMode !== 'Cash').reduce((sum, s) => sum + s.amount, 0);
  const totalSales = sales.reduce((sum, s) => sum + s.amount, 0);
  const expectedClosingCash = openingCash + totalCashSales;
  const cashMatched = closingCash === expectedClosingCash;

  // Update day when date changes
  useEffect(() => {
    setHeader(prev => ({ ...prev, day: getDayName(prev.date) }));
  }, [header.date]);

  // Add sale
  const addSale = () => {
    if (!newSale.itemName || newSale.rate <= 0) return;
    const sale: SaleEntry = {
      id: generateId(),
      ...newSale,
      amount: newSale.quantity * newSale.rate,
    };
    setSales([...sales, sale]);
    setNewSale({
      time: getCurrentTime(),
      itemName: '',
      quantity: 1,
      rate: 0,
      paymentMode: 'Cash',
    });
  };

  // Delete sale
  const deleteSale = (id: string) => {
    setSales(sales.filter(s => s.id !== id));
  };

  // Add inventory item
  const addInventoryItem = () => {
    if (!newInventoryItem.itemName) return;
    const item: InventoryItem = {
      id: generateId(),
      itemName: newInventoryItem.itemName,
      openingStock: newInventoryItem.openingStock,
      soldToday: 0,
      closingStock: newInventoryItem.openingStock,
    };
    setInventory([...inventory, item]);
    setNewInventoryItem({ itemName: '', openingStock: 0 });
  };

  // Update inventory sold
  const updateInventorySold = (id: string, sold: number) => {
    setInventory(inventory.map(item => {
      if (item.id === id) {
        return { ...item, soldToday: sold, closingStock: item.openingStock - sold };
      }
      return item;
    }));
  };

  // Delete inventory item
  const deleteInventoryItem = (id: string) => {
    setInventory(inventory.filter(i => i.id !== id));
  };

  // Add purchase
  const addPurchase = () => {
    if (!newPurchase.item || !newPurchase.supplierName) return;
    const purchase: PurchaseEntry = {
      id: generateId(),
      ...newPurchase,
      totalAmount: newPurchase.quantity * newPurchase.rate,
    };
    setPurchases([...purchases, purchase]);
    setNewPurchase({
      date: new Date().toISOString().split('T')[0],
      supplierName: '',
      item: '',
      quantity: 0,
      rate: 0,
      status: 'Paid',
    });
  };

  // Delete purchase
  const deletePurchase = (id: string) => {
    setPurchases(purchases.filter(p => p.id !== id));
  };

  // Load saved dates on mount
  useEffect(() => {
    setSavedDates(getSavedDates());
  }, []);

  // Save all data
  const saveDayData = () => {
    const dayData: DayData = {
      header,
      cashSystem: {
        openingCash,
        sales,
        totalCashSales,
        totalUpiCardSales,
        totalSales,
        closingCash,
      },
      inventory,
      purchases,
      checklist,
    };
    localStorage.setItem(`shopData_${header.date}`, JSON.stringify(dayData));
    setSavedDates(getSavedDates());
    alert('Data saved successfully!');
  };

  // Load data for a specific date
  const loadData = (date: string) => {
    const saved = localStorage.getItem(`shopData_${date}`);
    if (saved) {
      const data: DayData = JSON.parse(saved);
      setHeader(data.header);
      setOpeningCash(data.cashSystem.openingCash);
      setSales(data.cashSystem.sales);
      setClosingCash(data.cashSystem.closingCash);
      setInventory(data.inventory);
      setPurchases(data.purchases);
      setChecklist(data.checklist);
    }
  };

  // Load history data for viewing
  const loadHistoryData = (date: string) => {
    setSelectedHistoryDate(date);
    const saved = localStorage.getItem(`shopData_${date}`);
    if (saved) {
      setHistoryData(JSON.parse(saved));
    } else {
      setHistoryData(null);
    }
  };

  // Delete a saved record
  const deleteSavedRecord = (date: string) => {
    if (confirm(`Are you sure you want to delete the record for ${date}?`)) {
      localStorage.removeItem(`shopData_${date}`);
      setSavedDates(getSavedDates());
      if (selectedHistoryDate === date) {
        setSelectedHistoryDate('');
        setHistoryData(null);
      }
    }
  };

  // Generate and download invoice
  const downloadInvoice = (data: DayData) => {
    const totalCashSales = data.cashSystem.sales.filter(s => s.paymentMode === 'Cash').reduce((sum, s) => sum + s.amount, 0);
    const totalUpiCardSales = data.cashSystem.sales.filter(s => s.paymentMode !== 'Cash').reduce((sum, s) => sum + s.amount, 0);
    const totalSales = data.cashSystem.sales.reduce((sum, s) => sum + s.amount, 0);
    const expectedClosingCash = data.cashSystem.openingCash + totalCashSales;
    const cashMatched = data.cashSystem.closingCash === expectedClosingCash;

    const invoiceContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Daily Invoice - ${data.header.date}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Segoe UI', Arial, sans-serif; 
      padding: 20px; 
      max-width: 800px; 
      margin: 0 auto;
      background: #fff;
      color: #333;
    }
    .header { 
      text-align: center; 
      border-bottom: 3px double #333; 
      padding-bottom: 20px; 
      margin-bottom: 20px; 
    }
    .shop-name { 
      font-size: 28px; 
      font-weight: bold; 
      color: #1a1a1a; 
      margin-bottom: 5px;
    }
    .invoice-title {
      font-size: 20px;
      color: #666;
      margin-bottom: 10px;
    }
    .date-box {
      display: inline-block;
      background: #f0f0f0;
      padding: 8px 20px;
      border-radius: 5px;
      margin-top: 10px;
    }
    .section { 
      margin-bottom: 25px; 
      border: 1px solid #ddd;
      border-radius: 8px;
      overflow: hidden;
    }
    .section-header { 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white; 
      padding: 12px 15px; 
      font-weight: bold;
      font-size: 16px;
    }
    .section-content { padding: 15px; }
    table { 
      width: 100%; 
      border-collapse: collapse; 
      margin-top: 10px;
    }
    th, td { 
      border: 1px solid #ddd; 
      padding: 10px; 
      text-align: left; 
    }
    th { 
      background: #f8f9fa; 
      font-weight: 600;
      color: #555;
    }
    tr:nth-child(even) { background: #fafafa; }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 15px;
      margin-top: 15px;
    }
    .summary-box {
      padding: 15px;
      border-radius: 8px;
      text-align: center;
    }
    .summary-box.green { background: #d4edda; border: 1px solid #c3e6cb; }
    .summary-box.purple { background: #e2d4f0; border: 1px solid #d4c4e6; }
    .summary-box.blue { background: #cce5ff; border: 1px solid #b8daff; }
    .summary-box.orange { background: #fff3cd; border: 1px solid #ffeeba; }
    .summary-label { font-size: 12px; color: #666; margin-bottom: 5px; }
    .summary-value { font-size: 22px; font-weight: bold; }
    .verification {
      padding: 15px;
      border-radius: 8px;
      margin-top: 15px;
      text-align: center;
    }
    .verification.success { background: #d4edda; border: 2px solid #28a745; }
    .verification.failure { background: #f8d7da; border: 2px solid #dc3545; }
    .verification .status { font-size: 24px; font-weight: bold; }
    .checklist-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 10px;
    }
    .checklist-item {
      padding: 10px;
      text-align: center;
      border-radius: 5px;
      font-size: 12px;
    }
    .checklist-item.done { background: #d4edda; }
    .checklist-item.pending { background: #f8d7da; }
    .footer {
      text-align: center;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 2px solid #ddd;
      color: #666;
      font-size: 12px;
    }
    .golden-rules {
      background: #fff3cd;
      border: 1px solid #ffc107;
      border-radius: 8px;
      padding: 15px;
      margin-bottom: 20px;
    }
    .golden-rules h3 { color: #856404; margin-bottom: 10px; }
    .golden-rules ul { margin-left: 20px; color: #664d03; }
    .golden-rules li { margin: 5px 0; }
    @media print {
      body { padding: 10px; }
      .section { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="shop-name">${data.header.shopName || 'My Shop'}</div>
    <div class="invoice-title">📋 DAILY BUSINESS REPORT</div>
    <div class="date-box">
      <strong>Date:</strong> ${new Date(data.header.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })} | 
      <strong>Day:</strong> ${data.header.day} |
      <strong>Time:</strong> ${data.header.openingTime} - ${data.header.closingTime}
    </div>
  </div>

  <div class="golden-rules">
    <h3>🧠 Golden Rules Reminder</h3>
    <ul>
      <li>No entry = no sale (even ₹10)</li>
      <li>Never mix personal money</li>
      <li>Close register DAILY</li>
      <li>One pen, one copy only</li>
    </ul>
  </div>

  <div class="section">
    <div class="section-header">💰 DAILY CASH SYSTEM</div>
    <div class="section-content">
      <div class="summary-grid">
        <div class="summary-box orange">
          <div class="summary-label">Opening Cash</div>
          <div class="summary-value">₹${data.cashSystem.openingCash.toLocaleString()}</div>
        </div>
        <div class="summary-box orange">
          <div class="summary-label">Closing Cash</div>
          <div class="summary-value">₹${data.cashSystem.closingCash.toLocaleString()}</div>
        </div>
      </div>

      <h4 style="margin: 20px 0 10px; color: #555;">📝 Sales Entries</h4>
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>Item Name</th>
            <th style="text-align:center">Qty</th>
            <th style="text-align:right">Rate</th>
            <th style="text-align:center">Payment</th>
            <th style="text-align:right">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${data.cashSystem.sales.length === 0 ? `
            <tr><td colspan="6" style="text-align:center; color:#999; padding:20px;">No sales recorded</td></tr>
          ` : data.cashSystem.sales.map(sale => `
            <tr>
              <td>${sale.time}</td>
              <td>${sale.itemName}</td>
              <td style="text-align:center">${sale.quantity}</td>
              <td style="text-align:right">₹${sale.rate}</td>
              <td style="text-align:center">${sale.paymentMode}</td>
              <td style="text-align:right; font-weight:600">₹${sale.amount.toLocaleString()}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="summary-grid" style="margin-top: 20px;">
        <div class="summary-box green">
          <div class="summary-label">Total Cash Sales</div>
          <div class="summary-value" style="color: #28a745">₹${totalCashSales.toLocaleString()}</div>
        </div>
        <div class="summary-box purple">
          <div class="summary-label">Total UPI/Card Sales</div>
          <div class="summary-value" style="color: #6f42c1">₹${totalUpiCardSales.toLocaleString()}</div>
        </div>
        <div class="summary-box blue" style="grid-column: span 2;">
          <div class="summary-label">Total Sales Today</div>
          <div class="summary-value" style="color: #007bff">₹${totalSales.toLocaleString()}</div>
        </div>
      </div>

      <div class="verification ${cashMatched ? 'success' : 'failure'}">
        <div class="status">${cashMatched ? '✔ CASH MATCHED' : '✖ CASH NOT MATCHED'}</div>
        <p style="margin-top: 5px; font-size: 14px;">
          Opening Cash (₹${data.cashSystem.openingCash}) + Cash Sales (₹${totalCashSales}) = Expected: ₹${expectedClosingCash} | Actual: ₹${data.cashSystem.closingCash}
        </p>
        ${!cashMatched ? `<p style="color: #dc3545; margin-top: 5px;">⚠️ Difference: ₹${Math.abs(expectedClosingCash - data.cashSystem.closingCash)}</p>` : ''}
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-header">📦 DAILY INVENTORY MOVEMENT</div>
    <div class="section-content">
      <table>
        <thead>
          <tr>
            <th>Item Name</th>
            <th style="text-align:center">Opening Stock</th>
            <th style="text-align:center">Sold Today</th>
            <th style="text-align:center">Closing Stock</th>
          </tr>
        </thead>
        <tbody>
          ${data.inventory.map(item => `
            <tr>
              <td>${item.itemName}</td>
              <td style="text-align:center">${item.openingStock}</td>
              <td style="text-align:center">${item.soldToday}</td>
              <td style="text-align:center; font-weight:600; color: #6f42c1">${item.closingStock}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  </div>

  ${data.purchases.length > 0 ? `
  <div class="section">
    <div class="section-header">🧾 PURCHASE / NEW STOCK ENTRY</div>
    <div class="section-content">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Supplier</th>
            <th>Item</th>
            <th style="text-align:center">Qty</th>
            <th style="text-align:right">Rate</th>
            <th style="text-align:right">Total</th>
            <th style="text-align:center">Status</th>
          </tr>
        </thead>
        <tbody>
          ${data.purchases.map(p => `
            <tr>
              <td>${p.date}</td>
              <td>${p.supplierName}</td>
              <td>${p.item}</td>
              <td style="text-align:center">${p.quantity}</td>
              <td style="text-align:right">₹${p.rate}</td>
              <td style="text-align:right; font-weight:600">₹${p.totalAmount.toLocaleString()}</td>
              <td style="text-align:center">
                <span style="color: ${p.status === 'Paid' ? '#28a745' : '#dc3545'}; font-weight: 600">${p.status}</span>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  </div>
  ` : ''}

  <div class="section">
    <div class="section-header">⚠️ DAILY CHECKLIST</div>
    <div class="section-content">
      <div class="checklist-grid">
        <div class="checklist-item ${data.checklist.allSalesEntered ? 'done' : 'pending'}">
          ${data.checklist.allSalesEntered ? '✔' : '☐'}<br>All sales entered
        </div>
        <div class="checklist-item ${data.checklist.cashMatched ? 'done' : 'pending'}">
          ${data.checklist.cashMatched ? '✔' : '☐'}<br>Cash matched
        </div>
        <div class="checklist-item ${data.checklist.inventoryChecked ? 'done' : 'pending'}">
          ${data.checklist.inventoryChecked ? '✔' : '☐'}<br>Inventory checked
        </div>
        <div class="checklist-item ${data.checklist.newStockRecorded ? 'done' : 'pending'}">
          ${data.checklist.newStockRecorded ? '✔' : '☐'}<br>New stock recorded
        </div>
        <div class="checklist-item ${data.checklist.drawerLocked ? 'done' : 'pending'}">
          ${data.checklist.drawerLocked ? '✔' : '☐'}<br>Drawer locked
        </div>
      </div>
    </div>
  </div>

  <div class="footer">
    <p><strong>Generated by Shop Ledger Pro</strong></p>
    <p>This is a computer-generated daily business report</p>
    <p style="margin-top: 10px; font-style: italic;">"No entry = no sale (even ₹10)"</p>
  </div>
</body>
</html>
`;

    // Create and download the invoice
    const blob = new Blob([invoiceContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice_${data.header.date}_${data.header.shopName || 'Shop'}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold">Shop Ledger Pro</h1>
                <p className="text-amber-100 text-sm">Daily Business Management System</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('daily')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'daily' ? 'bg-white text-amber-600' : 'bg-white/20 hover:bg-white/30'}`}
              >
                📅 Daily
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'history' ? 'bg-white text-amber-600' : 'bg-white/20 hover:bg-white/30'}`}
              >
                📂 History
              </button>
              <button
                onClick={() => setActiveTab('weekly')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'weekly' ? 'bg-white text-amber-600' : 'bg-white/20 hover:bg-white/30'}`}
              >
                🔄 Weekly Audit
              </button>
            </div>
          </div>
        </div>
      </header>

      {activeTab === 'daily' ? (
        <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
          {/* Golden Rules Banner */}
          <div className="bg-gradient-to-r from-yellow-400 to-amber-400 rounded-xl p-4 shadow-md">
            <h3 className="font-bold text-amber-900 flex items-center gap-2">
              <span className="text-xl">🧠</span> GOLDEN RULES - DON'T IGNORE
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-2 text-sm text-amber-800">
              <span>✓ No entry = no sale</span>
              <span>✓ Never mix personal money</span>
              <span>✓ Close register DAILY</span>
              <span>✓ One pen, one copy only</span>
              <span>✓ If tired → still write</span>
            </div>
          </div>

          {/* Daily Header Section */}
          <section className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-3">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span>🗓️</span> PAGE 1: DAILY HEADER (VERY IMPORTANT)
              </h2>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Date</label>
                <input
                  type="date"
                  value={header.date}
                  onChange={(e) => {
                    setHeader({ ...header, date: e.target.value });
                    loadData(e.target.value);
                  }}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Day</label>
                <input
                  type="text"
                  value={header.day}
                  readOnly
                  className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2 text-gray-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Shop Name</label>
                <input
                  type="text"
                  value={header.shopName}
                  onChange={(e) => setHeader({ ...header, shopName: e.target.value })}
                  placeholder="Enter shop name"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Opening Time</label>
                <input
                  type="time"
                  value={header.openingTime}
                  onChange={(e) => setHeader({ ...header, openingTime: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Closing Time</label>
                <input
                  type="time"
                  value={header.closingTime}
                  onChange={(e) => setHeader({ ...header, closingTime: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </section>

          {/* Cash System Section */}
          <section className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-3">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span>💰</span> SECTION 1: DAILY CASH SYSTEM
              </h2>
            </div>
            <div className="p-4 space-y-4">
              {/* Morning */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <h3 className="font-semibold text-amber-800 mb-2">🌅 Morning (Before Shop Opens)</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Opening Cash (Cash in drawer)</label>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-green-600">₹</span>
                    <input
                      type="number"
                      value={openingCash || ''}
                      onChange={(e) => setOpeningCash(Number(e.target.value))}
                      placeholder="0"
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-lg font-semibold focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
              </div>

              {/* Sales Entry */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-800 mb-3">📝 During the Day - Add Sale Entry</h3>
                <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                  <input
                    type="time"
                    value={newSale.time}
                    onChange={(e) => setNewSale({ ...newSale, time: e.target.value })}
                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    value={newSale.itemName}
                    onChange={(e) => setNewSale({ ...newSale, itemName: e.target.value })}
                    placeholder="Item Name"
                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    value={newSale.quantity || ''}
                    onChange={(e) => setNewSale({ ...newSale, quantity: Number(e.target.value) })}
                    placeholder="Qty"
                    min="1"
                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    value={newSale.rate || ''}
                    onChange={(e) => setNewSale({ ...newSale, rate: Number(e.target.value) })}
                    placeholder="Rate"
                    min="0"
                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  />
                  <select
                    value={newSale.paymentMode}
                    onChange={(e) => setNewSale({ ...newSale, paymentMode: e.target.value as 'Cash' | 'UPI' | 'Card' })}
                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Card">Card</option>
                  </select>
                  <button
                    onClick={addSale}
                    className="bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg px-4 py-2 transition-colors"
                  >
                    + Add Sale
                  </button>
                </div>
                <p className="text-sm text-blue-600 mt-2">
                  💡 Amount: ₹{(newSale.quantity * newSale.rate).toLocaleString()}
                </p>
              </div>

              {/* Sales Table */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 px-3 py-2 text-left text-sm font-semibold">Time</th>
                      <th className="border border-gray-300 px-3 py-2 text-left text-sm font-semibold">Item Name</th>
                      <th className="border border-gray-300 px-3 py-2 text-center text-sm font-semibold">Qty</th>
                      <th className="border border-gray-300 px-3 py-2 text-right text-sm font-semibold">Rate</th>
                      <th className="border border-gray-300 px-3 py-2 text-center text-sm font-semibold">Payment Mode</th>
                      <th className="border border-gray-300 px-3 py-2 text-right text-sm font-semibold">Amount</th>
                      <th className="border border-gray-300 px-3 py-2 text-center text-sm font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="border border-gray-300 px-3 py-8 text-center text-gray-400">
                          No sales recorded yet. Start adding sales above.
                        </td>
                      </tr>
                    ) : (
                      sales.map((sale) => (
                        <tr key={sale.id} className="hover:bg-gray-50">
                          <td className="border border-gray-300 px-3 py-2">{sale.time}</td>
                          <td className="border border-gray-300 px-3 py-2">{sale.itemName}</td>
                          <td className="border border-gray-300 px-3 py-2 text-center">{sale.quantity}</td>
                          <td className="border border-gray-300 px-3 py-2 text-right">₹{sale.rate}</td>
                          <td className="border border-gray-300 px-3 py-2 text-center">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              sale.paymentMode === 'Cash' ? 'bg-green-100 text-green-700' :
                              sale.paymentMode === 'UPI' ? 'bg-purple-100 text-purple-700' :
                              'bg-blue-100 text-blue-700'
                            }`}>
                              {sale.paymentMode}
                            </span>
                          </td>
                          <td className="border border-gray-300 px-3 py-2 text-right font-semibold">₹{sale.amount.toLocaleString()}</td>
                          <td className="border border-gray-300 px-3 py-2 text-center">
                            <button
                              onClick={() => deleteSale(sale.id)}
                              className="text-red-500 hover:text-red-700"
                            >
                              🗑️
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Night Summary */}
              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <h3 className="font-semibold text-indigo-800 mb-3">🌙 Night (Before Closing Shop)</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-white rounded-lg p-3 border">
                    <label className="block text-sm text-gray-500">Total Cash Sales</label>
                    <p className="text-2xl font-bold text-green-600">₹{totalCashSales.toLocaleString()}</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 border">
                    <label className="block text-sm text-gray-500">Total UPI/Card Sales</label>
                    <p className="text-2xl font-bold text-purple-600">₹{totalUpiCardSales.toLocaleString()}</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 border">
                    <label className="block text-sm text-gray-500">Total Sales Today</label>
                    <p className="text-2xl font-bold text-blue-600">₹{totalSales.toLocaleString()}</p>
                  </div>
                  <div className="bg-white rounded-lg p-3 border">
                    <label className="block text-sm text-gray-500">Closing Cash in Drawer</label>
                    <div className="flex items-center gap-1">
                      <span className="text-lg font-bold text-green-600">₹</span>
                      <input
                        type="number"
                        value={closingCash || ''}
                        onChange={(e) => setClosingCash(Number(e.target.value))}
                        placeholder="0"
                        className="w-full text-2xl font-bold text-gray-800 bg-transparent focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Verification */}
                <div className={`mt-4 p-4 rounded-lg ${cashMatched ? 'bg-green-100 border border-green-300' : 'bg-red-100 border border-red-300'}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">🔎 Verification Check:</p>
                      <p className="text-sm">
                        Opening Cash (₹{openingCash}) + Cash Sales (₹{totalCashSales}) = Expected: ₹{expectedClosingCash}
                      </p>
                    </div>
                    <div className={`text-2xl font-bold ${cashMatched ? 'text-green-600' : 'text-red-600'}`}>
                      {cashMatched ? '✔ MATCHED' : '✖ NOT MATCHED'}
                    </div>
                  </div>
                  {!cashMatched && closingCash > 0 && (
                    <p className="text-red-600 text-sm mt-2 font-medium">
                      ⚠️ Difference: ₹{Math.abs(expectedClosingCash - closingCash)} - Find mistake same day, not tomorrow!
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Inventory Section */}
          <section className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-violet-600 text-white px-4 py-3">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span>📦</span> SECTION 2: DAILY INVENTORY MOVEMENT
              </h2>
            </div>
            <div className="p-4 space-y-4">
              <p className="text-sm text-gray-600 bg-yellow-50 p-2 rounded-lg">
                👉 Rule: Opening Stock = Yesterday's Closing Stock | Closing Stock must match shelf physically
              </p>

              {/* Add Inventory Item */}
              <div className="flex gap-2 items-end">
                <input
                  type="text"
                  value={newInventoryItem.itemName}
                  onChange={(e) => setNewInventoryItem({ ...newInventoryItem, itemName: e.target.value })}
                  placeholder="New Item Name"
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500"
                />
                <input
                  type="number"
                  value={newInventoryItem.openingStock || ''}
                  onChange={(e) => setNewInventoryItem({ ...newInventoryItem, openingStock: Number(e.target.value) })}
                  placeholder="Opening Stock"
                  className="w-32 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500"
                />
                <button
                  onClick={addInventoryItem}
                  className="bg-purple-500 hover:bg-purple-600 text-white font-semibold rounded-lg px-4 py-2"
                >
                  + Add Item
                </button>
              </div>

              {/* Inventory Table */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 px-3 py-2 text-left text-sm font-semibold">Item Name</th>
                      <th className="border border-gray-300 px-3 py-2 text-center text-sm font-semibold">Opening Stock</th>
                      <th className="border border-gray-300 px-3 py-2 text-center text-sm font-semibold">Sold Today</th>
                      <th className="border border-gray-300 px-3 py-2 text-center text-sm font-semibold">Closing Stock</th>
                      <th className="border border-gray-300 px-3 py-2 text-center text-sm font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="border border-gray-300 px-3 py-2 font-medium">{item.itemName}</td>
                        <td className="border border-gray-300 px-3 py-2 text-center">{item.openingStock}</td>
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          <input
                            type="number"
                            value={item.soldToday}
                            onChange={(e) => updateInventorySold(item.id, Number(e.target.value))}
                            min="0"
                            max={item.openingStock}
                            className="w-20 text-center border rounded px-2 py-1"
                          />
                        </td>
                        <td className="border border-gray-300 px-3 py-2 text-center font-semibold text-purple-700">{item.closingStock}</td>
                        <td className="border border-gray-300 px-3 py-2 text-center">
                          <button
                            onClick={() => deleteInventoryItem(item.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Purchase Section */}
          <section className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white px-4 py-3">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span>🧾</span> SECTION 3: PURCHASE / NEW STOCK ENTRY
              </h2>
            </div>
            <div className="p-4 space-y-4">
              <p className="text-sm text-gray-600 bg-yellow-50 p-2 rounded-lg">
                ⚠️ Whenever you buy stock, write same day!
              </p>

              {/* Add Purchase Form */}
              <div className="grid grid-cols-2 md:grid-cols-7 gap-3 items-end">
                <input
                  type="date"
                  value={newPurchase.date}
                  onChange={(e) => setNewPurchase({ ...newPurchase, date: e.target.value })}
                  className="border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="text"
                  value={newPurchase.supplierName}
                  onChange={(e) => setNewPurchase({ ...newPurchase, supplierName: e.target.value })}
                  placeholder="Supplier Name"
                  className="border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="text"
                  value={newPurchase.item}
                  onChange={(e) => setNewPurchase({ ...newPurchase, item: e.target.value })}
                  placeholder="Item"
                  className="border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="number"
                  value={newPurchase.quantity || ''}
                  onChange={(e) => setNewPurchase({ ...newPurchase, quantity: Number(e.target.value) })}
                  placeholder="Qty"
                  className="border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="number"
                  value={newPurchase.rate || ''}
                  onChange={(e) => setNewPurchase({ ...newPurchase, rate: Number(e.target.value) })}
                  placeholder="Rate"
                  className="border border-gray-300 rounded-lg px-3 py-2"
                />
                <select
                  value={newPurchase.status}
                  onChange={(e) => setNewPurchase({ ...newPurchase, status: e.target.value as 'Paid' | 'Due' })}
                  className="border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="Paid">Paid</option>
                  <option value="Due">Due</option>
                </select>
                <button
                  onClick={addPurchase}
                  className="bg-teal-500 hover:bg-teal-600 text-white font-semibold rounded-lg px-4 py-2"
                >
                  + Add
                </button>
              </div>

              {/* Purchases List */}
              {purchases.length > 0 && (
                <div className="space-y-2">
                  {purchases.map((purchase) => (
                    <div key={purchase.id} className="bg-gray-50 rounded-lg p-3 flex items-center justify-between">
                      <div>
                        <p className="font-medium">{purchase.item} - {purchase.quantity} pcs × ₹{purchase.rate} = ₹{purchase.totalAmount.toLocaleString()}</p>
                        <p className="text-sm text-gray-500">
                          {purchase.date} | {purchase.supplierName}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 rounded text-sm font-semibold ${purchase.status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {purchase.status}
                        </span>
                        <button onClick={() => deletePurchase(purchase.id)} className="text-red-500 hover:text-red-700">🗑️</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Checklist Section */}
          <section className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-3">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span>⚠️</span> SECTION 4: DAILY CHECKLIST (TICK SYSTEM)
              </h2>
            </div>
            <div className="p-4">
              <p className="text-sm text-red-600 font-medium mb-3">No tick = work incomplete!</p>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {[
                  { key: 'allSalesEntered', label: 'All sales entered', icon: '📝' },
                  { key: 'cashMatched', label: 'Cash matched', icon: '💵' },
                  { key: 'inventoryChecked', label: 'Inventory checked', icon: '📦' },
                  { key: 'newStockRecorded', label: 'New stock recorded', icon: '🧾' },
                  { key: 'drawerLocked', label: 'Drawer locked', icon: '🔒' },
                ].map((item) => (
                  <label
                    key={item.key}
                    className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      checklist[item.key as keyof DailyChecklist]
                        ? 'bg-green-50 border-green-400'
                        : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checklist[item.key as keyof DailyChecklist]}
                      onChange={(e) => setChecklist({ ...checklist, [item.key]: e.target.checked })}
                      className="w-5 h-5 rounded text-green-500"
                    />
                    <span className="text-lg">{item.icon}</span>
                    <span className="font-medium">{item.label}</span>
                    {checklist[item.key as keyof DailyChecklist] && <span className="ml-auto text-green-600 text-xl">✔</span>}
                  </label>
                ))}
              </div>
            </div>
          </section>

          {/* Action Buttons */}
          <div className="flex justify-center gap-4 flex-wrap">
            <button
              onClick={saveDayData}
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-lg transition-all transform hover:scale-105"
            >
              💾 Save All Data for Today
            </button>
            <button
              onClick={() => {
                const dayData: DayData = {
                  header,
                  cashSystem: {
                    openingCash,
                    sales,
                    totalCashSales,
                    totalUpiCardSales,
                    totalSales,
                    closingCash,
                  },
                  inventory,
                  purchases,
                  checklist,
                };
                downloadInvoice(dayData);
              }}
              className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-lg transition-all transform hover:scale-105"
            >
              📥 Download Daily Invoice
            </button>
          </div>
        </main>
      ) : (
        /* Weekly Audit Section */
        <main className="max-w-4xl mx-auto px-4 py-6">
          <section className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-3">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span>🔁</span> WEEKLY MINI-AUDIT (ON SUNDAY)
              </h2>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Week From</label>
                  <input
                    type="date"
                    value={weeklyAudit.weekFrom}
                    onChange={(e) => setWeeklyAudit({ ...weeklyAudit, weekFrom: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Week To</label>
                  <input
                    type="date"
                    value={weeklyAudit.weekTo}
                    onChange={(e) => setWeeklyAudit({ ...weeklyAudit, weekTo: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <label className="block text-sm text-gray-600">Total Weekly Sales</label>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-xl font-bold text-green-600">₹</span>
                    <input
                      type="number"
                      value={weeklyAudit.totalWeeklySales || ''}
                      onChange={(e) => setWeeklyAudit({ ...weeklyAudit, totalWeeklySales: Number(e.target.value) })}
                      className="w-full text-2xl font-bold text-gray-800 bg-transparent focus:outline-none"
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <label className="block text-sm text-gray-600">Total Expenses</label>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-xl font-bold text-red-600">₹</span>
                    <input
                      type="number"
                      value={weeklyAudit.totalExpenses || ''}
                      onChange={(e) => setWeeklyAudit({ ...weeklyAudit, totalExpenses: Number(e.target.value) })}
                      className="w-full text-2xl font-bold text-gray-800 bg-transparent focus:outline-none"
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <label className="block text-sm text-gray-600">Profit (Rough)</label>
                  <p className="text-2xl font-bold text-blue-600 mt-1">
                    ₹{(weeklyAudit.totalWeeklySales - weeklyAudit.totalExpenses).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-semibold text-yellow-800 mb-3">📉 Low Stock Items</h3>
                <div className="space-y-2">
                  {weeklyAudit.lowStockItems.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <span className="text-gray-500">{index + 1}.</span>
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const newItems = [...weeklyAudit.lowStockItems];
                          newItems[index] = e.target.value;
                          setWeeklyAudit({ ...weeklyAudit, lowStockItems: newItems });
                        }}
                        placeholder="Enter item name"
                        className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
                      />
                      {index > 1 && (
                        <button
                          onClick={() => {
                            const newItems = weeklyAudit.lowStockItems.filter((_, i) => i !== index);
                            setWeeklyAudit({ ...weeklyAudit, lowStockItems: newItems });
                          }}
                          className="text-red-500"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    onClick={() => setWeeklyAudit({ ...weeklyAudit, lowStockItems: [...weeklyAudit.lowStockItems, ''] })}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    + Add another item
                  </button>
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  onClick={() => {
                    localStorage.setItem(`weeklyAudit_${weeklyAudit.weekFrom}`, JSON.stringify(weeklyAudit));
                    alert('Weekly audit saved!');
                  }}
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold px-8 py-3 rounded-xl shadow-lg"
                >
                  💾 Save Weekly Audit
                </button>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <main className="max-w-6xl mx-auto px-4 py-6">
          <section className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-gray-600 to-gray-800 text-white px-4 py-3">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <span>📂</span> SAVED RECORDS - VIEW HISTORY
              </h2>
            </div>
            <div className="p-4">
              {savedDates.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p className="text-4xl mb-4">📭</p>
                  <p className="text-lg">No saved records found</p>
                  <p className="text-sm mt-2">Start by saving your daily data!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600 mb-4">
                    Found {savedDates.length} saved record(s). Click on a date to view details.
                  </p>
                  
                  {/* Grid of saved dates */}
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {savedDates.map(date => (
                      <button
                        key={date}
                        onClick={() => loadHistoryData(date)}
                        className={`p-4 rounded-lg border-2 text-center transition-all ${
                          selectedHistoryDate === date
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 hover:border-gray-400 bg-gray-50'
                        }`}
                      >
                        <div className="text-lg font-bold">{new Date(date).toLocaleDateString('en-IN', { day: '2-digit' })}</div>
                        <div className="text-xs text-gray-500">{new Date(date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</div>
                        <div className="text-xs text-gray-400 mt-1">{getDayName(date)}</div>
                      </button>
                    ))}
                  </div>

                  {/* Selected Date Details */}
                  {historyData && (
                    <div className="mt-6 border-t pt-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-bold text-gray-800">
                          📋 Details for {new Date(selectedHistoryDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
                        </h3>
                        <div className="flex gap-2">
                          <button
                            onClick={() => downloadInvoice(historyData)}
                            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2"
                          >
                            📥 Download Invoice
                          </button>
                          <button
                            onClick={() => {
                              loadData(selectedHistoryDate);
                              setActiveTab('daily');
                            }}
                            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2"
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => deleteSavedRecord(selectedHistoryDate)}
                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>

                      {/* Quick Summary */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-gradient-to-r from-amber-100 to-yellow-100 p-4 rounded-lg">
                          <p className="text-sm text-gray-600">Shop Name</p>
                          <p className="font-bold text-lg">{historyData.header.shopName || 'Not Set'}</p>
                        </div>
                        <div className="bg-gradient-to-r from-green-100 to-emerald-100 p-4 rounded-lg">
                          <p className="text-sm text-gray-600">Total Sales</p>
                          <p className="font-bold text-lg text-green-700">₹{historyData.cashSystem.totalSales.toLocaleString()}</p>
                        </div>
                        <div className="bg-gradient-to-r from-purple-100 to-violet-100 p-4 rounded-lg">
                          <p className="text-sm text-gray-600">Total Transactions</p>
                          <p className="font-bold text-lg text-purple-700">{historyData.cashSystem.sales.length}</p>
                        </div>
                        <div className="bg-gradient-to-r from-blue-100 to-cyan-100 p-4 rounded-lg">
                          <p className="text-sm text-gray-600">Cash Status</p>
                          <p className={`font-bold text-lg ${historyData.cashSystem.closingCash === (historyData.cashSystem.openingCash + historyData.cashSystem.sales.filter(s => s.paymentMode === 'Cash').reduce((sum, s) => sum + s.amount, 0)) ? 'text-green-700' : 'text-red-700'}`}>
                            {historyData.cashSystem.closingCash === (historyData.cashSystem.openingCash + historyData.cashSystem.sales.filter(s => s.paymentMode === 'Cash').reduce((sum, s) => sum + s.amount, 0)) ? '✔ Matched' : '✖ Not Matched'}
                          </p>
                        </div>
                      </div>

                      {/* Sales Table */}
                      <div className="mb-6">
                        <h4 className="font-semibold text-gray-700 mb-2">💰 Sales Records</h4>
                        {historyData.cashSystem.sales.length === 0 ? (
                          <p className="text-gray-500 text-sm">No sales recorded</p>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead className="bg-gray-100">
                                <tr>
                                  <th className="px-3 py-2 text-left">Time</th>
                                  <th className="px-3 py-2 text-left">Item</th>
                                  <th className="px-3 py-2 text-center">Qty</th>
                                  <th className="px-3 py-2 text-right">Rate</th>
                                  <th className="px-3 py-2 text-center">Mode</th>
                                  <th className="px-3 py-2 text-right">Amount</th>
                                </tr>
                              </thead>
                              <tbody>
                                {historyData.cashSystem.sales.map((sale, idx) => (
                                  <tr key={idx} className="border-b">
                                    <td className="px-3 py-2">{sale.time}</td>
                                    <td className="px-3 py-2">{sale.itemName}</td>
                                    <td className="px-3 py-2 text-center">{sale.quantity}</td>
                                    <td className="px-3 py-2 text-right">₹{sale.rate}</td>
                                    <td className="px-3 py-2 text-center">
                                      <span className={`px-2 py-0.5 rounded text-xs ${
                                        sale.paymentMode === 'Cash' ? 'bg-green-100 text-green-700' :
                                        sale.paymentMode === 'UPI' ? 'bg-purple-100 text-purple-700' :
                                        'bg-blue-100 text-blue-700'
                                      }`}>
                                        {sale.paymentMode}
                                      </span>
                                    </td>
                                    <td className="px-3 py-2 text-right font-semibold">₹{sale.amount.toLocaleString()}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Inventory Summary */}
                      <div className="mb-6">
                        <h4 className="font-semibold text-gray-700 mb-2">📦 Inventory Summary</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {historyData.inventory.map((item, idx) => (
                            <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                              <p className="font-medium">{item.itemName}</p>
                              <p className="text-sm text-gray-600">
                                Sold: <span className="font-semibold">{item.soldToday}</span> | 
                                Remaining: <span className="font-semibold text-purple-700">{item.closingStock}</span>
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Checklist Status */}
                      <div>
                        <h4 className="font-semibold text-gray-700 mb-2">⚠️ Checklist Status</h4>
                        <div className="flex flex-wrap gap-2">
                          {[
                            { key: 'allSalesEntered', label: 'All sales entered' },
                            { key: 'cashMatched', label: 'Cash matched' },
                            { key: 'inventoryChecked', label: 'Inventory checked' },
                            { key: 'newStockRecorded', label: 'New stock recorded' },
                            { key: 'drawerLocked', label: 'Drawer locked' },
                          ].map((item) => (
                            <span
                              key={item.key}
                              className={`px-3 py-1 rounded-full text-sm ${
                                historyData.checklist[item.key as keyof DailyChecklist]
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {historyData.checklist[item.key as keyof DailyChecklist] ? '✔' : '☐'} {item.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </main>
      )}

      {/* Footer */}
      <footer className="bg-gray-800 text-white text-center py-4 mt-8">
        <p className="text-sm">Shop Ledger Pro - Your Daily Business Companion</p>
        <p className="text-xs text-gray-400 mt-1">Remember: No entry = no sale (even ₹10)</p>
      </footer>
    </div>
  );
}
