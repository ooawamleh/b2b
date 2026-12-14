import { useState, useMemo, useEffect } from "react";
import { INITIAL_ZUWADEH_MENU } from "../../data/zuwwadehMenu";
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
  Eye,
  Smartphone,
  MapPin,
  ShoppingBag,
  AlertTriangle,
} from "lucide-react";

// ============================================================================
// 1. Identity & Style (هوية المكان)
// ============================================================================
export const VENUE_CATEGORIES = [
  "Luxury Dining",
  "Fast & Casual",
  "Tourism Restaurant",
  "Café",
  "Coffee House",
  "Bakery & Brunch",
  "Dessert Shop",
  "Burgers & Street Food",
  "Lounges & Bars",
  "Nightclubs",
  "Malls & Villages",
] as const;

export const MALL_SUB_CATEGORIES = VENUE_CATEGORIES.filter(
  (c) => c !== "Malls & Villages"
);

// Optional - Max 2 selections
export const DECOR_THEMES = [
  "Modern & Sleek",
  "Bohemian & Greenery",
  "Oriental & Heritage",
  "Industrial & Loft",
  "Classic & Luxury",
  "Minimalist",
  "Vintage & Retro",
] as const;

export const PRICE_TIERS = [
  { value: "$", label: "$ · Budget", range: "1 – 10 JOD / person" },
  { value: "$$", label: "$$ · Mid-Range", range: "10 – 20 JOD / person" },
  { value: "$$$", label: "$$$ · Luxury/Upscale", range: "20 – 50 JOD / person" },
  { value: "$$$$", label: "$$$$ · Fine Dining", range: "50+ JOD / person" },
] as const;

export const CUISINE_TYPES = [
  "Jordanian/Palestinian",
  "Lebanese",
  "Syrian",
  "Egyptian",
  "Moroccan",
  "BBQ & Grills",
  "Turkish",
  "Italian",
  "Mediterranean",
  "American",
  "Asian",
  "Japanese/ Sushi",
  "Spanish",
  "Brazilian",
  "French",
  "Indian",
  "Mexican",
  "Seafood",
  "Steakhouse",
  "International",
  "Vegetarian / Vegan",
] as const;

// ============================================================================
// 2. Vibe & Occasion (الأجواء والمناسبة)
// ============================================================================
export const VENUE_VIBES = [
  "Cozy",
  "Laid-back",
  "Quiet & Peaceful",
  "Lively & Energetic",
  "Romantic",
  "Family-Friendly",
  "Trendy",
  "Elegant",
] as const;

export const SUITABLE_FOR = [
  "Breakfast & Brunch",
  "Lunch",
  "Dinner",
  "Late Night",
  "Coffee & Quick Bite",
  "Work & Study",
  "Business Meetings",
  "Birthdays & Celebrations",
] as const;

export const AUDIENCE_TYPES = [
  "Families",
  "Couples",
  "Groups & Friends",
  "Young Adults",
  "Solo Diners",
  "Tourists",
] as const;

// ============================================================================
// 3. Policies & Amenities (السياسات والمرافق)
// ============================================================================
export const VENUE_FEATURES_TOGGLES = [
  { key: "scenic_view", label: "Scenic View" },
  { key: "outdoor_seating", label: "Outdoor Seating" },
  { key: "rooftop", label: "Rooftop" },
  { key: "shisha_available", label: "Shisha / Argileh Available" },
  { key: "serves_alcohol", label: "Serves Alcohol" },
  { key: "couples_mixed_only", label: "Couples & Mixed Groups Only" },
] as const;

const FEATURE_LABELS: Record<string, string> = {
  scenic_view: "Scenic View",
  outdoor_seating: "Outdoor Seating",
  rooftop: "Rooftop",
  shisha_available: "Shisha / Argileh",
  serves_alcohol: "Serves Alcohol",
  couples_mixed_only: "Couples & Mixed Only",
};

export const DRESS_CODES = [
  "Business Casual",
  "Smart Casual",
  "Semi-Formal",
  "Formal",
  "No Sneakers",
  "No Shorts",
  "Jacket Required",
  "Tie Required",
] as const;

export const VENUE_AMENITIES = [
  // Entertainment & Social
  "Live Music",
  "Live Sports / Big Screens",
  "Board Games",
  "Video Games / Gaming",
  // Comfort & Family
  "Kids Area",
  "Private Dining",
  "Prayer Room",
  "WiFi",
  "Air Conditioning",
  "Wheelchair Accessible",
  // Parking & Services
  "Free Parking",
  "Valet Parking",
] as const;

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
  totalTables: number;
  totalSeats: number;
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

const AUTO_SCANNED_MENU: MenuCategory[] = INITIAL_ZUWADEH_MENU.map((group) => ({
  id: group.id,
  name: `${group.titleEn} (${group.titleAr})`,
  items: group.items.map((item) => ({
    id: item.id,
    name: `${item.nameEn} — ${item.nameAr}`,
    price: item.price.toFixed(3),
    description: item.description,
    image: item.image,
  })),
}));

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
              Select days this amenity is available. Leave all unchecked for every day.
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
  const [totalTables, setTotalTables] = useState(initialData?.totalTables || 10);
  const [totalSeats, setTotalSeats] = useState(initialData?.totalSeats || 40);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      name: name.trim(),
      description: description.trim(),
      totalTables: Number(totalTables) || 1,
      totalSeats: Number(totalSeats) || 1,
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1 font-medium">Total Tables *</label>
              <input
                type="number"
                min={1}
                value={totalTables}
                onChange={(e) => setTotalTables(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm font-semibold focus:outline-none focus:border-[#bdff00]"
                required
              />
            </div>
            <div>
              <label className="block text-sm mb-1 font-medium">Total Guests (Seats) *</label>
              <input
                type="number"
                min={1}
                value={totalSeats}
                onChange={(e) => setTotalSeats(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm font-semibold focus:outline-none focus:border-[#bdff00]"
                required
              />
            </div>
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
  const [knownLocationName, setKnownLocationName] = useState("");
  const [menuCategories, setMenuCategories] = useState<MenuCategory[]>([]);
  const [galleryPhotos, setGalleryPhotos] = useState<string[]>([]);
  // List card head photo & Main page media (File Upload)
  const [cardHeadPhoto, setCardHeadPhoto] = useState<string>("");
  const [mainMediaMode, setMainMediaMode] = useState<"same" | "different_photo" | "video">("same");
  const [mainPageMediaUrl, setMainPageMediaUrl] = useState<string>("");

  const handleLocalFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    onSuccess: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    onSuccess(objectUrl);
  };
  // 1. Identity & Style
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["Luxury Dining"]);
  const [selectedMallSubCategories, setSelectedMallSubCategories] = useState<string[]>([]);
  const [selectedDecorThemes, setSelectedDecorThemes] = useState<string[]>([]);
  const [priceTierIndex, setPriceTierIndex] = useState<number>(1);
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);

  // 2. Vibe & Occasion
  const [allVibes, setAllVibes] = useState<string[]>([...VENUE_VIBES]);
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);
  const [customVibe, setCustomVibe] = useState("");
  const [selectedSuitableFor, setSelectedSuitableFor] = useState<string[]>([]);
  const [selectedAudiences, setSelectedAudiences] = useState<string[]>([]);

  // 3. Policies & Features Toggles
  const [features, setFeatures] = useState<Record<string, boolean>>({
    scenic_view: true,
    outdoor_seating: true,
    rooftop: false,
    shisha_available: false,
    serves_alcohol: false,
    couples_mixed_only: false,
  });

  const [hasDressCode, setHasDressCode] = useState(false);
  const [selectedDressCodes, setSelectedDressCodes] = useState<string[]>([]);

  // 4. Amenities (VENUE_AMENITIES with Day Scheduler)
  const [amenitiesList, setAmenitiesList] = useState<FacilitySchedule[]>(
    VENUE_AMENITIES.map((f) => ({ name: f, days: [] })),
  );
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(["Valet Parking", "Live Music"]);
  const [schedulingFacility, setSchedulingFacility] =
    useState<FacilitySchedule | null>(null);

  // 5. Pre-ordering Toggle (مفعّل تلقائياً) + نافذة التحذير الإجبارية عند الإلغاء
  const [isPreorderEnabled, setIsPreorderEnabled] = useState(true);
  const [showPreorderWarningModal, setShowPreorderWarningModal] = useState(false);

  // 6. Dynamic Pool لـ Top 3 Highlights من كل اختيارات المطعم بالأعلى
  const [topHighlights, setTopHighlights] = useState<string[]>([]);
  const [showUserPreview, setShowUserPreview] = useState(false);

const availableHighlights = useMemo(() => {
    const activeFeatures = Object.entries(features)
      .filter(([_, isEnabled]) => isEnabled)
      .map(([key]) => FEATURE_LABELS[key])
      .filter(Boolean);

    return Array.from(
      new Set([
        ...selectedCategories,
        ...selectedMallSubCategories,
        ...selectedSuitableFor,
        ...selectedAudiences,
        ...(hasDressCode ? selectedDressCodes : []),
        ...activeFeatures,
        ...selectedAmenities,
      ])
    );
  }, [
    selectedCategories,
    selectedMallSubCategories,
    selectedSuitableFor,
    selectedAudiences,
    hasDressCode,
    selectedDressCodes,
    features,
    selectedAmenities,
  ]);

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

  const [zones, setZones] = useState<VenueZone[]>([
    {
      id: "z_1",
      name: "Main Dining Hall",
      description: "Spacious central area with live open kitchen view and elegant lighting.",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80",
      totalTables: 14,
      totalSeats: 50,
    },
    {
      id: "z_2",
      name: "Outdoor Terrace",
      description: "Open-air scenic seating area with green plants and romantic ambient lighting.",
      image: "https://platform.boston.eater.com/wp-content/uploads/sites/4/chorus/uploads/chorus_asset/file/10764283/Oleana_Patio__1_.0.0.0.jpg?quality=90&strip=all&crop=16.666666666667,0,66.666666666667,100",
      totalTables: 10,
      totalSeats: 40,
    },
  ]);
  const [showAddZoneModal, setShowAddZoneModal] = useState(false);
  const [editingZone, setEditingZone] = useState<VenueZone | null>(null);

  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null);
  const [addingItemToCategory, setAddingItemToCategory] = useState<string | null>(null);
  const [editingItemData, setEditingItemData] = useState<{
    categoryId: string;
    item: MenuItem;
  } | null>(null);

  const [showQuickTable, setShowQuickTable] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const toggleTagWithMax = (
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    value: string,
    max?: number,
  ) => {
    setList((prev) => {
      if (prev.includes(value)) return prev.filter((v) => v !== value);
      if (max !== undefined && prev.length >= max) return prev;
      return [...prev, value];
    });
  };

  const handleTogglePreorder = (checked: boolean) => {
    if (checked) {
      setIsPreorderEnabled(true);
    } else {
      setIsPreorderEnabled(false);
      setShowPreorderWarningModal(true);
    }
  };

  const addZone = (zone: Omit<VenueZone, "id">) => {
    setZones((prev) => [...prev, { ...zone, id: Date.now().toString() }]);
  };

  const updateZone = (id: string, updated: Omit<VenueZone, "id">) => {
    setZones((prev) => prev.map((z) => (z.id === id ? { ...updated, id } : z)));
  };

  const removeZone = (id: string) => {
    setZones((prev) => prev.filter((z) => z.id !== id));
  };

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

  const updateDayException = (id: string, field: keyof DayException, val: any) => {
    setDayExceptions((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: val } : e)),
    );
  };

  const removeDayException = (id: string) => {
    setDayExceptions((prev) => prev.filter((e) => e.id !== id));
  };

  const toggleAmenity = (name: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(name) ? prev.filter((f) => f !== name) : [...prev, name],
    );
  };

  const addCustomAmenity = () => {
    const newName = window.prompt("Enter amenity name:");
    if (newName?.trim()) {
      const f: FacilitySchedule = { name: newName.trim(), days: [] };
      setAmenitiesList((prev) => [...prev, f]);
      setSelectedAmenities((prev) => [...prev, f.name]);
    }
  };

  const saveAmenityDays = (amenityName: string, days: string[]) => {
    setAmenitiesList((prev) =>
      prev.map((f) => (f.name === amenityName ? { ...f, days } : f)),
    );
  };

  const updateCategory = (categoryId: string, newName: string) => {
    setMenuCategories((prev) =>
      prev.map((cat) => (cat.id === categoryId ? { ...cat, name: newName } : cat)),
    );
  };

  const removeCategory = (categoryId: string) => {
    setMenuCategories((prev) => prev.filter((cat) => cat.id !== categoryId));
  };

  const addMenuItem = (categoryId: string, item: Omit<MenuItem, "id">) => {
    setMenuCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? { ...cat, items: [...cat.items, { ...item, id: Date.now().toString() }] }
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
          ? { ...cat, items: cat.items.filter((i) => i.id !== itemId) }
          : cat,
      ),
    );
  };

  const handleSimulateDropScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setMenuCategories(AUTO_SCANNED_MENU);
      setIsScanning(false);
    }, 1800);
  };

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
    max,
  }: {
    items: readonly string[];
    selected: string[];
    onToggle: (v: string) => void;
    max?: number;
  }) => (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => {
        const isSelected = selected.includes(item);
        const isDisabled = !isSelected && max !== undefined && selected.length >= max;
        return (
          <button
            key={item}
            type="button"
            disabled={isDisabled}
            onClick={() => onToggle(item)}
            className={`px-3 py-1.5 rounded-full text-sm border-2 transition-all font-medium ${
              isSelected
                ? "bg-[#bdff00] border-[#bdff00] text-[#1a1a1a]"
                : isDisabled
                ? "border-gray-100 text-gray-300 bg-gray-50 cursor-not-allowed"
                : "border-gray-200 text-gray-500 hover:border-gray-300 bg-white"
            }`}
          >
            {item}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="p-6 max-w-5xl mx-auto pb-20">
      {savedBanner && (
        <div className="fixed top-4 right-4 bg-[#bdff00] text-[#1a1a1a] px-5 py-3 rounded-xl shadow-lg font-semibold z-50 flex items-center gap-2">
          <Check size={18} /> Changes saved successfully
        </div>
      )}

      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h1 className="text-xl font-bold text-[#113e4c]">Venue Profile & Onboarding</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            All selected tags & policies automatically sync to Tawelti user app filters
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowUserPreview(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#075c84] text-white text-xs font-semibold shadow-sm hover:opacity-95 transition"
        >
          <Eye size={15} className="text-[#bdff00]" />
          <span>Preview Listing as User</span>
        </button>
      </div>

      <div className="space-y-4">
        {/* Basic Information */}
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
          <h2 className="text-base font-semibold border-b border-gray-100 pb-3">
            Basic Information *
          </h2>
          <div>
            <label className="block mb-1.5 text-sm font-medium">Restaurant Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
              placeholder="Enter restaurant name"
            />
          </div>
          <div>
            <label className="block mb-1.5 text-sm font-medium">About *</label>
            <textarea
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-white text-sm min-h-[100px] focus:outline-none focus:border-[#bdff00]"
              placeholder="Tell us about your restaurant..."
            />
          </div>
          <div>
            <label className="block mb-1.5 text-sm font-medium">Location (Google Maps Link) *</label>
            <input
              type="url"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
              placeholder="https://maps.google.com/..."
            />
          </div>
          <div>
            <label className="block mb-1.5 text-sm font-medium">
              Known Location / Popular Landmark *
            </label>
            <input
              type="text"
              value={knownLocationName}
              onChange={(e) => setKnownLocationName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
              placeholder="e.g. Dakhliyeh Circle (دوار الداخلية), Abdali Boulevard, Sweifieh..."
            />
            <p className="text-[11px] text-gray-400 mt-1">
              The popular area name guests recognize in Amman (shown alongside your venue).
            </p>
          </div>
        </div>

        {/* 1. Identity & Style */}
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-5">
          <div>
            <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-3">
              <h2 className="text-base font-semibold">Venue Category *</h2>
              <span className="text-xs font-semibold text-[#00aaff]">
                {selectedCategories.length} / 2 max
              </span>
            </div>
            <ChipList
              items={VENUE_CATEGORIES}
              selected={selectedCategories}
              max={2}
              onToggle={(v) => toggleTagWithMax(selectedCategories, setSelectedCategories, v, 2)}
            />

            {selectedCategories.includes("Malls & Villages") && (
              <div className="mt-3 p-4 rounded-xl bg-[#F9FFF0] border border-[#bdff00]/50 space-y-2">
                <p className="text-xs font-semibold text-[#075c84]">
                  Specify sub-categories inside the Mall / Village:
                </p>
                <ChipList
                  items={MALL_SUB_CATEGORIES}
                  selected={selectedMallSubCategories}
                  onToggle={(v) =>
                    toggleTagWithMax(selectedMallSubCategories, setSelectedMallSubCategories, v)
                  }
                />
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-gray-100">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold text-gray-800">Decor Theme (Optional)</h3>
              <span className="text-xs font-semibold text-[#00aaff]">
                {selectedDecorThemes.length} / 2 max
              </span>
            </div>
            <ChipList
              items={DECOR_THEMES}
              selected={selectedDecorThemes}
              max={2}
              onToggle={(v) => toggleTagWithMax(selectedDecorThemes, setSelectedDecorThemes, v, 2)}
            />
          </div>

<div className="pt-3 border-t border-gray-100">
            <label className="block mb-2 text-sm font-semibold text-gray-800">
              Price Range *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {PRICE_TIERS.map((tier, idx) => (
                <button
                  type="button"
                  key={tier.value}
                  onClick={() => setPriceTierIndex(idx)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-semibold border-2 transition-all flex flex-col items-center gap-0.5 ${
                    priceTierIndex === idx
                      ? "bg-[#bdff00] border-[#bdff00] text-[#1a1a1a]"
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}
                >
                  <span>{tier.label}</span>
                  <span className="text-[10px] opacity-75 font-normal">{tier.range}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Venue Media & Weekly Working Hours */}
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-5">
          <h2 className="text-base font-semibold border-b border-gray-100 pb-3">
            Venue photos & working hours
          </h2>

          <div className="grid md:grid-cols-2 gap-5">
            {/* 1. List Card Head Photo Upload */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-800">
                List card head photo *
              </label>
              {cardHeadPhoto ? (
                <div className="relative aspect-video rounded-xl overflow-hidden border border-gray-200 group">
                  <img
                    src={cardHeadPhoto}
                    alt="Card Head Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setCardHeadPhoto("")}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 shadow hover:bg-red-600 transition"
                    title="Remove photo"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <label className="aspect-video border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#bdff00] hover:bg-gray-50/50 transition-all">
                  <Upload size={24} className="text-gray-400 mb-1.5" />
                  <span className="text-xs font-semibold text-gray-600">
                    Click to upload card photo
                  </span>
                  <span className="text-[11px] text-gray-400 mt-0.5">
                    PNG, JPG or WEBP
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleLocalFileUpload(e, setCardHeadPhoto)}
                  />
                </label>
              )}
            </div>

            {/* 2. Main Page Media Selector + Dynamic Upload Box */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-800">
                Main page media
              </label>
              <select
                value={mainMediaMode}
                onChange={(e) => {
                  setMainMediaMode(e.target.value as "same" | "different_photo" | "video");
                  setMainPageMediaUrl("");
                }}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:border-[#bdff00]"
              >
                <option value="same">Same as head photo</option>
                <option value="different_photo">Use a different photo</option>
                <option value="video">Use a video</option>
              </select>

              {mainMediaMode !== "same" && (
                <div className="pt-1">
                  {mainPageMediaUrl ? (
                    <div className="relative aspect-video rounded-xl overflow-hidden border border-gray-200 bg-black">
                      {mainMediaMode === "video" ? (
                        <video
                          src={mainPageMediaUrl}
                          controls
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={mainPageMediaUrl}
                          alt="Main Media Preview"
                          className="w-full h-full object-cover"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => setMainPageMediaUrl("")}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 shadow hover:bg-red-600 transition"
                        title="Remove media"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <label className="aspect-video border-2 border-dashed border-[#00aaff]/40 bg-[#00aaff]/5 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#00aaff] transition-all">
                      <Upload size={24} className="text-[#00aaff] mb-1.5" />
                      <span className="text-xs font-semibold text-[#075c84]">
                        {mainMediaMode === "video"
                          ? "Click to upload main page video"
                          : "Click to upload main page photo"}
                      </span>
                      <span className="text-[11px] text-gray-400 mt-0.5">
                        {mainMediaMode === "video" ? "MP4, MOV or WEBM" : "PNG, JPG or WEBP"}
                      </span>
                      <input
                        type="file"
                        accept={mainMediaMode === "video" ? "video/*" : "image/*"}
                        className="hidden"
                        onChange={(e) => handleLocalFileUpload(e, setMainPageMediaUrl)}
                      />
                    </label>
                  )}
                </div>
              )}
            </div>
          </div>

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
                  className="p-3 bg-white border border-gray-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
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
                          className="px-2 py-1 rounded-md border border-gray-200 text-xs font-medium"
                        />
                        <span className="text-gray-400 text-xs">–</span>
                        <input
                          type="time"
                          value={exc.closeTime}
                          onChange={(e) =>
                            updateDayException(exc.id, "closeTime", e.target.value)
                          }
                          className="px-2 py-1 rounded-md border border-gray-200 text-xs font-medium"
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
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 2. Vibe & Occasion */}
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-5">
          <div>
            <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-3">
              <h2 className="text-base font-semibold">Venue Vibe *</h2>
              <span className="text-xs font-semibold text-[#00aaff]">
                {selectedVibes.length} / 3 max
              </span>
            </div>
            <ChipList
              items={allVibes}
              selected={selectedVibes}
              max={3}
              onToggle={(v) => toggleTagWithMax(selectedVibes, setSelectedVibes, v, 3)}
            />
            <div className="flex gap-2 pt-3 max-w-md">
              <input
                type="text"
                value={customVibe}
                onChange={(e) => setCustomVibe(e.target.value)}
                placeholder="Add custom vibe if not listed..."
                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-[#bdff00]"
              />
              <button
                type="button"
                onClick={() => {
                  const v = customVibe.trim();
                  if (!v) return;
                  if (!allVibes.includes(v)) setAllVibes([...allVibes, v]);
                  if (!selectedVibes.includes(v) && selectedVibes.length < 3) {
                    setSelectedVibes([...selectedVibes, v]);
                  }
                  setCustomVibe("");
                }}
                className="px-3.5 py-2 rounded-lg bg-[#bdff00] text-xs font-semibold hover:brightness-95"
              >
                + Add
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100">
            <h3 className="text-base font-semibold mb-3">Suitable For *</h3>
            <ChipList
              items={SUITABLE_FOR}
              selected={selectedSuitableFor}
              onToggle={(v) => toggleTagWithMax(selectedSuitableFor, setSelectedSuitableFor, v)}
            />
          </div>

          <div className="pt-3 border-t border-gray-100">
            <h3 className="text-base font-semibold mb-3">Audience Type *</h3>
            <ChipList
              items={AUDIENCE_TYPES}
              selected={selectedAudiences}
              onToggle={(v) => toggleTagWithMax(selectedAudiences, setSelectedAudiences, v)}
            />
          </div>
        </div>

        {/* Cuisine Type (Max 3) */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-4">
            <h2 className="text-base font-semibold">Cuisine Type *</h2>
            <span className="text-xs font-semibold text-[#00aaff]">
              {selectedCuisines.length} / 3 max
            </span>
          </div>
          <ChipList
            items={CUISINE_TYPES}
            selected={selectedCuisines}
            max={3}
            onToggle={(v) => toggleTagWithMax(selectedCuisines, setSelectedCuisines, v, 3)}
          />
        </div>

        {/* Dress Code */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-base font-semibold border-b border-gray-100 pb-3 mb-4">
            Dress Code *
          </h2>
          <div className="flex gap-3 mb-4">
            <button
              type="button"
              onClick={() => setHasDressCode(true)}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${
                hasDressCode ? "bg-[#bdff00]" : "bg-gray-100 hover:bg-gray-200"
              }`}
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => {
                setHasDressCode(false);
                setSelectedDressCodes([]);
              }}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${
                !hasDressCode ? "bg-[#bdff00]" : "bg-gray-100 hover:bg-gray-200"
              }`}
            >
              No
            </button>
          </div>
          {hasDressCode && (
            <ChipList
              items={DRESS_CODES}
              selected={selectedDressCodes}
              onToggle={(v) => toggleTagWithMax(selectedDressCodes, setSelectedDressCodes, v)}
            />
          )}
        </div>

        {/* 3. Policies & Features Toggles */}
        <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
          <h2 className="text-base font-semibold border-b border-gray-100 pb-3">
            Venue Features & Entry Policy (Yes / No)
          </h2>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            {VENUE_FEATURES_TOGGLES.map((item) => {
              const active = features[item.key] ?? false;
              return (
                <div
                  key={item.key}
                  className="p-3.5 rounded-xl border border-gray-200 flex flex-col justify-between gap-2.5"
                >
                  <span className="text-xs font-semibold text-gray-800">{item.label}</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setFeatures((prev) => ({ ...prev, [item.key]: true }))
                      }
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold ${
                        active ? "bg-[#bdff00] text-[#1a1a1a]" : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFeatures((prev) => ({ ...prev, [item.key]: false }))
                      }
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold ${
                        !active ? "bg-[#113e4c] text-white" : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Venue Amenities (Entertainment, Comfort & Family, Parking & Services) */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-4">
            <div>
              <h2 className="text-base font-semibold">Venue Amenities & Entertainment *</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Click the calendar icon on a selected amenity (e.g. Live Music, Live Sports) to set specific days
              </p>
            </div>
            <button
              type="button"
              onClick={addCustomAmenity}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-dashed border-gray-300 hover:border-[#bdff00] text-sm text-gray-500 hover:text-gray-800 transition-colors"
            >
              <Plus size={15} /> Add
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {amenitiesList.map((fac) => {
              const isSelected = selectedAmenities.includes(fac.name);
              const hasSchedule = fac.days.length > 0;

              return (
                <div
                  key={fac.name}
                  className={`flex items-center gap-1 rounded-full border-2 transition-all ${
                    isSelected ? "bg-[#bdff00] border-[#bdff00]" : "border-gray-200 bg-white"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleAmenity(fac.name)}
                    className="pl-3 pr-2 py-1.5 text-sm font-medium"
                  >
                    {fac.name}
                  </button>
                  {isSelected && (
                    <button
                      type="button"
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
                  type="button"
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
              type="button"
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

        {/* Dining Zones & Total Capacity */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-4">
            <div>
              <h2 className="text-base font-semibold flex items-center gap-2">
                <Layers size={17} className="text-[#00aaff]" />
                Dining Zones & Total Capacity
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Define your seating zones, total tables, total guests capacity, photo, and description.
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
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeZone(zone.id)}
                      className="p-1 rounded text-white hover:bg-red-500 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-semibold text-sm text-gray-800">{zone.name}</h3>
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
                  <div className="flex items-center gap-3 mt-2 pt-2 border-t border-gray-100 text-xs font-semibold text-[#075c84]">
                    <span>{zone.totalTables} Tables</span>
                    <span>·</span>
                    <span>{zone.totalSeats} Total Guests</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Menu Management Section + Pre-ordering Toggle */}
        <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-gray-200">
            <div className="flex items-center gap-2.5">
              <ShoppingBag size={18} className="text-[#075c84]" />
              <div>
                <h3 className="text-sm font-bold text-[#113e4c]">
                  Enable Food Pre-ordering on Tawelti
                </h3>
                <p className="text-xs text-gray-500">
                  {isPreorderEnabled
                    ? "Active — guests can pre-order & pay ahead. Auto-badged as 'Pre-order Available' on your profile."
                    : "Disabled — guests can browse your menu only. Auto-badged as 'Menu Browse Only' on your profile."}
                </p>
              </div>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isPreorderEnabled}
                onChange={(e) => handleTogglePreorder(e.target.checked)}
                className="w-5 h-5 accent-[#075c84]"
              />
              <span className="text-xs font-bold text-[#113e4c]">
                {isPreorderEnabled ? "Enabled" : "Disabled"}
              </span>
            </label>
          </div>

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
                  Drop menu files or use the quick manual spreadsheet editor to add/edit dishes.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowQuickTable(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#bdff00] text-[#1a1a1a] text-xs font-semibold hover:brightness-95 transition-all shadow-sm"
                >
                  <Table size={15} /> Manual Quick Spreadsheet
                </button>
              </div>
            </div>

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
                    Drag & drop files or click to scan automatically.
                  </p>
                  <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-[11px] font-medium text-gray-700 shadow-2xs">
                    <Sparkles size={12} className="text-[#1a1a1a]" />
                    Auto Scan & Structure
                  </div>
                </>
              )}
            </div>

            {menuCategories.map((cat) => (
              <div key={cat.id} className="mb-4 bg-gray-50 rounded-xl p-4 border border-gray-100">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm text-gray-800">{cat.name}</h3>
                    <span className="text-[11px] text-gray-400 font-medium">
                      ({cat.items.length} {cat.items.length === 1 ? "item" : "items"})
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingCategory(cat)}
                      className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded transition-colors ml-1"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCategory(cat.id)}
                      className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <button
                    type="button"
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
                          type="button"
                          onClick={() => setEditingItemData({ categoryId: cat.id, item })}
                          className="text-gray-400 hover:text-gray-800 hover:bg-gray-100 p-1.5 rounded-md transition-colors"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() => removeMenuItem(cat.id, item.id)}
                          className="text-gray-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-md transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>
        </div>

        {/* 5. Top 3 Card Highlights (Dynamic Pool في أسفل الصفحة بعد تعبئة كافة التفاصيل) */}
        <div className="bg-white rounded-2xl shadow-sm p-6 border-2 border-[#bdff00]/60 space-y-3">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-[#113e4c]">
                Top 3 Card Badges (Generated from your selections above)
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Pick up to 3 highlights from your chosen details to feature directly on your venue card in Tawelti.
              </p>
            </div>
            <span className="text-xs font-bold text-[#00aaff] bg-blue-50 px-3 py-1 rounded-full">
              {topHighlights.length} / 3 selected
            </span>
          </div>

          {availableHighlights.length === 0 ? (
            <p className="text-xs text-gray-400 italic py-2">
              Select your venue details above to pick your top 3 card badges.
            </p>
          ) : (
            <ChipList
              items={availableHighlights}
              selected={topHighlights}
              max={3}
              onToggle={(val) => toggleTagWithMax(topHighlights, setTopHighlights, val, 3)}
            />
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={handleSave}
            className="px-8 py-3 rounded-xl bg-[#bdff00] font-semibold text-sm shadow-sm hover:shadow-md transition-all"
          >
            Save Changes
          </button>
        </div>
      </div>

      {/* Warning Modal عند محاولة تعطيل Pre-ordering */}
      {showPreorderWarningModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border-2 border-amber-400">
            <div className="flex items-center gap-2.5 text-amber-600">
              <AlertTriangle size={24} />
              <h3 className="font-bold text-lg text-[#113e4c]">
                Important Notice: Disabling Pre-ordering
              </h3>
            </div>
            <div className="space-y-2 text-xs text-gray-600 leading-relaxed">
              <p>
                By turning off food pre-ordering, your venue will lose key operational and revenue benefits on Tawelti:
              </p>
              <ul className="list-disc pl-5 space-y-1 font-medium text-gray-800">
                <li>Slower table turnover since guests will order after arrival.</li>
                <li>Loss of higher average bill sizes and smart in-app upselling suggestions.</li>
                <li>Likely drop in total booking volume, as many Tawelti diners prioritize venues with ready-on-arrival dining.</li>
              </ul>
              <p className="pt-1 text-[#075c84] font-semibold">
                Your profile will automatically display a “Menu Browse Only — Order at Venue” notice to guests.
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsPreorderEnabled(true);
                  setShowPreorderWarningModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#bdff00] text-[#113e4c] text-xs font-bold"
              >
                Re-enable Pre-ordering
              </button>
              <button
                type="button"
                onClick={() => setShowPreorderWarningModal(false)}
                className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                I Understand, Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live User App Card Preview */}
      {showUserPreview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#F9FFF0] rounded-3xl max-w-sm w-full border-4 border-[#113e4c] overflow-hidden shadow-2xl">
            <div className="bg-[#113e4c] text-white px-4 py-3 flex justify-between items-center">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                <Smartphone size={14} className="text-[#bdff00]" />
                Tawelti App — Live Card Preview
              </span>
              <button onClick={() => setShowUserPreview(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="p-4">
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <img
                  src={
                    cardHeadPhoto ||
                    zones[0]?.image ||
                    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600"
                  }
                  alt={name || "Venue"}
                  className="w-full h-40 object-cover"
                />
                <div className="p-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-base text-[#113e4c]">
                      {name || "Your Restaurant Name"}
                    </h4>
                    <span className="text-xs font-bold text-[#00aaff]">
                      {PRICE_TIERS[priceTierIndex]?.value}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    {selectedCuisines.join(", ") || "Cuisine"} ·{" "}
                    {selectedVibes.slice(0, 2).join(", ") || "Vibe"}
                  </p>
                  <p className="text-xs text-gray-600 font-medium flex items-center gap-1">
                    <MapPin size={12} className="text-[#00aaff]" />
                    {knownLocationName || "Amman"}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {topHighlights.map((h) => (
                      <span
                        key={h}
                        className="px-2 py-0.5 rounded-md bg-[#F9FFF0] border border-[#bdff00] text-[11px] font-semibold"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-gray-100 flex flex-wrap gap-1.5">
                    {isPreorderEnabled ? (
                      <span className="px-2 py-0.5 rounded-md bg-[#bdff00]/40 text-[#113e4c] text-[10px] font-bold">
                        Pre-order Available
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 text-[10px] font-bold">
                        Menu Browse Only
                      </span>
                    )}
                    {!features.serves_alcohol && (
                      <span className="px-2 py-0.5 rounded-md bg-green-50 text-green-700 text-[10px] font-bold">
                        Alcohol-Free
                      </span>
                    )}
                    {features.shisha_available && (
                      <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 text-[10px] font-bold">
                        Shisha Available
                      </span>
                    )}
                    {features.couples_mixed_only && (
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#075c84] text-[10px] font-bold">
                        Couples & Mixed Groups Only
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {schedulingFacility && (
        <DaySchedulerModal
          facility={schedulingFacility}
          onSave={(days) => saveAmenityDays(schedulingFacility.name, days)}
          onClose={() => setSchedulingFacility(null)}
        />
      )}
      {showAddZoneModal && (
        <ZoneModal
          title="Add New Zone"
          onSave={addZone}
          onClose={() => setShowAddZoneModal(false)}
        />
      )}
      {editingZone && (
        <ZoneModal
          title="Edit Zone"
          initialData={editingZone}
          onSave={(updated) => updateZone(editingZone.id, updated)}
          onClose={() => setEditingZone(null)}
        />
      )}
      {showQuickTable && (
        <QuickTableEditorModal
          existingCategories={menuCategories.map((c) => c.name)}
          onSaveRows={handleSaveQuickRows}
          onClose={() => setShowQuickTable(false)}
        />
      )}
      {editingCategory && (
        <EditCategoryModal
          initialName={editingCategory.name}
          onSave={(newName) => updateCategory(editingCategory.id, newName)}
          onClose={() => setEditingCategory(null)}
        />
      )}
      {addingItemToCategory && (
        <MenuItemModal
          title="Add Menu Item"
          onSave={(item) => addMenuItem(addingItemToCategory, item)}
          onClose={() => setAddingItemToCategory(null)}
        />
      )}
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