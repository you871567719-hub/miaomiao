import { ArrowLeft, ShoppingCart } from 'lucide-react';

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  bags: number;
}

interface StoreProps {
  category: string;
  products: Product[];
  onBack: () => void;
  onAddToCart: (product: Product) => void;
  onGoToCart: () => void;
  cartItemCount: number;
}

export default function Store({ category, products, onBack, onAddToCart, onGoToCart, cartItemCount }: StoreProps) {
  const filteredProducts = products.filter(p => p.category === category);
  const title = category === 'annual' ? '年度礼包商城' : '灵活选购商城';

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <button onClick={onBack} className="mr-3 text-gray-600 hover:bg-gray-100 p-1 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-xl font-bold text-gray-800">{title}</h2>
        </div>
        <button onClick={onGoToCart} className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
          <ShoppingCart size={20} />
          {cartItemCount > 0 && (
            <span className="absolute top-0 right-0 bg-orange-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-gray-50">
              {cartItemCount}
            </span>
          )}
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        {filteredProducts.map(product => (
          <div key={product.id} className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 flex flex-col">
            <div className="w-full h-32 bg-gray-50 rounded-lg mb-2 overflow-hidden border border-gray-50">
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <h3 className="text-sm font-bold text-gray-800 mb-1 line-clamp-2 flex-1">{product.name}</h3>
            <div className="flex justify-between items-center mt-2">
              <span className="text-orange-500 font-bold text-sm">¥{product.price}</span>
              <button 
                onClick={() => onAddToCart(product)}
                className="bg-gray-900 text-white p-1.5 rounded-full hover:bg-gray-800 transition-colors"
              >
                <ShoppingCart size={14} />
              </button>
            </div>
          </div>
        ))}
        
        {filteredProducts.length === 0 && (
          <div className="col-span-2 text-center py-12 text-gray-400 text-sm bg-white rounded-xl border border-gray-100 border-dashed">
            暂无商品上架，请联系管家
          </div>
        )}
      </div>
    </div>
  );
}
