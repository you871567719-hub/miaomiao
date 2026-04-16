import React, { useState } from 'react';
import { Clock, ChevronRight, Edit2, Trash2, Plus, X, Camera, Package, Send } from 'lucide-react';
import { Order, CatProfile, ShipmentRequest } from '../App';

interface CustomerProfileProps {
  orders: Order[];
  cats: CatProfile[];
  setCats: React.Dispatch<React.SetStateAction<CatProfile[]>>;
  inferredConsumption: number | null;
  inventory: { productName: string; approvedBags: number; pendingBags: number; shippedBags: number }[];
  onRequestShipment: (productName: string, bags: number) => void;
  shipmentRequests: ShipmentRequest[];
}

export default function CustomerProfile({ orders, cats, setCats, inferredConsumption, inventory, onRequestShipment, shipmentRequests }: CustomerProfileProps) {
  const [editingCat, setEditingCat] = useState<CatProfile | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [previewImage, setPreviewImage] = useState<string>('');
  const [catToDelete, setCatToDelete] = useState<number | null>(null);
  const [shipmentModal, setShipmentModal] = useState<{ isOpen: boolean; productName: string; maxBags: number }>({ isOpen: false, productName: '', maxBags: 0 });
  const [shipmentBags, setShipmentBags] = useState<number>(1);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleDeleteCat = (id: number) => {
    setCatToDelete(id);
  };

  const confirmDeleteCat = () => {
    if (catToDelete !== null) {
      setCats(cats.filter(c => c.id !== catToDelete));
      setCatToDelete(null);
    }
  };

  const handleSaveCat = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const catData = {
      name: formData.get('name') as string,
      breed: formData.get('breed') as string,
      birthday: formData.get('birthday') as string,
      weight: formData.get('weight') as string,
      preference: formData.get('preference') as string,
      consumption: formData.get('consumption') as string,
      image: previewImage || editingCat?.image || `https://picsum.photos/seed/cat${Date.now()}/200/200`,
      ownerName: editingCat?.ownerName || '当前用户'
    };

    if (editingCat) {
      setCats(cats.map(c => c.id === editingCat.id ? { ...c, ...catData } : c));
    } else {
      setCats([...cats, { id: Date.now(), ...catData }]);
    }
    
    setIsAdding(false);
    setEditingCat(null);
    setPreviewImage('');
  };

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
    
    if (years === 0) {
      return `${months}个月`;
    }
    return months > 0 ? `${years}岁${months}个月` : `${years}岁`;
  };

  return (
    <div className="p-4 space-y-6">
      {/* My Warehouse */}
      <section>
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-bold text-gray-800">我的云端仓库</h2>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {inventory.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm">仓库空空如也，快去商城选购吧</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {inventory.map((item, idx) => {
                const availableBags = item.approvedBags - item.shippedBags;
                const pendingRequests = shipmentRequests.filter(req => req.productName === item.productName && req.status === 'pending').reduce((sum, req) => sum + req.bags, 0);
                const actualAvailable = availableBags - pendingRequests;

                return (
                  <div key={idx} className="p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500">
                        <Package size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-800">{item.productName}</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          总计 {item.approvedBags} 袋 · 已发货 {item.shippedBags} 袋
                        </p>
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-end">
                      <p className="text-sm font-bold text-gray-800 mb-1">剩余 {actualAvailable} 袋</p>
                      <button 
                        onClick={() => setShipmentModal({ isOpen: true, productName: item.productName, maxBags: actualAvailable })}
                        disabled={actualAvailable <= 0}
                        className={`text-xs font-bold py-1.5 px-3 rounded-full flex items-center transition-colors ${actualAvailable > 0 ? 'bg-orange-500 text-white hover:bg-orange-600' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                      >
                        <Send size={12} className="mr-1" /> 申请发货
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Shipment Requests History */}
      {shipmentRequests.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-gray-800 mb-3">发货申请记录</h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="divide-y divide-gray-50">
              {shipmentRequests.map((req) => (
                <div key={req.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-gray-800">{req.productName}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{req.date} · 申请发货 {req.bags} 袋</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-xs font-bold ${req.status === 'pending' ? 'text-orange-500' : req.status === 'approved' ? 'text-green-500' : 'text-red-500'}`}>
                      {req.status === 'pending' ? '审核中' : req.status === 'approved' ? '已发货' : '已驳回'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Cat Profiles */}
      <section>
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-bold text-gray-800">猫咪档案</h2>
        </div>
        
        <div className="space-y-4">
          {cats.map(cat => (
            <div key={cat.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 relative overflow-hidden">
              <div className="absolute top-3 right-3 flex space-x-3">
                <button onClick={() => { setEditingCat(cat); setPreviewImage(cat.image); }} className="text-gray-400 hover:text-blue-500 transition-colors">
                  <Edit2 size={16} />
                </button>
                <button onClick={() => handleDeleteCat(cat.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="flex items-center space-x-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden border-2 border-orange-100">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-gray-800">{cat.name}</h3>
                  <p className="text-sm text-gray-500">{cat.breed} · {calculateAge(cat.birthday)}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-3 bg-gray-50 rounded-xl p-3">
                <div className="text-center">
                  <p className="text-xs text-gray-400 mb-1">体重</p>
                  <p className="font-bold text-gray-700">{cat.weight} kg</p>
                </div>
                <div className="text-center border-l border-r border-gray-200">
                  <p className="text-xs text-gray-400 mb-1">猫砂偏好</p>
                  <p className="font-bold text-gray-700">{cat.preference}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-400 mb-1">月消耗</p>
                  <p className="font-bold text-gray-700">{cat.consumption} 袋</p>
                  {inferredConsumption !== null && (
                    <p className="text-[10px] text-orange-500 mt-1">推测: ~{inferredConsumption}袋/月</p>
                  )}
                </div>
              </div>
            </div>
          ))}

          <button 
            onClick={() => { setIsAdding(true); setPreviewImage(''); }} 
            className="w-full py-4 border-2 border-dashed border-gray-200 rounded-2xl text-gray-500 flex items-center justify-center font-medium hover:bg-gray-50 hover:border-gray-300 transition-colors"
          >
            <Plus size={18} className="mr-2" /> 添加猫咪档案
          </button>
        </div>
      </section>

      {/* Consumption History */}
      <section>
        <h2 className="text-lg font-bold text-gray-800 mb-3">消费记录</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {orders.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm">暂无消费记录</div>
          ) : (
            orders.map((order) => {
              const totalBags = order.items.reduce((sum, item) => sum + item.quantity * item.product.bags, 0);
              const isAnnual = order.items.some(item => item.product.category === 'annual');
              const type = isAnnual ? '年度礼包' : '灵活选购';
              const productNames = order.items.map(item => item.product.name).join('、');
              
              let statusText = '';
              let statusColor = '';
              if (order.status === 'pending') {
                statusText = '审核中';
                statusColor = 'text-orange-500';
              } else if (order.status === 'approved') {
                statusText = '已通过';
                statusColor = 'text-green-500';
              } else {
                statusText = '已驳回';
                statusColor = 'text-red-500';
              }

              return (
                <div key={order.id} className="p-4 border-b border-gray-50 last:border-0 flex items-center justify-between">
                  <div className="flex items-center space-x-3 flex-1 min-w-0 mr-2">
                    <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 shrink-0">
                      <Clock size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-800 truncate" title={productNames}>{productNames}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{order.date} · {type} {totalBags > 0 ? `· 共${totalBags}袋` : ''}</p>
                    </div>
                  </div>
                  <div className="text-right flex items-center shrink-0">
                    <div className="mr-3">
                      <p className="text-sm font-bold text-gray-800">¥{order.totalPrice.toFixed(2)}</p>
                      <p className={`text-[10px] ${statusColor}`}>{statusText}</p>
                    </div>
                    <ChevronRight size={16} className="text-gray-300" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Delete Confirmation Modal */}
      {catToDelete !== null && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-5 animate-in fade-in zoom-in duration-200">
            <h3 className="font-bold text-lg text-gray-800 mb-2">删除确认</h3>
            <p className="text-sm text-gray-600 mb-6">确定要删除这只猫咪的档案吗？此操作不可恢复。</p>
            <div className="flex space-x-3">
              <button 
                onClick={() => setCatToDelete(null)}
                className="flex-1 py-2.5 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button 
                onClick={confirmDeleteCat}
                className="flex-1 py-2.5 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-colors"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shipment Request Modal */}
      {shipmentModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-5 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-gray-800">申请发货</h3>
              <button 
                onClick={() => setShipmentModal({ isOpen: false, productName: '', maxBags: 0 })}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">您正在申请发货 <span className="font-bold text-gray-800">{shipmentModal.productName}</span>，当前最多可发货 <span className="font-bold text-orange-500">{shipmentModal.maxBags}</span> 袋。</p>
            
            <div className="mb-6">
              <label className="block text-xs text-gray-500 mb-2">申请发货数量 (袋)</label>
              <div className="flex items-center space-x-3">
                <button 
                  type="button"
                  onClick={() => setShipmentBags(Math.max(1, shipmentBags - 1))}
                  className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600 font-bold hover:bg-gray-200"
                >-</button>
                <input 
                  type="number" 
                  value={shipmentBags}
                  onChange={(e) => setShipmentBags(Math.min(shipmentModal.maxBags, Math.max(1, Number(e.target.value))))}
                  className="flex-1 h-10 text-center border border-gray-200 rounded-xl font-bold text-gray-800 outline-none focus:border-orange-500"
                />
                <button 
                  type="button"
                  onClick={() => setShipmentBags(Math.min(shipmentModal.maxBags, shipmentBags + 1))}
                  className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600 font-bold hover:bg-gray-200"
                >+</button>
              </div>
            </div>

            <button 
              onClick={() => {
                onRequestShipment(shipmentModal.productName, shipmentBags);
                setShipmentModal({ isOpen: false, productName: '', maxBags: 0 });
                setShipmentBags(1);
              }}
              className="w-full bg-orange-500 text-white font-bold py-3 rounded-xl hover:bg-orange-600 transition-colors"
            >
              提交申请
            </button>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {(isAdding || editingCat) && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-5 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-gray-800">{isAdding ? '添加猫咪档案' : '修改猫咪档案'}</h3>
              <button 
                onClick={() => { setIsAdding(false); setEditingCat(null); setPreviewImage(''); }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSaveCat} className="space-y-3">
              <div className="flex justify-center mb-4">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-gray-50 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                    {previewImage || editingCat?.image ? (
                      <img src={previewImage || editingCat?.image} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="text-gray-400" size={24} />
                    )}
                  </div>
                  <div className="absolute inset-0 bg-black/10 rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <Camera className="text-white" size={20} />
                  </div>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageChange} 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">名字</label>
                <input name="name" defaultValue={editingCat?.name} required className="w-full text-sm border border-gray-200 rounded-lg p-2 outline-none focus:border-orange-500" placeholder="例如：奥利奥" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">品种</label>
                  <input name="breed" defaultValue={editingCat?.breed} required className="w-full text-sm border border-gray-200 rounded-lg p-2 outline-none focus:border-orange-500" placeholder="例如：英国短毛猫" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">生日</label>
                  <input name="birthday" type="date" defaultValue={editingCat?.birthday} required className="w-full text-sm border border-gray-200 rounded-lg p-2 outline-none focus:border-orange-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">体重 (kg)</label>
                  <input name="weight" type="number" step="0.1" defaultValue={editingCat?.weight} required className="w-full text-sm border border-gray-200 rounded-lg p-2 outline-none focus:border-orange-500" placeholder="例如：5.2" />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">月消耗 (袋)</label>
                  <input name="consumption" type="number" step="0.1" defaultValue={editingCat?.consumption} required className="w-full text-sm border border-gray-200 rounded-lg p-2 outline-none focus:border-orange-500" placeholder="例如：1.5" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">猫砂偏好</label>
                <input name="preference" defaultValue={editingCat?.preference} required className="w-full text-sm border border-gray-200 rounded-lg p-2 outline-none focus:border-orange-500" placeholder="例如：混合砂" />
              </div>
              
              <button type="submit" className="w-full bg-orange-500 text-white font-bold py-3 rounded-xl mt-6 hover:bg-orange-600 transition-colors">
                保存档案
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
