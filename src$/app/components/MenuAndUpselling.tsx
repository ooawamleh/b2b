import React, { useState } from 'react';
import { Plus, Trash2, Sparkles, CheckCircle2, Ban, ShoppingBag } from 'lucide-react';

interface MenuItemRecord {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  isInStock: boolean;
}

interface UpsellRule {
  id: string;
  triggerItemId: string;
  suggestedItemId: string;
  pitchText: string;
}

const INITIAL_MENU: MenuItemRecord[] = [
  {
    id: 'm1',
    category: 'Mains',
    name: 'Black Angus Ribeye (250g)',
    description: 'Charcoal grilled ribeye with peppercorn jus',
    price: 18.0,
    isInStock: true,
  },
  {
    id: 'm2',
    category: 'Starters',
    name: 'Truffle Parmesan Fries',
    description: 'Crispy hand-cut fries, aged parmesan, white truffle oil',
    price: 4.5,
    isInStock: true,
  },
  {
    id: 'm3',
    category: 'Drinks',
    name: 'Tawelti Signature Mocktail',
    description: 'Fresh passion fruit, citrus, sparkling soda',
    price: 4.0,
    isInStock: false,
  },
];

export function MenuAndUpselling() {
  const [isPreorderEnabled, setIsPreorderEnabled] = useState(true);
  const [menuItems, setMenuItems] = useState<MenuItemRecord[]>(INITIAL_MENU);
  const [upsells, setUpsells] = useState<UpsellRule[]>([
    {
      id: 'u1',
      triggerItemId: 'm1',
      suggestedItemId: 'm2',
      pitchText: 'أكمل تجربة الستيك مع بطاطا الترافل والبارميزان الساخنة',
    },
  ]);

  // حقول إضافة صنف جديد
  const [newCategory, setNewCategory] = useState('Mains');
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrice, setNewPrice] = useState('');

  // حقول إضافة قاعدة Upselling
  const [triggerId, setTriggerId] = useState('m1');
  const [suggestedId, setSuggestedId] = useState('m2');
  const [pitchText, setPitchText] = useState('');

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPrice) return;
    setMenuItems((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        category: newCategory,
        name: newName,
        description: newDesc,
        price: parseFloat(newPrice),
        isInStock: true,
      },
    ]);
    setNewName('');
    setNewDesc('');
    setNewPrice('');
  };

  const handleAddUpsell = (e: React.FormEvent) => {
    e.preventDefault();
    if (triggerId === suggestedId) return;
    setUpsells((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        triggerItemId: triggerId,
        suggestedItemId: suggestedId,
        pitchText: pitchText || 'إضافة مثالية ينصح بها الشيف مع طلبك',
      },
    ]);
    setPitchText('');
  };

  return (
    <div className="space-y-6">
      {/* الرأس والتحكم بتفعيل الـ Pre-order */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-[20px] border border-[#E2E8DF]">
        <div>
          <h2 className="text-xl font-bold text-[#082F3D]">Menu & Smart Upselling</h2>
          <p className="text-sm text-[#4A606A]">
            إدارة أصناف القائمة، حالة التوفر الفورية، واقتراحات زيادة متوسط الفاتورة
          </p>
        </div>

        <label className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#F1F7EC] border border-[#E2E8DF] cursor-pointer">
          <ShoppingBag className="w-4 h-4 text-[#075C84]" />
          <div className="text-xs">
            <span className="font-bold text-[#082F3D] block">Enable Pre-Order</span>
            <span className="text-[#4A606A]">
              {isPreorderEnabled ? 'مفعّل (الدفع المسبق متاح)' : 'معطّل (تصفح منيو فقط)'}
            </span>
          </div>
          <input
            type="checkbox"
            checked={isPreorderEnabled}
            onChange={(e) => setIsPreorderEnabled(e.target.checked)}
            className="w-4 h-4 accent-[#075C84]"
          />
        </label>
      </div>

      {/* إضافة صنف جديد */}
      <form
        onSubmit={handleAddItem}
        className="bg-white p-5 rounded-[20px] border border-[#E2E8DF] grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-bold mb-1">Category</label>
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="w-full border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs font-semibold"
          >
            <option>Starters</option>
            <option>Mains</option>
            <option>Desserts</option>
            <option>Drinks</option>
            <option>Shisha</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Item Name *</label>
          <input
            type="text"
            required
            placeholder="اسم الطبق"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-full border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Description</label>
          <input
            type="text"
            placeholder="المكونات باختصار"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            className="w-full border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Price (JOD) *</label>
          <input
            type="number"
            step="0.05"
            required
            placeholder="0.00"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            className="w-full border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs font-bold"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#BDFF00] text-[#082F3D] text-xs font-bold"
        >
          <Plus className="w-4 h-4" /> Add Dish
        </button>
      </form>

      {/* قائمة الأصناف وحالة Out of Stock */}
      <div className="bg-white rounded-[20px] border border-[#E2E8DF] divide-y divide-[#E2E8DF]">
        {menuItems.map((item) => (
          <div
            key={item.id}
            className="p-4 flex flex-wrap items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#F1F7EC] text-[#075C84]">
                  {item.category}
                </span>
                <h4 className="font-bold text-sm text-[#082F3D]">{item.name}</h4>
                <span className="font-extrabold text-sm text-[#082F3D]">
                  {item.price.toFixed(2)} JOD
                </span>
              </div>
              <p className="text-xs text-[#4A606A] mt-0.5">{item.description}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setMenuItems((prev) =>
                    prev.map((m) => (m.id === item.id ? { ...m, isInStock: !m.isInStock } : m))
                  )
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
                  item.isInStock
                    ? 'bg-[#DCFCE7] text-[#15803D]'
                    : 'bg-[#FEE2E2] text-[#B91C1C]'
                }`}
              >
                {item.isInStock ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> In Stock
                  </>
                ) : (
                  <>
                    <Ban className="w-3.5 h-3.5" /> Out of Stock
                  </>
                )}
              </button>

              <button
                onClick={() => setMenuItems((prev) => prev.filter((m) => m.id !== item.id))}
                className="p-2 text-[#7A8E96] hover:text-[#B91C1C]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* قسم Smart Upselling */}
      <div className="bg-white p-6 rounded-[20px] border border-[#E2E8DF] space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#00AAFF]" />
          <h3 className="font-bold text-base text-[#082F3D]">Smart Pre-order Upselling Rules</h3>
        </div>

        <form onSubmit={handleAddUpsell} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-bold mb-1">When Guest Selects</label>
            <select
              value={triggerId}
              onChange={(e) => setTriggerId(e.target.value)}
              className="w-full border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
            >
              {menuItems.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Suggest Add-on</label>
            <select
              value={suggestedId}
              onChange={(e) => setSuggestedId(e.target.value)}
              className="w-full border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
            >
              {menuItems.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Custom Pitch Message</label>
            <input
              type="text"
              placeholder="رسالة جذابة للضيف..."
              value={pitchText}
              onChange={(e) => setPitchText(e.target.value)}
              className="w-full border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
            />
          </div>

          <button
            type="submit"
            className="py-2.5 px-4 rounded-xl bg-[#075C84] text-white text-xs font-bold"
          >
            + Add Upsell Rule
          </button>
        </form>

        <div className="space-y-2 pt-2">
          {upsells.map((u) => {
            const trigger = menuItems.find((m) => m.id === u.triggerItemId);
            const suggested = menuItems.find((m) => m.id === u.suggestedItemId);
            return (
              <div
                key={u.id}
                className="p-3.5 rounded-xl bg-[#F9FFF0] border border-[#E2E8DF] flex items-center justify-between"
              >
                <div className="text-xs">
                  <span className="font-bold text-[#082F3D]">{trigger?.name}</span>
                  <span className="mx-2 text-[#00AAFF] font-bold">→ Suggest:</span>
                  <span className="font-bold text-[#075C84]">{suggested?.name}</span>
                  <p className="text-[#4A606A] mt-0.5">"{u.pitchText}"</p>
                </div>
                <button
                  onClick={() => setUpsells((prev) => prev.filter((item) => item.id !== u.id))}
                  className="text-[#B91C1C]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}