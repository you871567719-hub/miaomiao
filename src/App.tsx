/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Home, User, Settings } from 'lucide-react';
import CustomerHome from './components/CustomerHome';
import CustomerProfile from './components/CustomerProfile';
import AdminDashboard from './components/AdminDashboard';
import UserAdmin from './components/UserAdmin';
import Store from './components/Store';
import Cart from './components/Cart';

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  bags: number;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: number;
  items: CartItem[];
  totalPrice: number;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
  timestamp: number;
}

export interface CatProfile {
  id: number;
  name: string;
  breed: string;
  birthday: string;
  weight: string;
  preference: string;
  consumption: string;
  image: string;
  ownerName: string;
}

export interface AdminInventoryItem {
  id: number;
  name: string;
  stock: number;
  target: number;
}

export interface ShipmentRequest {
  id: number;
  ownerName: string;
  productName: string;
  bags: number;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
}

const initialProducts: Product[] = [
  { id: 1, name: '经典混合猫砂 12袋装 (包年)', price: 299, category: 'annual', image: 'https://picsum.photos/seed/catlitter1/200/200', bags: 12 },
  { id: 2, name: '高端除臭猫砂 24袋装 (包年)', price: 499, category: 'annual', image: 'https://picsum.photos/seed/catlitter3/200/200', bags: 24 },
  { id: 3, name: '原味豆腐砂 单包急救', price: 29, category: 'flexible', image: 'https://picsum.photos/seed/catlitter2/200/200', bags: 1 },
  { id: 4, name: '主食猫罐头 混合口味6罐', price: 59, category: 'flexible', image: 'https://picsum.photos/seed/catfood1/200/200', bags: 0 },
];

const initialOrders: Order[] = [
  {
    id: 1001,
    items: [{ product: initialProducts[2], quantity: 2 }],
    totalPrice: 58,
    status: 'approved',
    date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toLocaleDateString(),
    timestamp: Date.now() - 45 * 24 * 60 * 60 * 1000
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [storeCategory, setStoreCategory] = useState('annual');
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Shared product state
  const [products, setProducts] = useState<Product[]>(initialProducts);

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Orders state
  const [orders, setOrders] = useState<Order[]>(initialOrders);

  // Cats state
  const [cats, setCats] = useState<CatProfile[]>([
    {
      id: 1,
      name: '奥利奥',
      breed: '英国短毛猫',
      birthday: '2023-04-15',
      weight: '5.2',
      preference: '混合砂',
      consumption: '1.5',
      image: 'https://picsum.photos/seed/cat1/200/200',
      ownerName: '微信用户_8823'
    }
  ]);

  // Admin Inventory state
  const [adminInventory, setAdminInventory] = useState<AdminInventoryItem[]>([
    { id: 1, name: '混合猫砂', stock: 22, target: 50 },
    { id: 2, name: '除臭猫砂', stock: 16, target: 30 },
    { id: 3, name: '豆腐砂', stock: 28, target: 30 },
    { id: 4, name: '主食猫罐头', stock: 50, target: 100 },
    { id: 5, name: '小众新品猫砂', stock: 5, target: 5 },
    { id: 6, name: '宠物冻干零食', stock: 10, target: 20 },
  ]);

  // Shipment Requests state
  const [shipmentRequests, setShipmentRequests] = useState<ShipmentRequest[]>([]);

  // Calculate total user-set consumption
  const totalMonthlyConsumption = cats.reduce((sum, cat) => sum + Number(cat.consumption || 0), 0) || 1.5;

  // Calculate inferred consumption
  let inferredConsumption: number | null = null;
  const approvedOrders = orders.filter(o => o.status === 'approved');
  if (approvedOrders.length > 0) {
    const firstOrderTime = Math.min(...approvedOrders.map(o => o.timestamp));
    const daysSinceFirst = (Date.now() - firstOrderTime) / (1000 * 60 * 60 * 24);
    const totalBags = approvedOrders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity * i.product.bags, 0), 0);
    
    if (daysSinceFirst > 0) {
      inferredConsumption = Number(((totalBags / Math.max(daysSinceFirst, 1)) * 30).toFixed(1));
    } else if (totalBags > 0) {
      inferredConsumption = totalBags;
    }
  }

  const handleAddToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (productId: number, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.product.id === productId) {
          return { ...item, quantity: item.quantity + delta };
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = (items: CartItem[], total: number) => {
    const newOrder: Order = {
      id: Date.now(),
      items,
      totalPrice: total,
      status: 'pending',
      date: new Date().toLocaleDateString(),
      timestamp: Date.now()
    };
    setOrders([newOrder, ...orders]);
    setCart([]);
    setActiveTab('home');
  };

  const handleApproveOrder = (id: number) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status: 'approved' } : o));
    
    // Deduct from admin inventory
    const order = orders.find(o => o.id === id);
    if (order && order.status !== 'approved') {
      setAdminInventory(prev => {
        let newInventory = [...prev];
        order.items.forEach(item => {
          // Find matching inventory item by name
          const invIndex = newInventory.findIndex(inv => item.product.name.includes(inv.name));
          if (invIndex !== -1) {
            const deduction = item.product.bags > 0 ? item.quantity * item.product.bags : item.quantity;
            newInventory[invIndex] = {
              ...newInventory[invIndex],
              stock: Math.max(0, newInventory[invIndex].stock - deduction)
            };
          }
        });
        return newInventory;
      });
    }
  };

  const handleRejectOrder = (id: number) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status: 'rejected' } : o));
  };

  // Calculate stock per product
  interface InventoryItem {
    productId: number;
    productName: string;
    approvedBags: number;
    pendingBags: number;
    shippedBags: number;
    firstOrderTimestamp: number;
  }

  const inventoryMap = new Map<number, InventoryItem>();
  
  // Default stock for initial display
  inventoryMap.set(0, {
    productId: 0,
    productName: '默认混合猫砂',
    approvedBags: 2,
    pendingBags: 0,
    shippedBags: 0,
    firstOrderTimestamp: 0
  });

  orders.forEach(order => {
    order.items.forEach(item => {
      if (item.product.bags === 0) return; // Skip non-litter items
      
      const addedBags = item.quantity * item.product.bags;
      const existing = inventoryMap.get(item.product.id);
      
      if (existing) {
        if (order.status === 'approved') existing.approvedBags += addedBags;
        if (order.status === 'pending') existing.pendingBags += addedBags;
        existing.firstOrderTimestamp = Math.min(existing.firstOrderTimestamp, order.timestamp);
      } else {
        inventoryMap.set(item.product.id, {
          productId: item.product.id,
          productName: item.product.name,
          approvedBags: order.status === 'approved' ? addedBags : 0,
          pendingBags: order.status === 'pending' ? addedBags : 0,
          shippedBags: 0,
          firstOrderTimestamp: order.timestamp
        });
      }
    });
  });

  // Deduct shipped bags from approved bags
  shipmentRequests.forEach(req => {
    if (req.status === 'approved') {
      const invItem = Array.from(inventoryMap.values()).find(inv => inv.productName === req.productName);
      if (invItem) {
        invItem.shippedBags += req.bags;
      }
    }
  });

  const inventory = Array.from(inventoryMap.values())
    .filter(item => item.approvedBags > 0 || item.pendingBags > 0)
    .sort((a, b) => a.firstOrderTimestamp - b.firstOrderTimestamp);

  const handleNavigateToStore = (category: string) => {
    setStoreCategory(category);
    setActiveTab('store');
  };

  const handleAddProduct = (productData: { name: string; price: number; category: string; image: string; bags: number }) => {
    const newProduct = {
      id: Date.now(),
      ...productData
    };
    setProducts([newProduct, ...products]);
  };

  const handleRemoveProduct = (id: number) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const handleRequestShipment = (productName: string, bags: number) => {
    const newRequest: ShipmentRequest = {
      id: Date.now(),
      ownerName: '微信用户_8823', // Current user
      productName,
      bags,
      status: 'pending',
      date: new Date().toLocaleDateString()
    };
    setShipmentRequests([newRequest, ...shipmentRequests]);
  };

  const handleApproveShipment = (id: number) => {
    setShipmentRequests(prev => prev.map(req => req.id === id ? { ...req, status: 'approved' } : req));
  };

  const handleRejectShipment = (id: number) => {
    setShipmentRequests(prev => prev.map(req => req.id === id ? { ...req, status: 'rejected' } : req));
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center">
      <div className="w-full max-w-md h-[100dvh] sm:h-[850px] bg-gray-50 sm:rounded-[2.5rem] sm:shadow-2xl sm:border-8 border-gray-900 overflow-hidden flex flex-col relative">
        {/* Status Bar Mock */}
        <div className="h-7 w-full bg-transparent absolute top-0 z-50 flex justify-between items-center px-6 text-xs font-medium text-gray-800">
          <span>12:00</span>
          <div className="flex space-x-2">
            <div className="w-4 h-4 rounded-full border border-gray-800"></div>
            <div className="w-4 h-4 rounded-full border border-gray-800"></div>
          </div>
        </div>

        {/* Header */}
        <header className="pt-12 pb-4 px-6 bg-white flex justify-between items-center sticky top-0 z-40">
          <h1 className="text-xl font-bold text-gray-900">喵补给</h1>
          <div className="flex space-x-3">
             <div className="w-16 h-8 rounded-full border border-gray-200 flex items-center justify-around px-2">
                <div className="w-3 h-3 rounded-full bg-gray-300"></div>
                <div className="w-3 h-3 rounded-full bg-gray-300"></div>
             </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto pb-24 scrollbar-hide relative">
          {activeTab === 'home' && <CustomerHome onNavigateToStore={handleNavigateToStore} inventory={inventory} totalMonthlyConsumption={totalMonthlyConsumption} />}
          {activeTab === 'store' && (
            <Store 
              category={storeCategory} 
              products={products} 
              onBack={() => setActiveTab('home')} 
              onAddToCart={handleAddToCart}
              onGoToCart={() => setActiveTab('cart')}
              cartItemCount={cartItemCount}
            />
          )}
          {activeTab === 'cart' && (
            <Cart 
              cartItems={cart} 
              onUpdateQuantity={handleUpdateQuantity} 
              onBack={() => setActiveTab('store')} 
              onCheckout={handleCheckout}
            />
          )}
          {activeTab === 'profile' && (
            <CustomerProfile 
              orders={orders} 
              cats={cats} 
              setCats={setCats} 
              inferredConsumption={inferredConsumption}
              inventory={inventory}
              onRequestShipment={handleRequestShipment}
              shipmentRequests={shipmentRequests.filter(req => req.ownerName === '微信用户_8823')}
            />
          )}
          {activeTab === 'admin' && (
            isAdmin ? (
              <AdminDashboard 
                products={products} 
                onAddProduct={handleAddProduct} 
                onRemoveProduct={handleRemoveProduct} 
                orders={orders}
                onApproveOrder={handleApproveOrder}
                onRejectOrder={handleRejectOrder}
                allCats={cats}
                adminInventory={adminInventory}
                onUpdateInventory={(id, stock) => {
                  setAdminInventory(prev => prev.map(inv => inv.id === id ? { ...inv, stock } : inv));
                }}
                onUpdateInventoryTarget={(id, target) => {
                  setAdminInventory(prev => prev.map(inv => inv.id === id ? { ...inv, target } : inv));
                }}
                onAddInventoryItem={(item) => {
                  setAdminInventory(prev => [...prev, { ...item, id: Date.now() }]);
                }}
                onRemoveInventoryItem={(id) => {
                  setAdminInventory(prev => prev.filter(inv => inv.id !== id));
                }}
                shipmentRequests={shipmentRequests}
                onApproveShipment={handleApproveShipment}
                onRejectShipment={handleRejectShipment}
                userInventory={inventory}
              />
            ) : (
              <UserAdmin 
                isAdmin={isAdmin}
                onLogin={(pwd) => {
                  if (pwd === 'admin') setIsAdmin(true);
                  else alert('密码错误');
                }}
                onLogout={() => setIsAdmin(false)}
              />
            )
          )}
        </main>

        {/* Bottom Navigation */}
        <nav className="absolute bottom-0 w-full bg-white border-t border-gray-200 px-6 py-4 flex justify-between items-center pb-8 sm:pb-4 z-30">
          <button 
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center space-y-1 ${activeTab === 'home' || activeTab === 'store' || activeTab === 'cart' ? 'text-orange-500' : 'text-gray-400'}`}
          >
            <Home size={24} />
            <span className="text-[10px]">首页</span>
          </button>
          <button 
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center space-y-1 ${activeTab === 'profile' ? 'text-orange-500' : 'text-gray-400'}`}
          >
            <User size={24} />
            <span className="text-[10px]">我的</span>
          </button>
          <button 
            onClick={() => setActiveTab('admin')}
            className={`flex flex-col items-center space-y-1 ${activeTab === 'admin' ? 'text-orange-500' : 'text-gray-400'}`}
          >
            <Settings size={24} />
            <span className="text-[10px]">{isAdmin ? '管理端' : '设置'}</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
