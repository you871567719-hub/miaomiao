import React, { useState } from 'react';
import { ArrowLeft, Trash2, Plus, Minus, X } from 'lucide-react';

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

interface CartProps {
  cartItems: CartItem[];
  onUpdateQuantity: (productId: number, delta: number) => void;
  onBack: () => void;
  onCheckout: (items: CartItem[], total: number) => void;
}

export default function Cart({ cartItems, onUpdateQuantity, onBack, onCheckout }: CartProps) {
  const [showPayment, setShowPayment] = useState(false);
  
  const totalPrice = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div className="p-4 space-y-4 h-full flex flex-col relative">
      <div className="flex items-center mb-2 shrink-0">
        <button onClick={onBack} className="mr-3 text-gray-600 hover:bg-gray-100 p-1 rounded-full transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-bold text-gray-800">购物车</h2>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pb-24">
        {cartItems.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">
            购物车空空如也，快去选购吧
          </div>
        ) : (
          cartItems.map(item => (
            <div key={item.product.id} className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 flex items-center space-x-3">
              <img src={item.product.image} alt={item.product.name} className="w-16 h-16 rounded-lg bg-gray-50 object-cover" referrerPolicy="no-referrer" />
              <div className="flex-1">
                <h3 className="text-sm font-bold text-gray-800 line-clamp-1">{item.product.name}</h3>
                <p className="text-orange-500 font-bold text-sm mt-1">¥{item.product.price}</p>
              </div>
              <div className="flex items-center space-x-2 bg-gray-50 rounded-full p-1 border border-gray-100">
                <button onClick={() => onUpdateQuantity(item.product.id, -1)} className="w-6 h-6 flex items-center justify-center rounded-full bg-white text-gray-600 shadow-sm">
                  {item.quantity <= 1 ? <Trash2 size={12} className="text-red-500" /> : <Minus size={12} />}
                </button>
                <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                <button onClick={() => onUpdateQuantity(item.product.id, 1)} className="w-6 h-6 flex items-center justify-center rounded-full bg-white text-gray-600 shadow-sm">
                  <Plus size={12} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Checkout Bar */}
      {cartItems.length > 0 && (
        <div className="absolute bottom-0 left-0 w-full bg-white border-t border-gray-200 p-4 pb-8 sm:pb-4 flex justify-between items-center z-20">
          <div>
            <p className="text-[10px] text-gray-500">合计</p>
            <p className="text-xl font-black text-orange-500">¥{totalPrice.toFixed(2)}</p>
          </div>
          <button 
            onClick={() => setShowPayment(true)}
            className="bg-gray-900 text-white font-bold py-3 px-8 rounded-full hover:bg-gray-800 transition-colors"
          >
            结算 ({cartItems.reduce((sum, item) => sum + item.quantity, 0)})
          </button>
        </div>
      )}

      {/* Payment Modal */}
      {showPayment && (
        <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-6 animate-in fade-in">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden relative animate-in zoom-in-95">
            <button 
              onClick={() => setShowPayment(false)}
              className="absolute top-3 right-3 w-8 h-8 bg-black/10 rounded-full flex items-center justify-center text-gray-600 hover:bg-black/20 z-10"
            >
              <X size={16} />
            </button>
            <div className="p-6 text-center">
              <h3 className="text-lg font-bold text-gray-800 mb-2">请扫码支付</h3>
              <p className="text-xs text-gray-500 mb-4">需支付: <span className="text-orange-500 font-bold">¥{totalPrice.toFixed(2)}</span></p>
              <div className="w-full aspect-square bg-gray-100 rounded-xl overflow-hidden border border-gray-200 flex items-center justify-center relative">
                {/* Simulated QR Code / Configured Image */}
                <img 
                  src="https://picsum.photos/seed/payment_success_qr/400/400" 
                  alt="Payment QR" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-sm border border-gray-200 text-sm font-bold text-gray-800">
                    模拟收款码图片
                  </div>
                </div>
              </div>
              <button 
                onClick={() => {
                  setShowPayment(false);
                  onCheckout(cartItems, totalPrice);
                }}
                className="w-full mt-6 bg-gray-100 text-gray-800 font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors"
              >
                我已支付
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
