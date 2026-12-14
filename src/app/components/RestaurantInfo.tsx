import { useState } from "react";
import {
  Plus,
  Upload,
  X,
  Calendar,
  Check,
  Table,
  Pencil,
  Trash2,
  Image as ImageIcon,
  Sparkles,
  Loader2,
  FileText,
  Clock,
  Layers,
} from "lucide-react";

interface MenuItem {
  id: string;
  name: string;
  price: string;
  description: string;
  image?: string;
}

interface MenuCategory {
  id: string;
  name: string;
  items: MenuItem[];
}

interface FacilitySchedule {
  name: string;
  days: string[];
}

interface QuickRow {
  category: string;
  name: string;
  price: string;
  description: string;
  image: string;
}

interface DayException {
  id: string;
  day: string;
  isClosed: boolean;
  openTime: string;
  closeTime: string;
}

interface VenueZone {
  id: string;
  name: string;
  description: string;
  image: string;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_FULL: Record<string, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

const ALL_WEEK_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const venueVibes = [
  "Casual",
  "Fine Dining",
  "Family-Friendly",
  "Romantic",
  "Modern",
  "Traditional",
  "Rustic",
  "Trendy",
  "Cozy",
  "Upscale",
  "Laid-back",
  "Elegant",
];

const cuisineTypes = [
  "Italian",
  "Mediterranean",
  "Asian Fusion",
  "Middle Eastern",
  "American",
  "French",
  "Japanese",
  "Indian",
  "Mexican",
  "Seafood",
  "Steakhouse",
  "Vegetarian/Vegan",
];

const audienceTypes = [
  "Families",
  "Couples",
  "Business Professionals",
  "Young Adults",
  "Tourists",
  "Groups",
  "Solo Diners",
  "Special Occasions",
];

const dressCodeOptions = [
  "Business Casual",
  "Smart Casual",
  "Formal",
  "Semi-Formal",
  "No Sneakers",
  "No Shorts",
  "Jacket Required",
  "Tie Required",
];

const defaultFacilities = [
  "WiFi",
  "Parking",
  "Air Conditioning",
  "Outdoor Seating",
  "Kids Area",
  "Wheelchair Accessible",
  "Live Music",
  "Private Dining",
  "Delivery",
  "Takeaway",
  "Reservations",
  "Valet Parking",
];

// مكتبة صور أطعمة ثابتة عالية الجودة
const CURATED_FOOD_ASSETS = [
  {
    name: "Burger",
    keywords: ["burger", "برغر", "برجر", "beef"],
    url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=80",
  },
  {
    name: "Pizza",
    keywords: ["pizza", "بيتزا"],
    url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=80",
  },
  {
    name: "Fries",
    keywords: ["fries", "بطاطا", "بطاطس", "truffle"],
    url: "https://images.unsplash.com/photo-1576107232684-1279f3908594?w=400&auto=format&fit=crop&q=80",
  },
  {
    name: "Salmon / Seafood",
    keywords: ["salmon", "fish", "سلمون", "سمك", "seafood"],
    url: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&auto=format&fit=crop&q=80",
  },
  {
    name: "Salad / Appetizer",
    keywords: ["salad", "سلطة", "appetizer", "calamari"],
    url: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&auto=format&fit=crop&q=80",
  },
  {
    name: "Drink / Mojito",
    keywords: ["mojito", "drink", "juice", "مشروب", "عصير", "موهيتو"],
    url: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=400&auto=format&fit=crop&q=80",
  },
];

function matchCuratedImage(itemName: string): string {
  const lower = itemName.toLowerCase();
  for (const asset of CURATED_FOOD_ASSETS) {
    if (asset.keywords.some((k) => lower.includes(k))) {
      return asset.url;
    }
  }
  return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=80";
}

const AUTO_SCANNED_MENU: MenuCategory[] = [
  {
    id: "cat_appetizers",
    name: "Appetizers & Starters",
    items: [
      {
        id: "item_1",
        name: "Crispy Calamari",
        price: "6.500",
        description: "Lightly battered squid rings served with homemade tartar sauce & lemon wedges.",
        image: "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=400&auto=format&fit=crop&q=80",
      },
      {
        id: "item_2",
        name: "Truffle Parmesan Fries",
        price: "4.250",
        description: "Hand-cut golden fries tossed in aromatic white truffle oil, shaved parmesan & fresh parsley.",
        image: "https://images.unsplash.com/photo-1576107232684-1279f3908594?w=400&auto=format&fit=crop&q=80",
      },
    ],
  },
  {
    id: "cat_mains",
    name: "Main Courses",
    items: [
      {
        id: "item_3",
        name: "Prime Wagyu Burger",
        price: "9.750",
        description: "200g premium wagyu beef patty, melted aged cheddar, caramelized onions, smoked chipotle mayo.",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&auto=format&fit=crop&q=80",
      },
      {
        id: "item_4",
        name: "Wood-Fired Pizza Burrata",
        price: "8.900",
        description: "San Marzano tomato base, fresh creamy burrata ball, basil oil, and sweet cherry tomatoes.",
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&auto=format&fit=crop&q=80",
      },
      {
        id: "item_5",
        name: "Pan-Seared Norwegian Salmon",
        price: "12.500",
        description: "Fresh salmon fillet resting on creamy asparagus risotto and drizzled with lemon butter glaze.",
        image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&auto=format&fit=crop&q=80",
      },
    ],
  },
  {
    id: "cat_beverages",
    name: "Beverages",
    items: [
      {
        id: "item_6",
        name: "Signature Berry Mojito",
        price: "3.750",
        description: "Fresh muddled blackberries, fresh mint leaves, lime juice, topped with sparkling soda.",
        image: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=400&auto=format&fit=crop&q=80",
      },
    ],
  },
];

function DaySchedulerModal({
  facility,
  onSave,
  onClose,
}: {
  facility: FacilitySchedule;
  onSave: (days: string[]) => void;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState<string[]>(facility.days);

  const toggle = (d: string) => {
    setSelected((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d],
    );
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-base font-semibold">{facility.name}</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Select days this facility is available. Leave all unchecked for every day.
            </p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 mb-4">
          {DAYS.map((d) => (
            <button
              key={d}
              onClick={() => toggle(d)}
              className={`py-2.5 rounded-lg text-sm font-medium transition-all border-2 ${
                selected.includes(d)
                  ? "bg-[#bdff00] border-[#bdff00] text-[#1a1a1a]"
                  : "border-gray-200 text-gray-500 hover:border-gray-300"
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {selected.length === 0 && (
          <p className="text-xs text-gray-400 mb-4 text-center">
            All days — always available
          </p>
        )}
        {selected.length > 0 && (
          <p className="text-xs text-[#00aaff] mb-4 text-center font-medium">
            Available on: {selected.map((d) => DAY_FULL[d]).join(", ")}
          </p>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-sm transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onSave(selected);
              onClose();
            }}
            className="flex-1 py-2 rounded-lg bg-[#bdff00] text-sm font-medium transition-colors flex items-center justify-center gap-1"
          >
            <Check size={15} /> Save
          </button>
        </div>
      </div>
    </div>
  );
}

// نافذة إضافة وتعديل الزون
function ZoneModal({
  initialData,
  onSave,
  onClose,
  title,
}: {
  initialData?: VenueZone;
  onSave: (zone: Omit<VenueZone, "id">) => void;
  onClose: () => void;
  title: string;
}) {
  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [image, setImage] = useState(initialData?.image || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      name: name.trim(),
      description: description.trim(),
      image:
        image.trim() ||
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-base">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm mb-1 font-medium">Zone Name *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#bdff00]"
              placeholder="e.g. Indoor Lounge, Rooftop, Terrace"
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1 font-medium">Short Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#bdff00]"
              rows={2}
              placeholder="e.g. Cozy air-conditioned seating with garden view"
            />
          </div>
          <div>
            <label className="block text-sm mb-1 font-medium">Zone Photo URL</label>
            <input
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#bdff00]"
              placeholder="https://..."
            />
          </div>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 bg-[#bdff00] rounded-lg text-sm font-semibold transition-all hover:brightness-95"
            >
              Save Zone
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// نافذة الجدول السريع (Manual Quick Spreadsheet)
function QuickTableEditorModal({
  existingCategories,
  onSaveRows,
  onClose,
}: {
  existingCategories: string[];
  onSaveRows: (rows: QuickRow[]) => void;
  onClose: () => void;
}) {
  const [rows, setRows] = useState<QuickRow[]>([
    {
      category: existingCategories[0] || "Main Courses",
      name: "",
      price: "",
      description: "",
      image: "",
    },
    {
      category: existingCategories[0] || "Main Courses",
      name: "",
      price: "",
      description: "",
      image: "",
    },
    {
      category: existingCategories[1] || "Beverages",
      name: "",
      price: "",
      description: "",
      image: "",
    },
  ]);

  const updateRow = (index: number, field: keyof QuickRow, val: string) => {
    setRows((prev) =>
      prev.map((r, i) => (i === index ? { ...r, [field]: val } : r)),
    );
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        category: prev[prev.length - 1]?.category || "Main Courses",
        name: "",
        price: "",
        description: "",
        image: "",
      },
    ]);
  };

  const removeRow = (index: number) => {
    setRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    const validRows = rows.filter((r) => r.name.trim() && r.price.trim());
    onSaveRows(validRows);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-5xl shadow-2xl flex flex-col max-h-[90vh]">
        <div className="p-5 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h3 className="font-semibold text-base flex items-center gap-2">
              <Table size={18} /> Manual Quick Spreadsheet
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Enter categories and items in rows. Empty photo inputs will auto-match with high-res food images.
            </p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 overflow-auto flex-1">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500 font-semibold uppercase">
                <th className="py-2.5 px-2 w-[180px]">Main Category *</th>
                <th className="py-2.5 px-2 w-[220px]">Item Name *</th>
                <th className="py-2.5 px-2 w-[110px]">Price (JOD) *</th>
                <th className="py-2.5 px-2 min-w-[200px]">Description</th>
                <th className="py-2.5 px-2 w-[220px]">Photo (URL or Auto)</th>
                <th className="py-2.5 px-2 w-[40px]"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                  <td className="py-2 px-2">
                    <input
                      type="text"
                      list="categories-datalist"
                      value={row.category}
                      onChange={(e) => updateRow(idx, "category", e.target.value)}
                      placeholder="e.g. Appetizers, Mains"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-medium focus:outline-none focus:border-[#bdff00]"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) => updateRow(idx, "name", e.target.value)}
                      placeholder="e.g. Crispy Burger"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs focus:outline-none focus:border-[#bdff00]"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="text"
                      value={row.price}
                      onChange={(e) => updateRow(idx, "price", e.target.value)}
                      placeholder="e.g. 5.500"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-semibold focus:outline-none focus:border-[#bdff00]"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="text"
                      value={row.description}
                      onChange={(e) => updateRow(idx, "description", e.target.value)}
                      placeholder="Ingredients, sides..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs focus:outline-none focus:border-[#bdff00]"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={row.image}
                        onChange={(e) => updateRow(idx, "image", e.target.value)}
                        placeholder="Leave empty for auto-match"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-[11px] focus:outline-none focus:border-[#bdff00]"
                      />
                      {row.image && (
                        <img
                          src={row.image}
                          alt="preview"
                          className="w-7 h-7 rounded object-cover flex-shrink-0 border border-gray-200"
                        />
                      )}
                    </div>
                  </td>
                  <td className="py-2 px-2 text-center">
                    <button
                      onClick={() => removeRow(idx)}
                      className="text-gray-300 hover:text-red-500 p-1 transition-colors"
                      title="Delete row"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <datalist id="categories-datalist">
            {existingCategories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>

          <div className="mt-3">
            <button
              onClick={addRow}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-gray-300 hover:border-[#bdff00] text-xs font-medium text-gray-600 hover:text-gray-900 transition-colors"
            >
              <Plus size={13} /> Add Row
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-gray-100 flex justify-between items-center bg-gray-50 rounded-b-2xl">
          <span className="text-xs text-gray-500">
            {rows.filter((r) => r.name.trim()).length} ready items
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 bg-[#bdff00] text-[#1a1a1a] rounded-lg text-xs font-semibold hover:brightness-95 transition-all shadow-sm flex items-center gap-1.5"
            >
              <Check size={14} /> Save All to Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// نافذة تعديل أو إضافة صنف فردي
function MenuItemModal({
  initialData,
  onSave,
  onClose,
  title,
}: {
  initialData?: MenuItem;
  onSave: (item: Omit<MenuItem, "id">) => void;
  onClose: () => void;
  title: string;
}) {
  const [name, setName] = useState(initialData?.name || "");
  const [price, setPrice] = useState(initialData?.price || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [image, setImage] = useState(initialData?.image || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;

    const finalImage = image.trim() || matchCuratedImage(name);

    onSave({
      name,
      price,
      description,
      image: finalImage,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-base">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm mb-1 font-medium">Item Name *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#bdff00]"
              placeholder="e.g. Grilled Salmon"
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1 font-medium">Price (JOD) *</label>
            <input
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#bdff00]"
              placeholder="e.g. 8.500"
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1 font-medium">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#bdff00]"
              rows={2}
              placeholder="Optional description..."
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium">Image URL</label>
              <span className="text-[11px] text-[#00aaff] font-medium">
                Auto-assigned from library if empty
              </span>
            </div>
            <input
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#bdff00]"
              placeholder="https://..."
            />

            <div className="mt-2.5">
              <span className="text-xs text-gray-500 font-medium block mb-1.5">
                Quick pick from curated food photos:
              </span>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {CURATED_FOOD_ASSETS.map((asset) => (
                  <button
                    key={asset.name}
                    type="button"
                    onClick={() => setImage(asset.url)}
                    className={`flex-shrink-0 relative w-12 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                      image === asset.url
                        ? "border-[#bdff00] scale-105"
                        : "border-gray-200 hover:border-gray-300 opacity-80"
                    }`}
                    title={asset.name}
                  >
                    <img
                      src={asset.url}
                      alt={asset.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 bg-[#bdff00] rounded-lg text-sm font-semibold transition-all hover:brightness-95"
            >
              Save Item
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// نافذة تعديل اسم الكاتيجوري
function EditCategoryModal({
  initialName = "",
  onSave,
  onClose,
}: {
  initialName?: string;
  onSave: (name: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initialName);
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-xs shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-base">Edit Category Name</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X size={18} />
          </button>
        </div>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm mb-4 focus:outline-none focus:border-[#bdff00]"
          placeholder="e.g. Appetizers, Mains..."
        />
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (name.trim()) {
                onSave(name.trim());
                onClose();
              }
            }}
            className="flex-1 py-2 bg-[#bdff00] rounded-lg text-sm font-semibold hover:brightness-95 transition-all"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export function RestaurantInfo() {
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [location, setLocation] = useState("");
  const [menuCategories, setMenuCategories] = useState<MenuCategory[]>([]);
  const [galleryPhotos, setGalleryPhotos] = useState<string[]>([]);
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [selectedAudiences, setSelectedAudiences] = useState<string[]>([]);
  const [hasDressCode, setHasDressCode] = useState(false);
  const [selectedDressCodes, setSelectedDressCodes] = useState<string[]>([]);

  // Weekly Working Hours
  const [defaultOpenTime, setDefaultOpenTime] = useState("10:00");
  const [defaultCloseTime, setDefaultCloseTime] = useState("23:00");
  const [dayExceptions, setDayExceptions] = useState<DayException[]>([
    {
      id: "exc_fri",
      day: "Friday",
      isClosed: false,
      openTime: "13:00",
      closeTime: "01:00",
    },
  ]);

  // Venue Zones (Owner Managed)
  const [zones, setZones] = useState<VenueZone[]>([
    {
      id: "z_1",
      name: "Main Dining Hall",
      description: "Spacious central area with live open kitchen view and elegant lighting.",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80",
    },
    {
      id: "z_2",
      name: "Outdoor Terrace",
      description: "Open-air scenic seating area with green plants and romantic ambient lighting.",
      image: "https://platform.boston.eater.com/wp-content/uploads/sites/4/chorus/uploads/chorus_asset/file/10764283/Oleana_Patio__1_.0.0.0.jpg?quality=90&strip=all&crop=16.666666666667,0,66.666666666667,100",
    },
  ]);
  const [showAddZoneModal, setShowAddZoneModal] = useState(false);
  const [editingZone, setEditingZone] = useState<VenueZone | null>(null);

  const [facilities, setFacilities] = useState<FacilitySchedule[]>(
    defaultFacilities.map((f) => ({ name: f, days: [] })),
  );
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [schedulingFacility, setSchedulingFacility] =
    useState<FacilitySchedule | null>(null);

  // إدارة الحالات للتعديل والحذف
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null);
  const [addingItemToCategory, setAddingItemToCategory] = useState<string | null>(null);
  const [editingItemData, setEditingItemData] = useState<{
    categoryId: string;
    item: MenuItem;
  } | null>(null);

  // حالة فتح نافذة الجدول اليدوي
  const [showQuickTable, setShowQuickTable] = useState(false);

  // حالة محاكاة المسح التلقائي للـ Drop Zone
  const [isScanning, setIsScanning] = useState(false);

  const [savedBanner, setSavedBanner] = useState(false);

  // العمليات على الزونز (CRUD)
  const addZone = (zone: Omit<VenueZone, "id">) => {
    setZones((prev) => [
      ...prev,
      { ...zone, id: Date.now().toString() },
    ]);
  };

  const updateZone = (id: string, updated: Omit<VenueZone, "id">) => {
    setZones((prev) =>
      prev.map((z) => (z.id === id ? { ...updated, id } : z)),
    );
  };

  const removeZone = (id: string) => {
    setZones((prev) => prev.filter((z) => z.id !== id));
  };

  // عمليات ساعات الدوام والاستثناءات
  const addDayException = () => {
    const existingDays = dayExceptions.map((e) => e.day);
    const availableDay =
      ALL_WEEK_DAYS.find((d) => !existingDays.includes(d)) || "Friday";

    setDayExceptions((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        day: availableDay,
        isClosed: false,
        openTime: "12:00",
        closeTime: "00:00",
      },
    ]);
  };

  const updateDayException = (
    id: string,
    field: keyof DayException,
    val: any,
  ) => {
    setDayExceptions((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: val } : e)),
    );
  };

  const removeDayException = (id: string) => {
    setDayExceptions((prev) => prev.filter((e) => e.id !== id));
  };

  const toggleFacility = (name: string) => {
    setSelectedFacilities((prev) =>
      prev.includes(name) ? prev.filter((f) => f !== name) : [...prev, name],
    );
  };

  const toggleTag = (
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    value: string,
  ) => {
    setList((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value],
    );
  };

  const addFacility = () => {
    const newName = window.prompt("Enter facility name:");
    if (newName?.trim()) {
      const f: FacilitySchedule = {
        name: newName.trim(),
        days: [],
      };
      setFacilities((prev) => [...prev, f]);
      setSelectedFacilities((prev) => [...prev, f.name]);
    }
  };

  const getFacilitySchedule = (name: string) =>
    facilities.find((f) => f.name === name);

  const saveFacilityDays = (facilityName: string, days: string[]) => {
    setFacilities((prev) =>
      prev.map((f) => (f.name === facilityName ? { ...f, days } : f)),
    );
  };

  // العمليات على التصنيفات (CRUD)
  const updateCategory = (categoryId: string, newName: string) => {
    setMenuCategories((prev) =>
      prev.map((cat) => (cat.id === categoryId ? { ...cat, name: newName } : cat)),
    );
  };

  const removeCategory = (categoryId: string) => {
    setMenuCategories((prev) => prev.filter((cat) => cat.id !== categoryId));
  };

  // العمليات على الأصناف (CRUD)
  const addMenuItem = (categoryId: string, item: Omit<MenuItem, "id">) => {
    setMenuCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              items: [...cat.items, { ...item, id: Date.now().toString() }],
            }
          : cat,
      ),
    );
  };

  const updateMenuItem = (
    categoryId: string,
    itemId: string,
    updated: Omit<MenuItem, "id">,
  ) => {
    setMenuCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              items: cat.items.map((i) =>
                i.id === itemId ? { ...updated, id: itemId } : i,
              ),
            }
          : cat,
      ),
    );
  };

  const removeMenuItem = (categoryId: string, itemId: string) => {
    setMenuCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              items: cat.items.filter((i) => i.id !== itemId),
            }
          : cat,
      ),
    );
  };

  // محاكاة سحب وإفلات الـ PDF أو الصور
  const handleSimulateDropScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setMenuCategories(AUTO_SCANNED_MENU);
      setIsScanning(false);
    }, 1800);
  };

  // معالجة البيانات القادمة من جدول الإدخال اليدوي السريع
  const handleSaveQuickRows = (rows: QuickRow[]) => {
    setMenuCategories((prev) => {
      const updated = [...prev];

      rows.forEach((row) => {
        const catName = row.category.trim() || "General";
        let targetCat = updated.find(
          (c) => c.name.toLowerCase() === catName.toLowerCase(),
        );

        if (!targetCat) {
          targetCat = {
            id: Date.now().toString() + Math.random().toString(36).substring(2, 6),
            name: catName,
            items: [],
          };
          updated.push(targetCat);
        }

        const finalImage = row.image.trim() || matchCuratedImage(row.name);

        targetCat.items.push({
          id: Date.now().toString() + Math.random().toString(36).substring(2, 6),
          name: row.name.trim(),
          price: row.price.trim(),
          description: row.description.trim(),
          image: finalImage,
        });
      });

      return updated;
    });
  };

  const handleSave = () => {
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const ChipList = ({
    items,
    selected,
    onToggle,
  }: {
    items: string[];
    selected: string[];
    onToggle: (v: string) => void;
  }) => (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <button
          key={item}
          onClick={() => onToggle(item)}
          className={`px-3 py-1.5 rounded-full text-sm border-2 transition-all font-medium ${
            selected.includes(item)
              ? "bg-[#bdff00] border-[#bdff00] text-[#1a1a1a]"
              : "border-gray-200 text-gray-500 hover:border-gray-300 bg-white"
          }`}
        >
          {item}
        </button>
      ))}
    </div>
  );

  return (
    <div className="p-6 max-w-5xl mx-auto pb-20">
      {savedBanner && (
        <div className="fixed top-4 right-4 bg-[#bdff00] text-[#1a1a1a] px-5 py-3 rounded-xl shadow-lg font-semibold z-50 flex items-center gap-2">
          <Check size={18} /> Changes saved successfully
        </div>
      )}

      <h1 className="mb-6">Venue Profile</h1>

      <div className="space-y-4">
        {/* Basic Info */}
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
          <h2 className="text-base font-semibold border-b border-gray-100 pb-3">
            Basic Information *
          </h2>
          <div>
            <label className="block mb-1.5 text-sm font-medium">
              Restaurant Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
              placeholder="Enter restaurant name"
            />
          </div>
          <div>
            <label className="block mb-1.5 text-sm font-medium">
              About *
            </label>
            <textarea
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-white text-sm min-h-[100px] focus:outline-none focus:border-[#bdff00]"
              placeholder="Tell us about your restaurant..."
            />
          </div>
          <div>
            <label className="block mb-1.5 text-sm font-medium">
              Location (Google Maps Link) *
            </label>
            <input
              type="url"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
              placeholder="https://maps.google.com/..."
            />
          </div>
        </div>

        {/* Venue media and working hours */}
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-5">
          <h2 className="text-base font-semibold border-b border-gray-100 pb-3">
            Venue photos & working hours
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            <label className="text-sm font-medium">
              List card head photo
              <input
                type="url"
                className="w-full mt-2 px-3 py-2.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
                placeholder="Paste image URL"
              />
            </label>
            <label className="text-sm font-medium">
              Main page media
              <select className="w-full mt-2 px-3 py-2.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:border-[#bdff00]">
                <option>Same as head photo</option>
                <option>Use a different photo</option>
                <option>Use a video</option>
              </select>
            </label>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <label className="text-sm font-medium">
              Main photo / video URL
              <input
                type="url"
                className="w-full mt-2 px-3 py-2.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
                placeholder="Optional media URL"
              />
            </label>
            <label className="text-sm font-medium">
              Media type
              <select className="w-full mt-2 px-3 py-2.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:border-[#bdff00]">
                <option>Photo</option>
                <option>Video</option>
              </select>
            </label>
          </div>

          {/* Working Hours with "Except on" Flow */}
          <div className="pt-2 border-t border-gray-100 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                <Clock size={16} className="text-[#00aaff]" />
                Weekly Working Hours
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Set standard operating hours, then add exceptions for different days or closures.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-gray-700 block">
                  Every Day (Default)
                </span>
                <span className="text-[11px] text-gray-400">
                  Applies to all days unless customized below
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={defaultOpenTime}
                  onChange={(e) => setDefaultOpenTime(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-semibold focus:outline-none focus:border-[#bdff00]"
                />
                <span className="text-gray-400 text-xs">to</span>
                <input
                  type="time"
                  value={defaultCloseTime}
                  onChange={(e) => setDefaultCloseTime(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-semibold focus:outline-none focus:border-[#bdff00]"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Except on ({dayExceptions.length})
                </span>
                <button
                  type="button"
                  onClick={addDayException}
                  disabled={dayExceptions.length >= 7}
                  className="text-xs font-medium text-[#1a1a1a] bg-[#bdff00] hover:brightness-95 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 disabled:opacity-50"
                >
                  <Plus size={13} /> Add Day Exception
                </button>
              </div>

              {dayExceptions.map((exc) => (
                <div
                  key={exc.id}
                  className="p-3 bg-white border border-gray-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs hover:border-gray-300 transition-colors"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <select
                      value={exc.day}
                      onChange={(e) =>
                        updateDayException(exc.id, "day", e.target.value)
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-xs font-semibold focus:outline-none focus:border-[#bdff00]"
                    >
                      {ALL_WEEK_DAYS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>

                    <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer ml-1 select-none">
                      <input
                        type="checkbox"
                        checked={exc.isClosed}
                        onChange={(e) =>
                          updateDayException(exc.id, "isClosed", e.target.checked)
                        }
                        className="rounded border-gray-300 text-[#1a1a1a] focus:ring-0"
                      />
                      Closed all day
                    </label>
                  </div>

                  <div className="flex items-center gap-2 justify-end">
                    {!exc.isClosed ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="time"
                          value={exc.openTime}
                          onChange={(e) =>
                            updateDayException(exc.id, "openTime", e.target.value)
                          }
                          className="px-2 py-1 rounded-md border border-gray-200 text-xs font-medium focus:outline-none focus:border-[#bdff00]"
                        />
                        <span className="text-gray-400 text-xs">–</span>
                        <input
                          type="time"
                          value={exc.closeTime}
                          onChange={(e) =>
                            updateDayException(exc.id, "closeTime", e.target.value)
                          }
                          className="px-2 py-1 rounded-md border border-gray-200 text-xs font-medium focus:outline-none focus:border-[#bdff00]"
                        />
                      </div>
                    ) : (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-red-50 text-red-600">
                        Closed
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => removeDayException(exc.id)}
                      className="p-1 text-gray-300 hover:text-red-500 rounded transition-colors ml-1"
                      title="Remove exception"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}

              {dayExceptions.length === 0 && (
                <p className="text-xs text-gray-400 py-1 italic">
                  No exceptions added. Restaurant operates under standard daily hours every day.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Venue Vibe */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-base font-semibold border-b border-gray-100 pb-3 mb-4">
            Venue Vibe *
          </h2>
          <ChipList
            items={venueVibes}
            selected={selectedVibes}
            onToggle={(v) => toggleTag(selectedVibes, setSelectedVibes, v)}
          />
        </div>

        {/* Cuisine */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-base font-semibold border-b border-gray-100 pb-3 mb-4">
            Cuisine Type *
          </h2>
          <ChipList
            items={cuisineTypes}
            selected={selectedCuisines}
            onToggle={(v) => toggleTag(selectedCuisines, setSelectedCuisines, v)}
          />
        </div>

        {/* Audience */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-base font-semibold border-b border-gray-100 pb-3 mb-4">
            Audience Type *
          </h2>
          <ChipList
            items={audienceTypes}
            selected={selectedAudiences}
            onToggle={(v) => toggleTag(selectedAudiences, setSelectedAudiences, v)}
          />
        </div>

        {/* Best for */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-base font-semibold border-b border-gray-100 pb-3 mb-4">Best for</h2>
          <ChipList
            items={["Dates","Breakfast","Lunch","Chill","Business","Celebrations","Family gatherings","Friends","Solo dining","Late night"]}
            selected={[]}
            onToggle={()=>{}}
          />
          <p className="text-xs text-slate-400 mt-2">Demo selection list</p>
        </div>

        {/* Dress Code */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-base font-semibold border-b border-gray-100 pb-3 mb-4">
            Dress Code *
          </h2>
          <div className="flex gap-3 mb-4">
            <button
              onClick={() => setHasDressCode(true)}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${hasDressCode ? "bg-[#bdff00]" : "bg-gray-100 hover:bg-gray-200"}`}
            >
              Yes
            </button>
            <button
              onClick={() => {
                setHasDressCode(false);
                setSelectedDressCodes([]);
              }}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${!hasDressCode ? "bg-[#bdff00]" : "bg-gray-100 hover:bg-gray-200"}`}
            >
              No
            </button>
          </div>
          {hasDressCode && (
            <ChipList
              items={dressCodeOptions}
              selected={selectedDressCodes}
              onToggle={(v) =>
                toggleTag(selectedDressCodes, setSelectedDressCodes, v)
              }
            />
          )}
        </div>

        {/* View */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-base font-semibold border-b border-gray-100 pb-3 mb-4">View</h2>
          <div className="flex gap-3 mb-3">
            <label className="flex gap-2 items-center"><input type="radio" name="has-view"/> Yes</label>
            <label className="flex gap-2 items-center"><input type="radio" name="has-view" defaultChecked/> No</label>
          </div>
          <ChipList
            items={["Nature","Mountains","City","Sea","Garden","Landmark","Night lights"]}
            selected={[]}
            onToggle={()=>{}}
          />
        </div>

        {/* Facilities with Day Scheduling */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-4">
            <div>
              <h2 className="text-base font-semibold">Facilities *</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Click the calendar icon on a selected facility to set specific days
              </p>
            </div>
            <button
              onClick={addFacility}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-dashed border-gray-300 hover:border-[#bdff00] text-sm text-gray-500 hover:text-gray-800 transition-colors"
            >
              <Plus size={15} /> Add
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {facilities.map((fac) => {
              const isSelected = selectedFacilities.includes(fac.name);
              const hasSchedule = fac.days.length > 0;

              return (
                <div
                  key={fac.name}
                  className={`flex items-center gap-1 rounded-full border-2 transition-all ${
                    isSelected ? "bg-[#bdff00] border-[#bdff00]" : "border-gray-200 bg-white"
                  }`}
                >
                  <button
                    onClick={() => toggleFacility(fac.name)}
                    className="pl-3 pr-2 py-1.5 text-sm font-medium"
                  >
                    {fac.name}
                  </button>
                  {isSelected && (
                    <button
                      onClick={() => setSchedulingFacility(fac)}
                      title="Set specific days"
                      className="pr-2 py-1 rounded-full hover:bg-black/10 transition-colors"
                    >
                      <Calendar
                        size={13}
                        className={hasSchedule ? "text-[#1a1a1a]" : "text-gray-600"}
                      />
                    </button>
                  )}
                  {isSelected && hasSchedule && (
                    <span className="text-[10px] font-semibold bg-black/10 rounded-full px-2 py-0.5 mr-1.5">
                      {fac.days.join(", ")}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Schedule preview for B2C */}
          {selectedFacilities.some(
            (n) => (getFacilitySchedule(n)?.days.length ?? 0) > 0,
          ) && (
            <div className="mt-4 p-3 bg-[#F9FFF0] rounded-xl border border-[#bdff00]/30">
              <p className="text-xs font-semibold text-gray-600 mb-2">
                What users will see on your Tawelti profile:
              </p>
              <div className="space-y-1">
                {selectedFacilities
                  .filter((n) => (getFacilitySchedule(n)?.days.length ?? 0) > 0)
                  .map((n) => {
                    const sched = getFacilitySchedule(n)!;
                    return (
                      <div key={n} className="flex items-center gap-2 text-xs">
                        <span className="text-gray-700 font-medium">{n}:</span>
                        <span className="text-[#00aaff]">
                          Available on {sched.days.map((d) => DAY_FULL[d]).join(", ")}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>

        {/* Photos Gallery */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-base font-semibold border-b border-gray-100 pb-3 mb-4">
            Photos Gallery *
          </h2>
          <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
            {galleryPhotos.map((photo, i) => (
              <div
                key={i}
                className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden group"
              >
                <img
                  src={photo}
                  alt={`Gallery ${i + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() =>
                    setGalleryPhotos((prev) => prev.filter((_, idx) => idx !== i))
                  }
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            <button
              onClick={() => {
                const url = window.prompt("Enter image URL:");
                if (url) setGalleryPhotos((prev) => [...prev, url]);
              }}
              className="aspect-square border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center hover:border-[#bdff00] transition-colors"
            >
              <Upload size={24} className="text-gray-300 mb-1" />
              <span className="text-xs text-gray-400">Upload</span>
            </button>
          </div>
        </div>

        {/* Dining Zones Section (Managed by Restaurant Owner) */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-4">
            <div>
              <h2 className="text-base font-semibold flex items-center gap-2">
                <Layers size={17} className="text-[#00aaff]" />
                Dining Zones
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Define your restaurant seating areas, add a zone photo, and set a brief atmosphere description.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddZoneModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#bdff00] text-[#1a1a1a] text-xs font-semibold hover:brightness-95 transition-all shadow-sm"
            >
              <Plus size={14} /> Add Zone
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {zones.map((zone) => (
              <div
                key={zone.id}
                className="bg-white rounded-xl border border-gray-200/90 overflow-hidden shadow-2xs hover:shadow-sm transition-all flex flex-col"
              >
                <div className="relative aspect-video bg-gray-100 overflow-hidden">
                  <img
                    src={zone.image}
                    alt={zone.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-black/40 backdrop-blur-xs p-1 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setEditingZone(zone)}
                      className="p-1 rounded text-white hover:bg-white/20 transition-colors"
                      title="Edit zone"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeZone(zone.id)}
                      className="p-1 rounded text-white hover:bg-red-500 transition-colors"
                      title="Delete zone"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-semibold text-sm text-gray-800">
                      {zone.name}
                    </h3>
                    {zone.description ? (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                        {zone.description}
                      </p>
                    ) : (
                      <p className="text-xs text-gray-400 italic mt-1">
                        No description provided
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {zones.length === 0 && (
            <div className="p-6 bg-gray-50 rounded-xl text-center text-gray-400 text-xs border border-dashed border-gray-200">
              No zones created yet. Click "+ Add Zone" to define areas like Indoor, Terrace, or VIP.
            </div>
          )}
        </div>

        {/* Tawelti-filled sections (Strictly Menu) */}
        <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#00aaff]" />
            <p className="text-xs text-slate-500">Only the menu section below is managed by Tawelti.</p>
          </div>

          {/* Menu Section */}
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-semibold flex items-center gap-2">
                  Menu
                  <span className="text-[11px] font-normal px-2.5 py-0.5 rounded-full bg-[#bdff00] text-[#1a1a1a] font-medium">
                    Fast Setup
                  </span>
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                  Menu content is managed by Tawelti. Drop menu files or use the quick manual spreadsheet editor.
                </p>
              </div>

              {/* Action: Manual Quick Spreadsheet */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowQuickTable(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#bdff00] text-[#1a1a1a] text-xs font-semibold hover:brightness-95 transition-all shadow-sm"
                  title="Open fast spreadsheet table to enter items manually in bulk"
                >
                  <Table size={15} /> Manual Quick Spreadsheet
                </button>
              </div>
            </div>

            {/* Drop Zone: Menu PDF or Folder of Images */}
            <div
              onClick={handleSimulateDropScan}
              className={`mb-5 p-6 rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center ${
                isScanning
                  ? "bg-white border-[#bdff00] shadow-sm"
                  : "bg-gray-50 border-gray-300 hover:border-[#bdff00] hover:bg-white"
              }`}
            >
              {isScanning ? (
                <div className="flex flex-col items-center py-2">
                  <Loader2 size={26} className="animate-spin text-[#1a1a1a] mb-2" />
                  <p className="text-sm font-semibold text-gray-800">
                    Scanning Menu & Auto-matching Categories & Photos...
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Restructuring physical pages into interactive digital items.
                  </p>
                </div>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-full bg-white border border-gray-200 flex items-center justify-center mb-2 shadow-sm text-gray-700">
                    <FileText size={22} />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-800">
                    Drop your Menu (PDF or Folder of Images) here
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 max-w-sm">
                    Drag & drop files or click to scan automatically. Items, prices & photos will be populated instantly.
                  </p>
                  <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-[11px] font-medium text-gray-700 shadow-2xs">
                    <Sparkles size={12} className="text-[#1a1a1a]" />
                    Auto Scan & Structure
                  </div>
                </>
              )}
            </div>

            {/* Categories & Items List */}
            {menuCategories.map((cat) => (
              <div key={cat.id} className="mb-4 bg-gray-50 rounded-xl p-4 border border-gray-100">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm text-gray-800">{cat.name}</h3>
                    <span className="text-[11px] text-gray-400 font-medium">
                      ({cat.items.length} {cat.items.length === 1 ? "item" : "items"})
                    </span>
                    <button
                      onClick={() => setEditingCategory(cat)}
                      className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded transition-colors ml-1"
                      title="Edit Category Name"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      onClick={() => removeCategory(cat.id)}
                      className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="Delete Category"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <button
                    onClick={() => setAddingItemToCategory(cat.id)}
                    className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: "#00aaff" }}
                  >
                    <Plus size={13} /> Add Item
                  </button>
                </div>

                <div className="space-y-2">
                  {cat.items.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white p-3 rounded-lg flex items-center gap-3 group border border-gray-100 hover:border-gray-200 transition-all shadow-sm"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-14 h-14 rounded-lg object-cover flex-shrink-0 border border-gray-100"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0 text-gray-400 text-xs">
                          <ImageIcon size={18} />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-800">{item.name}</p>
                        {item.description && (
                          <p className="text-xs text-gray-500 truncate max-w-md">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className="font-bold text-sm px-2.5 py-1 rounded-md bg-[#00aaff]/10 mr-1"
                          style={{ color: "#00aaff" }}
                        >
                          {item.price} JOD
                        </span>

                        <button
                          onClick={() => setEditingItemData({ categoryId: cat.id, item })}
                          className="text-gray-400 hover:text-gray-800 hover:bg-gray-100 p-1.5 rounded-md transition-colors"
                          title="Edit Item"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => removeMenuItem(cat.id, item.id)}
                          className="text-gray-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-md transition-colors"
                          title="Delete Item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}

                  {cat.items.length === 0 && (
                    <p className="text-xs text-gray-400 text-center py-2">
                      No items in this category yet
                    </p>
                  )}
                </div>
              </div>
            ))}

            {/* Empty State */}
            {menuCategories.length === 0 && !isScanning && (
              <div className="p-6 bg-gray-50 rounded-xl text-center text-gray-400 text-sm">
                No menu categories loaded yet. Drop your menu files above or click{" "}
                <button
                  onClick={() => setShowQuickTable(true)}
                  className="font-semibold text-gray-700 underline underline-offset-2 hover:text-black ml-1"
                >
                  Manual Quick Spreadsheet
                </button>
                .
              </div>
            )}

            {menuCategories.length > 0 && !isScanning && (
              <div className="flex justify-end mt-2">
                <button
                  type="button"
                  onClick={() => setMenuCategories([])}
                  className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                >
                  Clear Menu
                </button>
              </div>
            )}
          </section>

          {/* Offers */}
          <section>
            <h2 className="text-base font-semibold mb-3">
              Offers
            </h2>
            <div className="p-4 bg-gray-50 rounded-xl text-center text-gray-400 text-sm">
              Manage active offers in the{" "}
              <a
                href="/dashboard/promotions"
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState({}, "", "/dashboard/promotions");
                  window.dispatchEvent(new PopStateEvent("popstate"));
                }}
                className="font-medium text-[#00aaff] underline"
              >
                Promotions
              </a>{" "}
              section
            </div>
          </section>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleSave}
            className="px-8 py-3 rounded-xl bg-[#bdff00] font-semibold text-sm shadow-sm hover:shadow-md transition-all"
          >
            Save Changes
          </button>
        </div>
      </div>

      {/* Facilities Schedule Modal */}
      {schedulingFacility && (
        <DaySchedulerModal
          facility={schedulingFacility}
          onSave={(days) => saveFacilityDays(schedulingFacility.name, days)}
          onClose={() => setSchedulingFacility(null)}
        />
      )}

      {/* Zone Modal (Add) */}
      {showAddZoneModal && (
        <ZoneModal
          title="Add New Zone"
          onSave={addZone}
          onClose={() => setShowAddZoneModal(false)}
        />
      )}

      {/* Zone Modal (Edit) */}
      {editingZone && (
        <ZoneModal
          title="Edit Zone"
          initialData={editingZone}
          onSave={(updated) => updateZone(editingZone.id, updated)}
          onClose={() => setEditingZone(null)}
        />
      )}

      {/* Quick Spreadsheet Table Modal (Manual Entry) */}
      {showQuickTable && (
        <QuickTableEditorModal
          existingCategories={menuCategories.map((c) => c.name)}
          onSaveRows={handleSaveQuickRows}
          onClose={() => setShowQuickTable(false)}
        />
      )}

      {/* Edit Category Modal */}
      {editingCategory && (
        <EditCategoryModal
          initialName={editingCategory.name}
          onSave={(newName) => updateCategory(editingCategory.id, newName)}
          onClose={() => setEditingCategory(null)}
        />
      )}

      {/* Add Item Modal */}
      {addingItemToCategory && (
        <MenuItemModal
          title="Add Menu Item"
          onSave={(item) => addMenuItem(addingItemToCategory, item)}
          onClose={() => setAddingItemToCategory(null)}
        />
      )}

      {/* Edit Item Modal */}
      {editingItemData && (
        <MenuItemModal
          title="Edit Menu Item"
          initialData={editingItemData.item}
          onSave={(updated) =>
            updateMenuItem(editingItemData.categoryId, editingItemData.item.id, updated)
          }
          onClose={() => setEditingItemData(null)}
        />
      )}
    </div>
  );
}