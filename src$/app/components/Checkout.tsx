import { useState } from "react";
import { Plus, Minus, Trash2, Search } from "lucide-react";

interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
}

interface CartItem extends MenuItem {
  quantity: number;
}

const sampleMenu: MenuItem[] = [
  { id: '1', name: 'Margherita Pizza', category: 'Main Course', price: 15.99 },
  { id: '2', name: 'Caesar Salad', category: 'Appetizers', price: 8.99 },
  { id: '3', name: 'Grilled Salmon', category: 'Main Course', price: 24.99 },
  { id: '4', name: 'Pasta Carbonara', category: 'Main Course', price: 18.99 },
  { id: '5', name: 'Tiramisu', category: 'Desserts', price: 7.99 },
  { id: '6', name: 'Espresso', category: 'Beverages', price: 3.50 },
  { id: '7', name: 'Fresh Lemonade', category: 'Beverages', price: 4.99 },
  { id: '8', name: 'Bruschetta', category: 'Appetizers', price: 6.99 },
  { id: '9', name: 'Chocolate Cake', category: 'Desserts', price: 8.99 },
  { id: '10', name: 'Cappuccino', category: 'Beverages', price: 4.50 },
];

export function Checkout() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [billAmount, setBillAmount] = useState("");

  const categories = ["All", "Appetizers", "Main Course", "Desserts", "Beverages"];

  const filteredMenu = sampleMenu.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (item: MenuItem) => {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
      setCart(cart.map(cartItem =>
        cartItem.id === item.id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const updateQuantity = (id: string, change: number) => {
    setCart(cart.map(item =>
      item.id === id
        ? { ...item, quantity: Math.max(0, item.quantity + change) }
        : item
    ).filter(item => item.quantity > 0));
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.16;
  const serviceFee = 0.5;
  const total = subtotal + tax + serviceFee;

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert("Cart is empty!");
      return;
    }
    alert(`Order completed! Total charged: ${total.toFixed(2)} JOD`);
    setCart([]);
    setBillAmount("");
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="mb-6">Checkout / POS</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="mb-6">
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search menu items..."
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 bg-white"
                />
              </div>

              <div className="flex space-x-2 overflow-x-auto pb-2">
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                      selectedCategory === category
                        ? 'bg-[#bdff00]'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto">
              {filteredMenu.map(item => (
                <button
                  key={item.id}
                  onClick={() => addToCart(item)}
                  className="text-left p-4 rounded-lg border border-gray-200 hover:border-[#bdff00] hover:shadow-md transition-all"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.category}</p>
                    </div>
                    <p className="font-bold" style={{ color: '#00aaff' }}>{item.price.toFixed(2)} JOD</p>
                  </div>
                  <div className="flex items-center justify-end">
                    <Plus size={16} className="text-gray-400" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-6">
            <h2 className="mb-4">Current Order</h2>

            {cart.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <p>No items added yet</p>
              </div>
            ) : (
              <>
                <div className="space-y-3 mb-6 max-h-[400px] overflow-y-auto">
                  {cart.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.name}</p>
                        <p className="text-xs text-gray-500">{item.price.toFixed(2)} JOD each</p>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="p-1 rounded hover:bg-gray-200"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="p-1 rounded hover:bg-gray-200"
                        >
                          <Plus size={16} />
                        </button>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-1 rounded hover:bg-red-100 ml-2"
                        >
                          <Trash2 size={16} className="text-red-500" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-200 pt-4 space-y-2">
                  <label className="block text-sm text-gray-600">Optional actual bill amount (regular booking)
                    <input type="number" min="0" step="0.001" value={billAmount} onChange={e=>setBillAmount(e.target.value)} placeholder="Enter final bill to include in venue analytics" className="mt-1 w-full rounded-lg border px-3 py-2" />
                  </label>
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span>{subtotal.toFixed(2)} JOD</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax (16%):</span>
                    <span>{tax.toFixed(2)} JOD</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Application Service Fee:</span>
                    <span>0.50 JOD</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
                    <span>Total:</span>
                    <span style={{ color: '#00aaff' }}>{total.toFixed(2)} JOD</span>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full mt-6 py-3 rounded-lg font-medium transition-colors"
                  style={{ backgroundColor: '#bdff00' }}
                >
                  Charge Customer
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
