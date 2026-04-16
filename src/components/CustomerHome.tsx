import { Calendar, CreditCard } from 'lucide-react';

export interface InventoryItem {
  productId: number;
  productName: string;
  approvedBags: number;
  pendingBags: number;
  shippedBags: number;
  firstOrderTimestamp: number;
}

interface CustomerHomeProps {
  onNavigateToStore: (category: string) => void;
  inventory: InventoryItem[];
  totalMonthlyConsumption: number;
}

export default function CustomerHome({ onNavigateToStore, inventory, totalMonthlyConsumption }: CustomerHomeProps) {
  return (
    <div className="p-4 space-y-6">
      {/* Smart Balance Dashboard */}
      <section>
        <h2 className="text-lg font-bold text-gray-800 mb-3">智能余额</h2>
        <div className="space-y-3">
          {inventory.map(item => {
            const actualAvailable = item.approvedBags - item.shippedBags;
            const daysLeft = Math.round(actualAvailable * (30 / totalMonthlyConsumption));
            const isWarning = daysLeft <= 3 && actualAvailable > 0;
            
            return (
              <div key={item.productId} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-gray-800 text-sm">{item.productName}</h3>
                  {item.pendingBags > 0 && (
                    <span className="text-[10px] text-orange-500 bg-orange-50 px-2 py-1 rounded-full font-medium">
                      +{item.pendingBags}袋 (审核中)
                    </span>
                  )}
                </div>
                
                <div className="flex justify-between items-end mb-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">预计可用</p>
                    <div className="flex items-baseline space-x-1">
                      <span className={`text-4xl font-black ${isWarning ? 'text-red-500' : 'text-orange-500'}`}>
                        {daysLeft}
                      </span>
                      <span className="text-gray-600 font-medium">天</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500 mb-1">剩余库存</p>
                    <p className="text-lg font-bold text-gray-800">
                      {actualAvailable} 袋
                    </p>
                  </div>
                </div>
                
                {/* Progress Bar */}
                <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden mb-2">
                  <div 
                    className={`h-full rounded-full ${isWarning ? 'bg-red-500' : 'bg-orange-500'}`}
                    style={{ width: `${Math.min(100, (actualAvailable / 12) * 100)}%` }}
                  ></div>
                </div>
                {isWarning && actualAvailable > 0 && (
                  <p className="text-xs text-red-500 flex items-center mt-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 mr-1 animate-pulse"></span>
                    库存告急，建议立即补货
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Flexible Subscription */}
      <section>
        <h2 className="text-lg font-bold text-gray-800 mb-3">补给订购</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-4 border border-orange-200 relative overflow-hidden">
            <div className="absolute -right-2 -top-2 text-orange-200 opacity-50">
              <Calendar size={64} />
            </div>
            <h3 className="font-bold text-orange-800 mb-4 relative z-10">年度礼包</h3>
            <button 
              onClick={() => onNavigateToStore('annual')}
              className="bg-orange-500 text-white text-xs font-bold py-1.5 px-3 rounded-full relative z-10"
            >
              立即订购
            </button>
          </div>
          
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4 border border-blue-200 relative overflow-hidden">
            <div className="absolute -right-2 -top-2 text-blue-200 opacity-50">
              <CreditCard size={64} />
            </div>
            <h3 className="font-bold text-blue-800 mb-4 relative z-10">灵活选购</h3>
            <button 
              onClick={() => onNavigateToStore('flexible')}
              className="bg-blue-500 text-white text-xs font-bold py-1.5 px-3 rounded-full relative z-10"
            >
              立即订购
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
