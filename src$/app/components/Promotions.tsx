import { useState } from "react";
import { INITIAL_ZUWADEH_MENU } from "../../data/zuwwadehMenu";
import {
  Plus,
  X,
  Tag,
  Ticket,
  Calendar,
  Percent,
  Clock,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Upload,
  Repeat,
  Utensils,
  Check,
  Flame,
} from "lucide-react";

type PromoType = "percentage" | "fixed" | "bogo" | "free_item";

export const PROMO_CATEGORIES = [
  "Bill Discount",
  "Buy 1 Get 1 (BOGO)",
  "Combo & Group Meals",
  "Happy Hour",
  "Weekday / Lunch Deal",
  "Pre-Order Exclusive",
  "Others",
] as const;

export type PromoCategory = (typeof PROMO_CATEGORIES)[number];

export const EVENT_CATEGORIES = [
  "Live Music & Tarab",
  "DJ & Nightlife",
  "Concerts",
  "Sports & Match Screenings",
  "Seasonal & Holiday Specials",
  "Comedy & Live Shows",
  "Workshops & Social",
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

type PromoStatus = "active" | "scheduled" | "expired" | "draft";

interface MenuReferenceItem {
  id: string;
  name: string;
  category: string;
  price: number;
}

const VENUE_MENU_ITEMS: MenuReferenceItem[] = INITIAL_ZUWADEH_MENU.flatMap((group) =>
  group.items.map((item) => ({
    id: item.id,
    name: item.nameEn,
    category: group.titleEn,
    price: item.price,
  }))
);

interface Promotion {
  id: string;
  title: string;
  category: PromoCategory;
  description: string;
  type: PromoType;
  value: number;
  minOrderAmount?: number;
  startDate: string;
  endDate: string;
  timeWindow?: string;
  targetMenuItems?: string[];
  zones: string[];
  status: PromoStatus;
  usageCount: number;
  maxUsage?: number;
  code?: string;
}

interface TicketTier {
  id: string;
  name: string;
  includes: string;
  price: number;
  totalTickets: number;
  soldTickets: number;
}

interface VenueEvent {
  id: string;
  title: string;
  category: EventCategory;
  posterUrl: string;
  scheduleType: "specific_date" | "weekly_recurring";
  date?: string;
  recurringDays?: string[];
  startTime: string;
  endTime: string;
  zone: string;
  description: string;
  active: boolean;
  tiers: TicketTier[];
}

const initialPromotions: Promotion[] = [
  {
    id: "p1",
    title: "Happy Hour Sunset Drinks",
    category: "Happy Hour",
    type: "percentage",
    value: 25,
    description: "25% off signature mocktails and beverages during sunset hours",
    startDate: "2026-12-01",
    endDate: "2026-12-31",
    timeWindow: "16:00 – 19:00",
    targetMenuItems: ["Signature Berry Mojito", "Fresh Lemonade"],
    zones: ["Terrace", "Quiet Zone"],
    status: "active",
    usageCount: 34,
    code: "SUNSET25",
  },
  {
    id: "p2",
    title: "Burger & Pizza 1+1 Free",
    category: "Buy 1 Get 1 (BOGO)",
    type: "bogo",
    value: 1,
    description: "Buy 1 Get 1 Free on selected signature burgers & wood-fired pizzas",
    startDate: "2026-12-10",
    endDate: "2026-12-31",
    timeWindow: "All Day",
    targetMenuItems: ["Prime Wagyu Burger", "Wood-Fired Pizza Burrata"],
    zones: ["All Zones"],
    status: "active",
    usageCount: 19,
    code: "BOGO26",
  },
  {
    id: "p3",
    title: "15% Off When You Pre-Order",
    category: "Pre-Order Exclusive",
    type: "percentage",
    value: 15,
    description: "Exclusive 15% discount when ordering & paying ahead via Tawelti",
    startDate: "2026-12-01",
    endDate: "2026-12-31",
    timeWindow: "All Day",
    zones: ["All Zones"],
    status: "active",
    usageCount: 47,
    code: "PRE15",
  },
];

const initialEvents: VenueEvent[] = [
  {
    id: "e1",
    title: "New Year’s Eve Gala & Live Band",
    category: "Seasonal & Holiday Specials",
    posterUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80",
    scheduleType: "specific_date",
    date: "2026-12-31",
    startTime: "21:00",
    endTime: "02:00",
    zone: "All Zones",
    description:
      "Celebrate NYE with live band entertainment, countdown show, and curated packages.",
    active: true,
    tiers: [
      {
        id: "t1",
        name: "Entry + 1 Drink",
        includes: "Lounge standing access + 1 welcome drink",
        price: 20,
        totalTickets: 40,
        soldTickets: 34,
      },
      {
        id: "t2",
        name: "3-Course Gala Dinner",
        includes: "Reserved table + 3-course set menu + soft drinks",
        price: 40,
        totalTickets: 50,
        soldTickets: 44,
      },
      {
        id: "t3",
        name: "VIP Stage & Open Buffet",
        includes: "Front-row VIP table + international open buffet",
        price: 50,
        totalTickets: 30,
        soldTickets: 29,
      },
    ],
  },
  {
    id: "e2",
    title: "Champions League & La Liga Screening",
    category: "Sports & Match Screenings",
    posterUrl:
      "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&auto=format&fit=crop&q=80",
    scheduleType: "weekly_recurring",
    recurringDays: ["Tue", "Wed", "Sat"],
    startTime: "21:30",
    endTime: "00:30",
    zone: "Terrace",
    description: "Big screen 4K live football matches with stadium atmosphere.",
    active: true,
    tiers: [
      {
        id: "t4",
        name: "Match Pass + Mocktail",
        includes: "Guaranteed screen view seat + 1 specialty drink",
        price: 10,
        totalTickets: 45,
        soldTickets: 19,
      },
    ],
  },
];

const promoTypeLabels: Record<
  PromoType,
  { label: string; icon: React.ReactNode; color: string }
> = {
  percentage: {
    label: "% Discount",
    icon: <Percent size={12} />,
    color: "bg-blue-100 text-blue-700",
  },
  fixed: {
    label: "Fixed Amount",
    icon: <Tag size={12} />,
    color: "bg-purple-100 text-purple-700",
  },
  bogo: {
    label: "Buy 1 Get 1 Free",
    icon: <Tag size={12} />,
    color: "bg-orange-100 text-orange-700",
  },
  free_item: {
    label: "Free Item",
    icon: <Tag size={12} />,
    color: "bg-green-100 text-green-700",
  },
};

const statusColors: Record<PromoStatus, string> = {
  active: "bg-[#bdff00] text-[#1a1a1a]",
  scheduled: "bg-blue-100 text-blue-700",
  expired: "bg-gray-100 text-gray-500",
  draft: "bg-yellow-100 text-yellow-700",
};

function CreatePromoModal({
  onAdd,
  onClose,
}: {
  onAdd: (p: Promotion) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    title: "",
    category: "Bill Discount" as PromoCategory,
    description: "",
    type: "percentage" as PromoType,
    value: "",
    startDate: "2026-12-12",
    endDate: "2026-12-31",
    timeFrom: "",
    timeTo: "",
    targetMenuItems: [] as string[],
    minOrderAmount: "",
    code: "",
    zones: ["All Zones"] as string[],
  });

  const zoneOptions = ["All Zones", "Terrace", "Quiet Zone", "View Zone"];

  const toggleZone = (z: string) => {
    setForm((f) => ({
      ...f,
      zones: f.zones.includes(z)
        ? f.zones.filter((x) => x !== z)
        : [...f.zones, z],
    }));
  };

  const toggleMenuItem = (itemName: string) => {
    setForm((f) => ({
      ...f,
      targetMenuItems: f.targetMenuItems.includes(itemName)
        ? f.targetMenuItems.filter((x) => x !== itemName)
        : [...f.targetMenuItems, itemName],
    }));
  };

  const handleCategoryChange = (cat: PromoCategory) => {
    setForm((f) => ({
      ...f,
      category: cat,
      type: cat === "Buy 1 Get 1 (BOGO)" ? "bogo" : f.type,
    }));
  };

  const showMenuSelector =
    form.category === "Buy 1 Get 1 (BOGO)" ||
    form.category === "Combo & Group Meals" ||
    form.type === "bogo" ||
    form.type === "free_item" ||
    form.targetMenuItems.length > 0;

  const [enableMenuSelection, setEnableMenuSelection] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || form.zones.length === 0) return;

    const numericValue =
      form.type === "bogo" || form.type === "free_item"
        ? 1
        : parseFloat(form.value) || 0;

    const timeWindow =
      form.timeFrom && form.timeTo
        ? `${form.timeFrom} – ${form.timeTo}`
        : "All Day";

    onAdd({
      id: Date.now().toString(),
      title: form.title,
      category: form.category,
      description: form.description,
      type: form.type,
      value: numericValue,
      minOrderAmount: form.minOrderAmount
        ? parseFloat(form.minOrderAmount)
        : undefined,
      startDate: form.startDate,
      endDate: form.endDate,
      timeWindow,
      targetMenuItems:
        form.targetMenuItems.length > 0 ? form.targetMenuItems : undefined,
      zones: form.zones,
      status: "active",
      usageCount: 0,
      code: form.code || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto">
        <div className="flex justify-between items-center p-5 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
          <h3 className="font-semibold">Create Promotion</h3>
          <button onClick={onClose}>
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1.5 font-medium">
                Offer Category *
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  handleCategoryChange(e.target.value as PromoCategory)
                }
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium focus:outline-none focus:border-[#bdff00]"
              >
                {PROMO_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm mb-1.5 font-medium">
                Discount Type *
              </label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm((f) => ({ ...f, type: e.target.value as PromoType }))
                }
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium focus:outline-none focus:border-[#bdff00]"
              >
                <option value="percentage">% Discount</option>
                <option value="fixed">Fixed JOD Off</option>
                <option value="bogo">Buy 1 Get 1 Free</option>
                <option value="free_item">Free Item</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm mb-1.5 font-medium">Title *</label>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#bdff00]"
              placeholder="e.g. Buy 1 Get 1 Free on Signature Burgers"
              required
            />
          </div>

          {/* خيار تحديد أصناف معينة من المنيو لأي عرض */}
          <div className="flex items-center justify-between bg-gray-50 px-3.5 py-2.5 rounded-xl border border-gray-200">
            <span className="text-xs font-semibold text-gray-700">
              Apply to specific menu items / dishes?
            </span>
            <input
              type="checkbox"
              checked={showMenuSelector || enableMenuSelection}
              onChange={(e) => {
                setEnableMenuSelection(e.target.checked);
                if (!e.target.checked) {
                  setForm((f) => ({ ...f, targetMenuItems: [] }));
                }
              }}
              className="w-4 h-4 accent-[#075c84]"
            />
          </div>

          {(showMenuSelector || enableMenuSelection) && (
            <div className="p-3.5 rounded-xl bg-[#F9FFF0] border border-[#bdff00] space-y-2.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-[#113e4c] flex items-center gap-1.5">
                  <Utensils size={14} className="text-[#075c84]" />
                  Select Menu Items Included in Offer
                </label>
                <span className="text-[11px] font-bold text-[#00aaff]">
                  {form.targetMenuItems.length} selected
                </span>
              </div>

              <div className="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pr-1">
                {VENUE_MENU_ITEMS.map((dish) => {
                  const isChecked = form.targetMenuItems.includes(dish.name);
                  return (
                    <button
                      type="button"
                      key={dish.id}
                      onClick={() => toggleMenuItem(dish.name)}
                      className={`p-2 rounded-lg border text-left flex items-center justify-between transition-all ${
                        isChecked
                          ? "bg-[#bdff00]/30 border-[#113e4c] text-[#113e4c] font-semibold"
                          : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      <div className="min-w-0 pr-1">
                        <p className="text-xs truncate">{dish.name}</p>
                        <p className="text-[10px] text-gray-400">
                          {dish.category} · {dish.price.toFixed(2)} JOD
                        </p>
                      </div>
                      {isChecked && (
                        <Check
                          size={14}
                          className="text-[#113e4c] flex-shrink-0"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {form.type !== "bogo" && form.type !== "free_item" && (
            <div>
              <label className="block text-sm mb-1.5 font-medium">
                {form.type === "percentage"
                  ? "Discount Percentage (%) *"
                  : "Discount Amount (JOD) *"}
              </label>
              <input
                value={form.value}
                onChange={(e) =>
                  setForm((f) => ({ ...f, value: e.target.value }))
                }
                type="number"
                min="0"
                step="0.001"
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#bdff00]"
                placeholder={form.type === "percentage" ? "e.g. 20" : "e.g. 5.000"}
                required
              />
            </div>
          )}

          <div>
            <label className="block text-sm mb-1.5 font-medium">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#bdff00]"
              rows={2}
              placeholder="Terms or details shown to guests..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1.5 font-medium">
                Start Date
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, startDate: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm mb-1.5 font-medium">
                End Date
              </label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, endDate: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
            <label className="block text-xs font-semibold text-gray-700">
              Daily Active Hours (Optional — leave empty for All Day)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="time"
                value={form.timeFrom}
                onChange={(e) =>
                  setForm((f) => ({ ...f, timeFrom: e.target.value }))
                }
                className="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs"
              />
              <input
                type="time"
                value={form.timeTo}
                onChange={(e) =>
                  setForm((f) => ({ ...f, timeTo: e.target.value }))
                }
                className="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1.5 font-medium">
                Min Order (JOD)
              </label>
              <input
                value={form.minOrderAmount}
                onChange={(e) =>
                  setForm((f) => ({ ...f, minOrderAmount: e.target.value }))
                }
                type="number"
                min="0"
                step="0.001"
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                placeholder="None"
              />
            </div>
            <div>
              <label className="block text-sm mb-1.5 font-medium">
                Promo Code
              </label>
              <input
                value={form.code}
                onChange={(e) =>
                  setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))
                }
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm font-mono"
                placeholder="e.g. BOGO20"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm mb-2 font-medium">
              Apply to Zones *
            </label>
            <div className="flex flex-wrap gap-2">
              {zoneOptions.map((z) => (
                <button
                  type="button"
                  key={z}
                  onClick={() => toggleZone(z)}
                  className={`px-3 py-1.5 rounded-full text-xs border-2 font-medium transition-all ${
                    form.zones.includes(z)
                      ? "bg-[#bdff00] border-[#bdff00]"
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}
                >
                  {z}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-[#bdff00] rounded-xl text-sm font-semibold"
            >
              Create Promotion
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CreateEventModal({
  onAdd,
  onClose,
}: {
  onAdd: (e: VenueEvent) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<EventCategory>("Live Music & Tarab");
  const [description, setDescription] = useState("");
  const [posterUrl, setPosterUrl] = useState("");
  const [scheduleType, setScheduleType] = useState<
    "specific_date" | "weekly_recurring"
  >("specific_date");
  const [date, setDate] = useState("2026-12-31");
  const [recurringDays, setRecurringDays] = useState<string[]>(["Thu", "Fri"]);
  const [startTime, setStartTime] = useState("20:00");
  const [endTime, setEndTime] = useState("00:00");
  const [zone, setZone] = useState("All Zones");

  const [tiers, setTiers] = useState<TicketTier[]>([
    {
      id: "tier-1",
      name: "Standard Entry + Drink",
      includes: "Entry + 1 soft drink / mocktail",
      price: 20,
      totalTickets: 40,
      soldTickets: 0,
    },
  ]);
  const [tierName, setTierName] = useState("");
  const [tierIncludes, setTierIncludes] = useState("");
  const [tierPrice, setTierPrice] = useState("");
  const [tierQty, setTierQty] = useState("30");

  const toggleDay = (d: string) => {
    setRecurringDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );
  };

  const handlePosterUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPosterUrl(URL.createObjectURL(file));
  };

  const addTier = () => {
    if (!tierName.trim() || !tierPrice) return;
    setTiers((prev) => [
      ...prev,
      {
        id: `tier-${Date.now()}`,
        name: tierName.trim(),
        includes: tierIncludes.trim() || "Standard event package",
        price: parseFloat(tierPrice),
        totalTickets: parseInt(tierQty) || 30,
        soldTickets: 0,
      },
    ]);
    setTierName("");
    setTierIncludes("");
    setTierPrice("");
    setTierQty("30");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || tiers.length === 0) return;
    onAdd({
      id: Date.now().toString(),
      title: title.trim(),
      category,
      description: description.trim(),
      posterUrl:
        posterUrl ||
        "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&auto=format&fit=crop&q=80",
      scheduleType,
      date: scheduleType === "specific_date" ? date : undefined,
      recurringDays:
        scheduleType === "weekly_recurring" ? recurringDays : undefined,
      startTime,
      endTime,
      zone,
      active: true,
      tiers,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto">
        <div className="flex justify-between items-center p-5 border-b border-gray-100 sticky top-0 bg-white z-10">
          <h3 className="font-semibold">Create Event & Ticket Packages</h3>
          <button onClick={onClose}>
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm mb-1.5 font-medium">
              Event Poster *
            </label>
            {posterUrl ? (
              <div className="relative h-36 rounded-xl overflow-hidden border border-gray-200">
                <img
                  src={posterUrl}
                  alt="Poster"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPosterUrl("")}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <label className="h-28 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-[#00aaff] transition">
                <Upload size={20} className="text-gray-400 mb-1" />
                <span className="text-xs font-semibold text-gray-600">
                  Upload Event Poster Image
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePosterUpload}
                />
              </label>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1.5 font-medium">
                Event Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium focus:outline-none focus:border-[#bdff00]"
              >
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm mb-1.5 font-medium">
                Event Title *
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#bdff00]"
                placeholder="e.g. Oud & Tarab Night"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm mb-1.5 font-medium">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
              rows={2}
              placeholder="Describe the event, entertainment, and dress code..."
            />
          </div>

          <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-gray-700">
                Schedule & Weekly Automation
              </label>
              <select
                value={scheduleType}
                onChange={(e) =>
                  setScheduleType(
                    e.target.value as "specific_date" | "weekly_recurring"
                  )
                }
                className="px-2.5 py-1 rounded-lg border border-gray-200 bg-white text-xs font-semibold"
              >
                <option value="specific_date">Specific Date</option>
                <option value="weekly_recurring">Weekly Recurring</option>
              </select>
            </div>

            {scheduleType === "specific_date" ? (
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-medium mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium mb-1">
                    Start
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium mb-1">
                    End
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                    (d) => (
                      <button
                        type="button"
                        key={d}
                        onClick={() => toggleDay(d)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                          recurringDays.includes(d)
                            ? "bg-[#bdff00] border-[#bdff00]"
                            : "bg-white border-gray-200 text-gray-500"
                        }`}
                      >
                        {d}
                      </button>
                    )
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs"
                  />
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-medium mb-1">Zone</label>
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs"
              >
                {["All Zones", "Terrace", "Quiet Zone", "View Zone"].map((z) => (
                  <option key={z}>{z}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F9FFF0] border border-[#bdff00]/60 space-y-3">
            <div>
              <h4 className="text-xs font-bold text-[#113e4c]">
                Ticket Tiers & Packages
              </h4>
              <p className="text-[11px] text-gray-500">
                Add multiple packages (e.g. Entry + Drink 20 JOD, Dinner 40 JOD).
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                value={tierName}
                onChange={(e) => setTierName(e.target.value)}
                placeholder="Package name (e.g. VIP Buffet)"
                className="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs"
              />
              <input
                value={tierIncludes}
                onChange={(e) => setTierIncludes(e.target.value)}
                placeholder="Includes (e.g. Dinner + 2 drinks)"
                className="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs"
              />
              <input
                type="number"
                step="0.5"
                value={tierPrice}
                onChange={(e) => setTierPrice(e.target.value)}
                placeholder="Price (JOD)"
                className="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-bold"
              />
              <div className="flex gap-1.5">
                <input
                  type="number"
                  value={tierQty}
                  onChange={(e) => setTierQty(e.target.value)}
                  placeholder="Qty"
                  className="w-20 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs"
                />
                <button
                  type="button"
                  onClick={addTier}
                  className="flex-1 py-1.5 rounded-lg bg-[#113e4c] text-white text-xs font-semibold"
                >
                  + Add Tier
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              {tiers.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-gray-200 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#113e4c]">
                      {t.name} ·{" "}
                      <span className="text-[#00aaff]">{t.price} JOD</span>
                    </p>
                    <p className="text-[11px] text-gray-500">
                      {t.includes} ({t.totalTickets} tickets)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setTiers((prev) => prev.filter((x) => x.id !== t.id))
                    }
                    className="text-red-500 p-1"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-gray-100 rounded-xl text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-[#00aaff] text-white rounded-xl text-sm font-semibold"
            >
              Publish Event
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function Promotions() {
  const [promotions, setPromotions] =
    useState<Promotion[]>(initialPromotions);
  const [events, setEvents] = useState<VenueEvent[]>(initialEvents);
  const [ticketingMode, setTicketingMode] = useState(true);
  const [tab, setTab] = useState<"promotions" | "events">("promotions");
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);

  const togglePromoStatus = (id: string) => {
    setPromotions((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        return { ...p, status: p.status === "active" ? "draft" : "active" };
      })
    );
  };

  const toggleEventActive = (id: string) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, active: !e.active } : e))
    );
  };

  const deletePromo = (id: string) =>
    setPromotions((prev) => prev.filter((p) => p.id !== id));
  const deleteEvent = (id: string) =>
    setEvents((prev) => prev.filter((e) => e.id !== id));

  const activeCount = promotions.filter((p) => p.status === "active").length;
  const totalUsage = promotions.reduce((a, p) => a + p.usageCount, 0);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h1 className="text-xl font-semibold">Promotions & Ticketed Events</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Manage consumer-facing offer categories, menu-item deals, and categorized event tickets
          </p>
        </div>

        <div
          className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border-2 transition-all cursor-pointer ${
            ticketingMode
              ? "border-[#00aaff] bg-[#00aaff]/5"
              : "border-gray-200 bg-white"
          }`}
          onClick={() => setTicketingMode((t) => !t)}
        >
          <Ticket
            size={18}
            className={ticketingMode ? "text-[#00aaff]" : "text-gray-400"}
          />
          <div>
            <p
              className={`text-sm font-semibold ${
                ticketingMode ? "text-[#00aaff]" : "text-gray-600"
              }`}
            >
              Event Ticketing Mode
            </p>
            <p className="text-xs text-gray-400">
              {ticketingMode
                ? "Active — events tab & ticket packages live on Tawelti"
                : "Off — standard table reservation mode"}
            </p>
          </div>
          {ticketingMode ? (
            <ToggleRight size={22} className="text-[#00aaff]" />
          ) : (
            <ToggleLeft size={22} className="text-gray-300" />
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          {
            label: "Active Promotions",
            value: activeCount,
            icon: <Tag size={16} />,
            color: "text-[#1a1a1a]",
            bg: "bg-[#bdff00]/20",
          },
          {
            label: "Total Redemptions",
            value: totalUsage,
            icon: <Percent size={16} />,
            color: "text-[#00aaff]",
            bg: "bg-[#00aaff]/10",
          },
          {
            label: "Active Events",
            value: events.filter((e) => e.active).length,
            icon: <Ticket size={16} />,
            color: "text-purple-700",
            bg: "bg-purple-50",
          },
        ].map((s) => (
          <div
            key={s.label}
            className={`p-4 rounded-xl ${s.bg} flex items-center gap-3`}
          >
            <div className={s.color}>{s.icon}</div>
            <div>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white rounded-xl p-1 shadow-sm border border-gray-100 mb-4 w-fit">
        <button
          onClick={() => setTab("promotions")}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === "promotions"
              ? "bg-[#bdff00]"
              : "hover:bg-gray-100 text-gray-600"
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Tag size={14} /> Promotions
          </span>
        </button>
        <button
          onClick={() => setTab("events")}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
            tab === "events"
              ? "bg-[#00aaff] text-white"
              : "hover:bg-gray-100 text-gray-600"
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Ticket size={14} /> Events & Multi-Tier Tickets
          </span>
        </button>
      </div>

      {tab === "promotions" && (
        <div>
          <div className="flex justify-end mb-3">
            <button
              onClick={() => setShowPromoModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#bdff00] text-sm font-semibold shadow-sm hover:shadow-md transition-all"
            >
              <Plus size={16} /> New Promotion
            </button>
          </div>

          <div className="space-y-3">
            {promotions.map((promo) => {
              const typeInfo = promoTypeLabels[promo.type];
              const isActive = promo.status === "active";

              return (
                <div
                  key={promo.id}
                  className={`bg-white rounded-2xl shadow-sm border-2 p-5 transition-all ${
                    isActive
                      ? "border-[#bdff00]/40"
                      : "border-gray-100 opacity-75"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm">{promo.title}</h3>
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-[#113e4c] text-white">
                          {promo.category}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            statusColors[promo.status]
                          }`}
                        >
                          {promo.status}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-0.5 ${typeInfo.color}`}
                        >
                          {typeInfo.icon} {typeInfo.label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mb-2">
                        {promo.description}
                      </p>

                      {promo.targetMenuItems && promo.targetMenuItems.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 mb-2">
                          <span className="text-[11px] font-semibold text-purple-700 flex items-center gap-1">
                            <Utensils size={11} /> Included Menu Items:
                          </span>
                          {promo.targetMenuItems.map((item) => (
                            <span
                              key={item}
                              className="text-[11px] px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 border border-purple-200 font-medium"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1 font-semibold text-[#113e4c]">
                          <Percent size={11} />
                          {promo.type === "percentage"
                            ? `${promo.value}% off`
                            : promo.type === "fixed"
                            ? `${promo.value.toFixed(2)} JOD off`
                            : promo.type === "bogo"
                            ? "Buy 1 Get 1 Free"
                            : "Free Item"}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar size={11} /> {promo.startDate} →{" "}
                          {promo.endDate}
                        </span>
                        {promo.timeWindow && (
                          <span className="flex items-center gap-1 text-[#00aaff] font-semibold">
                            <Clock size={11} /> {promo.timeWindow}
                          </span>
                        )}
                        {promo.code && (
                          <span className="font-mono font-semibold text-[#075c84]">
                            Code: {promo.code}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 items-end flex-shrink-0">
                      <button
                        onClick={() => togglePromoStatus(promo.id)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          isActive
                            ? "bg-[#bdff00] hover:bg-[#aaee00]"
                            : "bg-gray-100 hover:bg-gray-200"
                        }`}
                      >
                        {isActive ? (
                          <ToggleRight size={14} />
                        ) : (
                          <ToggleLeft size={14} />
                        )}
                        {isActive ? "Active" : "Activate"}
                      </button>
                      <button
                        onClick={() => deletePromo(promo.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "events" && (
        <div>
          <div className="flex justify-end mb-3">
            <button
              onClick={() => setShowEventModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00aaff] text-white text-sm font-semibold shadow-sm hover:shadow-md transition-all"
            >
              <Plus size={16} /> New Event
            </button>
          </div>

          <div className="space-y-4">
            {events.map((event) => {
              const totalTickets = event.tiers.reduce(
                (acc, t) => acc + t.totalTickets,
                0
              );
              const soldTickets = event.tiers.reduce(
                (acc, t) => acc + t.soldTickets,
                0
              );
              const remainingTickets = Math.max(0, totalTickets - soldTickets);
              const grossRevenue = event.tiers.reduce(
                (acc, t) => acc + t.soldTickets * t.price,
                0
              );
              const soldPct =
                totalTickets > 0
                  ? Math.round((soldTickets / totalTickets) * 100)
                  : 0;

              return (
                <div
                  key={event.id}
                  className={`bg-white rounded-2xl shadow-sm border-2 overflow-hidden transition-all ${
                    event.active
                      ? "border-[#00aaff]/30"
                      : "border-gray-100 opacity-70"
                  }`}
                >
                  <div className="grid md:grid-cols-3">
                    <div className="h-48 md:h-auto bg-gray-100">
                      <img
                        src={event.posterUrl}
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="p-5 md:col-span-2 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <h3 className="font-bold text-base text-[#113e4c]">
                                {event.title}
                              </h3>
                              <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-[#075c84] text-white">
                                {event.category}
                              </span>
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                                  event.active
                                    ? "bg-[#00aaff]/10 text-[#00aaff]"
                                    : "bg-gray-100 text-gray-500"
                                }`}
                              >
                                {event.active ? "Active" : "Inactive"}
                              </span>
                              {remainingTickets > 0 && remainingTickets <= 15 && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 font-bold flex items-center gap-1">
                                  <Flame size={10} /> {remainingTickets} tickets left!
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500">
                              {event.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => toggleEventActive(event.id)}
                              className="px-2.5 py-1 rounded-lg bg-gray-100 text-xs font-semibold"
                            >
                              {event.active ? "Pause" : "Activate"}
                            </button>
                            <button
                              onClick={() => deleteEvent(event.id)}
                              className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-4 text-xs text-gray-600 mt-2">
                          {event.scheduleType === "specific_date" ? (
                            <span className="flex items-center gap-1 font-medium">
                              <Calendar size={12} className="text-[#00aaff]" />{" "}
                              {event.date}
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 font-semibold text-purple-700">
                              <Repeat size={12} /> Weekly:{" "}
                              {event.recurringDays?.join(", ")}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock size={12} /> {event.startTime} –{" "}
                            {event.endTime}
                          </span>
                          <span>Zone: {event.zone}</span>
                        </div>

                        <div className="mt-3 space-y-1.5 bg-[#F9FFF0] p-3 rounded-xl border border-[#bdff00]/40">
                          <p className="text-[11px] font-bold text-[#113e4c] uppercase tracking-wider">
                            Ticket Packages ({event.tiers.length} Tiers)
                          </p>
                          {event.tiers.map((tier) => (
                            <div
                              key={tier.id}
                              className="flex flex-wrap justify-between items-center text-xs py-1 border-b border-gray-200/60 last:border-0"
                            >
                              <div>
                                <span className="font-semibold text-gray-800">
                                  {tier.name}
                                </span>
                                <span className="text-gray-400 ml-1.5">
                                  ({tier.includes})
                                </span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-gray-500">
                                  {tier.soldTickets}/{tier.totalTickets} sold
                                </span>
                                <span className="font-bold text-[#00aaff]">
                                  {tier.price.toFixed(2)} JOD
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Overall Capacity Sold</span>
                          <span className="font-semibold">
                            {soldTickets} / {totalTickets} tickets ({soldPct}%)
                          </span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#00aaff] rounded-full transition-all"
                            style={{ width: `${soldPct}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-gray-500 mt-1.5">
                          Gross Ticket Sales:{" "}
                          <strong>{grossRevenue.toFixed(2)} JOD</strong> · Net
                          after 10% Tawelti fee:{" "}
                          <strong className="text-green-700">
                            {(grossRevenue * 0.9).toFixed(2)} JOD
                          </strong>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showPromoModal && (
        <CreatePromoModal
          onAdd={(p) => setPromotions((prev) => [p, ...prev])}
          onClose={() => setShowPromoModal(false)}
        />
      )}
      {showEventModal && (
        <CreateEventModal
          onAdd={(e) => setEvents((prev) => [e, ...prev])}
          onClose={() => setShowEventModal(false)}
        />
      )}
    </div>
  );
}