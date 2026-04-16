import React, { useState } from 'react';
import { AlertTriangle, MessageCircle, TrendingUp, PackageSearch, Package, Plus, X, Upload, ClipboardList, Check, XCircle, Users, ChevronDown, ChevronUp, Send, Trash2 } from 'lucide-react';
import { Order, CatProfile, AdminInventoryItem, ShipmentRequest } from '../App';

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  bags: number;
}

interface AdminDashboardProps {
  products: Product[];
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onRemoveProduct: (id: number) => void;
  orders: Order[];
  onApproveOrder: (id: number) => void;
  onRejectOrder: (id: number) => void;
  allCats: CatProfile[];
  adminInventory: AdminInventoryItem[];
  onUpdateInventory: (id: number, stock: number) => void;
  onUpdateInventoryTarget: (id: number, target: number) => void;
  onAddInventoryItem: (item: Omit<AdminInventoryItem, 'id'>) => void;
  onRemoveInventoryItem: (id: number) => void;
  shipmentRequests: ShipmentRequest[];
  onApproveShipment: (id: number) => void;
  onRejectShipment: (id: number) => void;
  userInventory: { productName: string; approvedBags: number; pendingBags: number; shippedBags: number }[];
}

export default function AdminDashboard({ products, onAddProduct, onRemoveProduct, orders, onApproveOrder, onRejectOrder, allCats, adminInventory, onUpdateInventory, onUpdateInventoryTarget, onAddInventoryItem, onRemoveInventoryItem, shipmentRequests, onApproveShipment, onRejectShipment, userInventory }: AdminDashboardProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', category: 'annual', image: '', bags: '1' });
  const [showAllCats, setShowAllCats] = useState(false);
  const [copiedUser, setCopiedUser] = useState<string | null>(null);
  const [showAddInventory, setShowAddInventory] = useState(false);
  const [newInventory, setNewInventory] = useState({ name: '', stock: '', target: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddProduct({
      name: newProduct.name,
      price: Number(newProduct.price),
      category: newProduct.category,
      image: newProduct.image || `https://picsum.photos/seed/${Date.now()}/200/200`,
      bags: Number(newProduct.bags)
    });
    setShowAddForm(false);
    setNewProduct({ name: '', price: '', category: 'annual', image: '', bags: '1' });
  };

  const handleCopyInvitation = (user: { name: string; days: number; bags: number }) => {
    const text = `哈喽 ${user.name}，系统预测您的猫砂预计还剩 ${user.days} 天（约 ${user.bags} 袋）的用量啦。为了不影响猫主子的正常使用，建议您尽快安排补货哦！[补货链接]`;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedUser(user.name);
      setTimeout(() => setCopiedUser(null), 2000);
    });
  };

  const handleAddInventorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddInventoryItem({
      name: newInventory.name,
      stock: Number(newInventory.stock),
      target: Number(newInventory.target)
    });
    setShowAddInventory(false);
    setNewInventory({ name: '', stock: '', target: '' });
  };

  const approvedOrders = orders.filter(o => o.status === 'approved');
  const totalSales = approvedOrders.reduce((sum, o) => sum + o.totalPrice, 0);
  const totalOrdersCount = approvedOrders.length;

  const totalRemainingBags = userInventory.reduce((sum, item) => sum + (item.approvedBags - item.shippedBags), 0);

  const ownerStats = new Map<string, { totalConsumption: number, remainingBags: number, remainingDays: number }>();
  
  allCats.forEach(cat => {
    const owner = cat.ownerName || '未知用户';
    if (!ownerStats.has(owner)) {
      ownerStats.set(owner, { totalConsumption: 0, remainingBags: 0, remainingDays: 0 });
    }
    ownerStats.get(owner)!.totalConsumption += Number(cat.consumption || 0);
  });

  ownerStats.forEach((stats, owner) => {
    // In MVP, all inventory belongs to '微信用户_8823'. For others, it's 0.
    const remaining = owner === '微信用户_8823' ? totalRemainingBags : 0;
    stats.remainingBags = remaining;
    stats.remainingDays = stats.totalConsumption > 0 ? Math.round((remaining / stats.totalConsumption) * 30) : 0;
  });

  const warningUsers = Array.from(ownerStats.entries())
    .map(([name, stats]) => ({
      name,
      days: stats.remainingDays,
      bags: stats.remainingBags
    }))
    .filter(user => user.bags <= 1);

  return (
    <div className="p-4 space-y-6 bg-gray-50 min-h-full">
      <div className="mb-2">
        <h2 className="text-xl font-black text-gray-900">管家控制台</h2>
        <p className="text-xs text-gray-500">内部公测阶段 (MVP)</p>
      </div>

      {/* Predictive Fulfillment System */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-gray-800 flex items-center">
            <AlertTriangle size={16} className="text-red-500 mr-1" />
            预测性履约预警
          </h3>
          <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">库存 ≤ 1袋</span>
        </div>
        
        <div className="space-y-3">
          {warningUsers.length > 0 ? warningUsers.map((user, idx) => (
            <div key={idx} className="bg-white rounded-xl p-4 shadow-sm border border-red-100 flex justify-between items-center">
              <div>
                <div className="flex items-center space-x-2 mb-1">
                  <span className="font-bold text-gray-800 text-sm">{user.name}</span>
                </div>
                <p className="text-xs text-gray-500">
                  预计剩余 <span className="font-bold text-red-500">{user.days}天</span> ({user.bags}袋)
                </p>
              </div>
              <button 
                onClick={() => handleCopyInvitation(user)}
                className="bg-orange-50 text-orange-600 border border-orange-200 text-xs font-bold py-1.5 px-3 rounded-full flex items-center hover:bg-orange-100 transition-colors"
              >
                {copiedUser === user.name ? (
                  <><Check size={12} className="mr-1" /> 已复制</>
                ) : (
                  <><MessageCircle size={12} className="mr-1" /> 补货邀请</>
                )}
              </button>
            </div>
          )) : (
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center text-gray-500 text-sm">
              当前没有需要预警的用户
            </div>
          )}
        </div>
      </section>

      {/* All Users' Cat Profiles */}
      <section>
        <div 
          className="flex items-center justify-between mb-3 cursor-pointer"
          onClick={() => setShowAllCats(!showAllCats)}
        >
          <h3 className="text-sm font-bold text-gray-800 flex items-center">
            <Users size={16} className="text-purple-500 mr-1" />
            全站猫咪档案库
          </h3>
          <div className="flex items-center text-gray-400">
            <span className="text-xs mr-1">共 {allCats.length} 只</span>
            {showAllCats ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </div>
        
        {showAllCats && (
          <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
            {allCats.map(cat => {
              const calculateAge = (birthday: string) => {
                if (!birthday) return '未知';
                const birthDate = new Date(birthday);
                const today = new Date();
                let years = today.getFullYear() - birthDate.getFullYear();
                let months = today.getMonth() - birthDate.getMonth();
                if (months < 0 || (months === 0 && today.getDate() < birthDate.getDate())) {
                  years--;
                  months += 12;
                }
                if (years === 0) return `${months}个月`;
                return months > 0 ? `${years}岁${months}个月` : `${years}岁`;
              };

              return (
                <div key={cat.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center space-x-4">
                  <img src={cat.image} alt={cat.name} className="w-12 h-12 rounded-full object-cover border border-gray-100" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-800 text-sm">{cat.name} <span className="text-xs font-normal text-gray-400 ml-1">主人: {cat.ownerName}</span></h4>
                    <p className="text-xs text-gray-500 truncate">{cat.breed} · {calculateAge(cat.birthday)} · {cat.weight}kg</p>
                  </div>
                  <div className="flex space-x-4 shrink-0">
                    <div className="text-right">
                      <p className="text-xs text-gray-400">月消耗</p>
                      <p className="text-sm font-bold text-gray-700">{cat.consumption}袋</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">剩余库存</p>
                      <p className={`text-sm font-bold ${ownerStats.get(cat.ownerName || '未知用户')?.remainingBags! <= 1 ? 'text-red-500' : 'text-gray-700'}`}>
                        {ownerStats.get(cat.ownerName || '未知用户')?.remainingBags}袋
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Dynamic Inventory Management */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-gray-800 flex items-center">
            <PackageSearch size={16} className="text-blue-500 mr-1" />
            动态库存管理
          </h3>
          <button 
            onClick={() => setShowAddInventory(true)} 
            className="text-[10px] text-blue-500 flex items-center bg-blue-50 px-2 py-1 rounded-full hover:bg-blue-100 transition-colors"
          >
            <Plus size={12} className="mr-1" /> 添加种类
          </button>
        </div>

        {showAddInventory && (
          <form onSubmit={handleAddInventorySubmit} className="bg-white rounded-xl p-4 shadow-sm border border-blue-100 mb-3 space-y-3">
            <div className="flex justify-between items-center mb-2">
              <h4 className="text-sm font-bold text-gray-800">新增库存种类</h4>
              <button type="button" onClick={() => setShowAddInventory(false)} className="text-gray-400 hover:text-gray-600">
                <X size={16} />
              </button>
            </div>
            <input 
              type="text" 
              placeholder="库存名称 (如: 混合猫砂)" 
              required
              value={newInventory.name}
              onChange={(e) => setNewInventory({ ...newInventory, name: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
            <div className="flex space-x-3">
              <input 
                type="number" 
                placeholder="当前库存" 
                required
                min="0"
                value={newInventory.stock}
                onChange={(e) => setNewInventory({ ...newInventory, stock: e.target.value })}
                className="w-1/2 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
              <input 
                type="number" 
                placeholder="目标总量" 
                required
                min="1"
                value={newInventory.target}
                onChange={(e) => setNewInventory({ ...newInventory, target: e.target.value })}
                className="w-1/2 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
            </div>
            <button type="submit" className="w-full bg-blue-500 text-white font-bold py-2 rounded-lg hover:bg-blue-600 text-sm">
              确认添加
            </button>
          </form>
        )}
        
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="space-y-4">
            {adminInventory.map((item) => {
              const warning = item.stock < item.target * 0.2; // Below 20%
              return (
                <div key={item.id} className="group">
                  <div className="flex justify-between items-center text-xs mb-1">
                    <div className="flex items-center">
                      <span className="text-gray-700 font-medium">{item.name}</span>
                      <button 
                        onClick={() => {
                          // Use a custom modal or simple state for deletion if confirm() is blocked, 
                          // but for now we'll just trigger the deletion directly or use a safer approach.
                          // Since confirm() might be blocked in the iframe, let's just delete it directly 
                          // or you can add a custom modal like we did for cats.
                          // For simplicity and immediate fix, we'll just delete it.
                          onRemoveInventoryItem(item.id);
                        }} 
                        className="ml-2 text-gray-400 hover:text-red-500 transition-colors p-1"
                        title="删除该库存"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="flex items-center space-x-1">
                      <input 
                        type="number" 
                        value={item.stock}
                        onChange={(e) => onUpdateInventory(item.id, Number(e.target.value))}
                        className={`w-14 text-right border rounded px-1 py-0.5 outline-none focus:border-blue-500 ${warning ? 'text-red-500 font-bold border-red-200' : 'text-gray-700 border-gray-200'}`}
                      />
                      <span className="text-gray-400">/</span>
                      <input 
                        type="number" 
                        value={item.target}
                        onChange={(e) => onUpdateInventoryTarget(item.id, Number(e.target.value))}
                        className="w-14 text-left border rounded px-1 py-0.5 outline-none focus:border-blue-500 text-gray-500 border-transparent hover:border-gray-200"
                      />
                    </div>
                  </div>
                  <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden flex">
                    <div 
                      className={`h-full transition-all ${warning ? 'bg-red-500' : 'bg-blue-500'}`} 
                      style={{ width: `${Math.min((item.stock / item.target) * 100, 100)}%` }}
                    ></div>
                  </div>
                  {warning && (
                    <p className="text-[10px] text-red-500 mt-1 flex items-center">
                      <AlertTriangle size={10} className="mr-1" /> 低于警戒水位，需联系厂家补货
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Business Metrics */}
      <section>
        <h3 className="text-sm font-bold text-gray-800 flex items-center mb-3">
          <TrendingUp size={16} className="text-green-500 mr-1" />
          商业指标 (MVP)
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-100">
            <p className="text-[10px] text-gray-500 mb-1">累计销售额</p>
            <p className="text-lg font-black text-gray-800">¥{totalSales.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-100">
            <p className="text-[10px] text-gray-500 mb-1">累计完成订单</p>
            <p className="text-lg font-black text-gray-800">{totalOrdersCount}<span className="text-xs text-gray-400 font-normal ml-1">单</span></p>
          </div>
        </div>
      </section>

      {/* Order Management */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-gray-800 flex items-center">
            <ClipboardList size={16} className="text-blue-500 mr-1" />
            客户订单审核
          </h3>
          {orders.filter(o => o.status === 'pending').length > 0 && (
            <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
              {orders.filter(o => o.status === 'pending').length} 待处理
            </span>
          )}
        </div>
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="bg-white rounded-xl p-4 text-center text-xs text-gray-400 border border-gray-100">
              暂无客户订单
            </div>
          ) : (
            orders.map(order => (
              <div key={order.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-2 border-b border-gray-50 pb-2">
                  <span className="text-xs text-gray-500">订单号: {order.id}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    order.status === 'pending' ? 'bg-orange-100 text-orange-600' :
                    order.status === 'approved' ? 'bg-green-100 text-green-600' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {order.status === 'pending' ? '待审核' : order.status === 'approved' ? '已通过' : '已驳回'}
                  </span>
                </div>
                <div className="space-y-2 mb-3">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <img src={item.product.image} className="w-8 h-8 rounded bg-gray-50 object-cover" referrerPolicy="no-referrer" />
                        <span className="text-xs font-bold text-gray-800 line-clamp-1">{item.product.name}</span>
                      </div>
                      <span className="text-xs text-gray-500">x{item.quantity}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-50">
                  <span className="text-sm font-black text-orange-500">¥{order.totalPrice.toFixed(2)}</span>
                  {order.status === 'pending' && (
                    <div className="flex space-x-2">
                      <button onClick={() => onRejectOrder(order.id)} className="w-7 h-7 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors">
                        <XCircle size={14} />
                      </button>
                      <button onClick={() => onApproveOrder(order.id)} className="w-7 h-7 rounded-full bg-green-50 text-green-500 flex items-center justify-center hover:bg-green-100 transition-colors">
                        <Check size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Shipment Requests Management */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-gray-800 flex items-center">
            <Send size={16} className="text-purple-500 mr-1" />
            发货申请审核
          </h3>
          {shipmentRequests.filter(req => req.status === 'pending').length > 0 && (
            <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
              {shipmentRequests.filter(req => req.status === 'pending').length} 待处理
            </span>
          )}
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {shipmentRequests.filter(req => req.status === 'pending').length === 0 ? (
            <div className="p-6 text-center text-gray-400 text-sm">暂无待审核发货申请</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {shipmentRequests.filter(req => req.status === 'pending').map(req => (
                <div key={req.id} className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-xs text-gray-500">申请人: {req.ownerName}</p>
                      <p className="text-sm font-bold text-gray-800 mt-0.5">{req.productName}</p>
                    </div>
                    <span className="text-[10px] bg-orange-100 text-orange-600 px-2 py-0.5 rounded font-medium">待发货</span>
                  </div>
                  <div className="mb-3">
                    <p className="text-xs text-gray-600">
                      申请发货数量: <span className="font-bold text-orange-500">{req.bags} 袋</span>
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => onRejectShipment(req.id)}
                      className="flex-1 py-1.5 border border-gray-200 text-gray-600 text-xs font-bold rounded-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
                    >
                      <XCircle size={14} className="mr-1" /> 驳回
                    </button>
                    <button 
                      onClick={() => onApproveShipment(req.id)}
                      className="flex-1 py-1.5 bg-green-500 text-white text-xs font-bold rounded-lg flex items-center justify-center hover:bg-green-600 transition-colors"
                    >
                      <Check size={14} className="mr-1" /> 确认发货
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Product Management */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-gray-800 flex items-center">
            <Package size={16} className="text-purple-500 mr-1" />
            商品上架管理
          </h3>
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="text-[10px] bg-purple-100 text-purple-600 px-2 py-1 rounded-full font-medium flex items-center hover:bg-purple-200 transition-colors"
          >
            {showAddForm ? <X size={12} className="mr-1" /> : <Plus size={12} className="mr-1" />} 
            {showAddForm ? '取消上架' : '真实上架'}
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleSubmit} className="bg-white rounded-xl p-4 shadow-sm border border-purple-200 mb-3 space-y-3 animate-in fade-in slide-in-from-top-2">
            <div>
              <label className="block text-xs text-gray-500 mb-1">商品名称</label>
              <input 
                required 
                type="text" 
                value={newProduct.name} 
                onChange={e => setNewProduct({...newProduct, name: e.target.value})} 
                className="w-full text-sm border border-gray-200 rounded-lg p-2 outline-none focus:border-purple-500" 
                placeholder="例如：原味豆腐砂 6L" 
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">价格 (元)</label>
                <input 
                  required 
                  type="number" 
                  min="0" 
                  step="0.01" 
                  value={newProduct.price} 
                  onChange={e => setNewProduct({...newProduct, price: e.target.value})} 
                  className="w-full text-sm border border-gray-200 rounded-lg p-2 outline-none focus:border-purple-500" 
                  placeholder="0.00" 
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">包含袋数</label>
                <input 
                  required 
                  type="number" 
                  min="0" 
                  value={newProduct.bags} 
                  onChange={e => setNewProduct({...newProduct, bags: e.target.value})} 
                  className="w-full text-sm border border-gray-200 rounded-lg p-2 outline-none focus:border-purple-500" 
                  placeholder="1" 
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">所属分区</label>
                <select 
                  value={newProduct.category} 
                  onChange={e => setNewProduct({...newProduct, category: e.target.value})} 
                  className="w-full text-sm border border-gray-200 rounded-lg p-2 outline-none focus:border-purple-500 bg-white"
                >
                  <option value="annual">年度礼包</option>
                  <option value="flexible">灵活选购</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">商品图片 (填入图片链接)</label>
              <div className="flex items-center space-x-2">
                <input 
                  type="text" 
                  value={newProduct.image} 
                  onChange={e => setNewProduct({...newProduct, image: e.target.value})} 
                  className="flex-1 text-sm border border-gray-200 rounded-lg p-2 outline-none focus:border-purple-500" 
                  placeholder="https://... (留空则随机生成)" 
                />
                <div className="w-9 h-9 shrink-0 rounded bg-gray-100 border border-gray-200 flex items-center justify-center overflow-hidden">
                  {newProduct.image ? (
                    <img src={newProduct.image} className="w-full h-full object-cover" alt="preview" />
                  ) : (
                    <Upload size={14} className="text-gray-400" />
                  )}
                </div>
              </div>
            </div>
            <button type="submit" className="w-full bg-purple-500 text-white text-sm font-bold py-2 rounded-lg hover:bg-purple-600 transition-colors mt-2">
              确认上架
            </button>
          </form>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {products.map(product => (
            <div key={product.id} className="p-3 border-b border-gray-50 last:border-0 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <img src={product.image} alt={product.name} className="w-10 h-10 rounded bg-gray-100 object-cover" referrerPolicy="no-referrer" />
                <div>
                  <p className="text-xs font-bold text-gray-800 line-clamp-1">{product.name}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    {product.category === 'annual' ? '年度礼包' : '灵活选购'} · ¥{product.price}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => onRemoveProduct(product.id)}
                className="text-xs text-red-500 bg-red-50 px-2 py-1 rounded hover:bg-red-100 transition-colors"
              >
                下架
              </button>
            </div>
          ))}
          {products.length === 0 && (
            <div className="p-4 text-center text-xs text-gray-400">
              暂无商品，请点击右上角上架
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
