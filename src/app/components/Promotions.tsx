import { useState } from "react";
import { Plus, X, Tag, Ticket, Calendar, Percent, Clock, ToggleLeft, ToggleRight, Edit3, Trash2 } from "lucide-react";

type PromoType = "percentage" | "fixed" | "bogo" | "free_item";
type PromoStatus = "active" | "scheduled" | "expired" | "draft";

interface Promotion {
  id: string;
  title: string;
  description: string;
  type: PromoType;
  value: number;
  minOrderAmount?: number;
  startDate: string;
  endDate: string;
  zones: string[];
  status: PromoStatus;
  usageCount: number;
  maxUsage?: number;
  code?: string;
}

interface Event {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  zone: string;
  totalTickets: number;
  soldTickets: number;
  pricePerTicket: number;
  description: string;
  active: boolean;
}

const initialPromotions: Promotion[] = [
  {
    id: "p1", title: "Happy Hour Special", type: "percentage", value: 20,
    description: "20% off all beverages during happy hour",
    startDate: "2026-09-23", endDate: "2026-09-30", zones: ["Terrace", "Quiet Zone"],
    status: "active", usageCount: 34, code: "HAPPY20"
  },
  {
    id: "p2", title: "Weekend Family Bundle", type: "fixed", value: 5,
    description: "5 JOD off for groups of 4 or more on weekends",
    startDate: "2026-09-25", endDate: "2026-10-31", zones: ["All Zones"],
    status: "scheduled", usageCount: 0, minOrderAmount: 40, code: "FAMILY5"
  },
  {
    id: "p3", title: "Loyalty Dessert", type: "free_item", value: 0,
    description: "Free dessert with any main course — Tawelti members only",
    startDate: "2026-09-01", endDate: "2026-09-22", zones: ["All Zones"],
    status: "expired", usageCount: 89
  }
];

const initialEvents: Event[] = [
  {
    id: "e1", title: "Live Jazz Night",
    date: "2026-09-25", startTime: "20:00", endTime: "23:00", zone: "Terrace",
    totalTickets: 50, soldTickets: 32, pricePerTicket: 5,
    description: "An evening of smooth jazz with live band. Includes welcome drink.",
    active: true
  },
  {
    id: "e2", title: "Eid Al-Adha Gala Dinner",
    date: "2026-06-16", startTime: "19:00", endTime: "00:00", zone: "All Zones",
    totalTickets: 120, soldTickets: 120, pricePerTicket: 35,
    description: "Special Eid celebration dinner with live entertainment and full buffet.",
    active: false
  }
];

const promoTypeLabels: Record<PromoType, { label: string; icon: React.ReactNode; color: string }> = {
  percentage: { label: "% Discount", icon: <Percent size={12} />, color: "bg-blue-100 text-blue-700" },
  fixed: { label: "Fixed Amount", icon: <Tag size={12} />, color: "bg-purple-100 text-purple-700" },
  bogo: { label: "Buy 1 Get 1", icon: <Tag size={12} />, color: "bg-orange-100 text-orange-700" },
  free_item: { label: "Free Item", icon: <Tag size={12} />, color: "bg-green-100 text-green-700" },
};

const statusColors: Record<PromoStatus, string> = {
  active: "bg-[#bdff00] text-[#1a1a1a]",
  scheduled: "bg-blue-100 text-blue-700",
  expired: "bg-gray-100 text-gray-500",
  draft: "bg-yellow-100 text-yellow-700",
};

function CreatePromoModal({ onAdd, onClose }: { onAdd: (p: Promotion) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    title: "", description: "", type: "percentage" as PromoType,
    value: "", startDate: "2026-09-23", endDate: "2026-09-30",
    minOrderAmount: "", maxUsage: "", code: "", zones: [] as string[]
  });

  const zoneOptions = ["All Zones", "Terrace", "Quiet Zone", "View Zone"];
  const toggleZone = (z: string) => {
    setForm(f => ({
      ...f,
      zones: f.zones.includes(z) ? f.zones.filter(x => x !== z) : [...f.zones, z]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.value || form.zones.length === 0) return;
    onAdd({
      id: Date.now().toString(),
      title: form.title,
      description: form.description,
      type: form.type,
      value: parseFloat(form.value),
      minOrderAmount: form.minOrderAmount ? parseFloat(form.minOrderAmount) : undefined,
      maxUsage: form.maxUsage ? parseInt(form.maxUsage) : undefined,
      startDate: form.startDate,
      endDate: form.endDate,
      zones: form.zones,
      status: "scheduled",
      usageCount: 0,
      code: form.code || undefined
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-5 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
          <h3 className="font-semibold">Create Promotion</h3>
          <button onClick={onClose}><X size={20} className="text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm mb-1.5 font-medium">Title *</label>
            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#bdff00]"
              placeholder="e.g. Happy Hour 20% Off" required />
          </div>

          <div>
            <label className="block text-sm mb-1.5 font-medium">Description</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#bdff00]" rows={2}
              placeholder="What does this promotion offer?" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1.5 font-medium">Type *</label>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as PromoType }))}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#bdff00]">
                <option value="percentage">% Discount</option>
                <option value="fixed">Fixed JOD Off</option>
                <option value="bogo">Buy 1 Get 1</option>
                <option value="free_item">Free Item</option>
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1.5 font-medium">
                {form.type === "percentage" ? "Discount %" : form.type === "fixed" ? "Amount (JOD)" : "Value"}
              </label>
              <input value={form.value} onChange={e => setForm(f => ({ ...f, value: e.target.value }))}
                type="number" min="0" step="0.001"
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#bdff00]"
                placeholder="0" required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1.5 font-medium">Start Date</label>
              <input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
            </div>
            <div>
              <label className="block text-sm mb-1.5 font-medium">End Date</label>
              <input type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm mb-1.5 font-medium">Min Order (JOD)</label>
              <input value={form.minOrderAmount} onChange={e => setForm(f => ({ ...f, minOrderAmount: e.target.value }))}
                type="number" min="0" step="0.001"
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" placeholder="None" />
            </div>
            <div>
              <label className="block text-sm mb-1.5 font-medium">Max Usages</label>
              <input value={form.maxUsage} onChange={e => setForm(f => ({ ...f, maxUsage: e.target.value }))}
                type="number" min="0"
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" placeholder="Unlimited" />
            </div>
          </div>

          <div>
            <label className="block text-sm mb-1.5 font-medium">Promo Code (optional)</label>
            <input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm font-mono focus:outline-none focus:border-[#bdff00]"
              placeholder="e.g. SUMMER25" />
          </div>

          <div>
            <label className="block text-sm mb-2 font-medium">Apply to Zones *</label>
            <div className="flex flex-wrap gap-2">
              {zoneOptions.map(z => (
                <button type="button" key={z} onClick={() => toggleZone(z)}
                  className={`px-3 py-1.5 rounded-full text-xs border-2 font-medium transition-all ${
                    form.zones.includes(z) ? "bg-[#bdff00] border-[#bdff00]" : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}>
                  {z}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm">Cancel</button>
            <button type="submit" className="flex-1 py-2.5 bg-[#bdff00] rounded-xl text-sm font-semibold">Create Promotion</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CreateEventModal({ onAdd, onClose }: { onAdd: (e: Event) => void; onClose: () => void }) {
  const [form, setForm] = useState({
    title: "", description: "", date: "2026-10-01",
    startTime: "19:00", endTime: "23:00", zone: "All Zones",
    totalTickets: "", pricePerTicket: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: Date.now().toString(),
      title: form.title,
      description: form.description,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      zone: form.zone,
      totalTickets: parseInt(form.totalTickets),
      soldTickets: 0,
      pricePerTicket: parseFloat(form.pricePerTicket),
      active: true
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex justify-between items-center p-5 border-b border-gray-100">
          <h3 className="font-semibold">Create Event / Ticketing</h3>
          <button onClick={onClose}><X size={20} className="text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm mb-1.5 font-medium">Event Title *</label>
            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#bdff00]"
              placeholder="e.g. New Year's Eve Gala" required />
          </div>
          <div>
            <label className="block text-sm mb-1.5 font-medium">Description</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" rows={2}
              placeholder="Describe the event..." />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm mb-1.5 font-medium">Date</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
            </div>
            <div>
              <label className="block text-sm mb-1.5 font-medium">Start</label>
              <input type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
            </div>
            <div>
              <label className="block text-sm mb-1.5 font-medium">End</label>
              <input type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm mb-1.5 font-medium">Zone</label>
              <select value={form.zone} onChange={e => setForm(f => ({ ...f, zone: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm">
                {["All Zones", "Terrace", "Quiet Zone", "View Zone"].map(z => <option key={z}>{z}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1.5 font-medium">Total Tickets</label>
              <input type="number" min="1" value={form.totalTickets} onChange={e => setForm(f => ({ ...f, totalTickets: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" required />
            </div>
            <div>
              <label className="block text-sm mb-1.5 font-medium">Price (JOD)</label>
              <input type="number" min="0" step="0.001" value={form.pricePerTicket} onChange={e => setForm(f => ({ ...f, pricePerTicket: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm" required />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 bg-gray-100 rounded-xl text-sm">Cancel</button>
            <button type="submit" className="flex-1 py-2.5 bg-[#00aaff] text-white rounded-xl text-sm font-semibold">Create Event</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function Promotions() {
  const [promotions, setPromotions] = useState<Promotion[]>(initialPromotions);
  const [events, setEvents] = useState<Event[]>(initialEvents);
  const [ticketingMode, setTicketingMode] = useState(false);
  const [tab, setTab] = useState<"promotions" | "events">("promotions");
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);

  const togglePromoStatus = (id: string) => {
    setPromotions(prev => prev.map(p => {
      if (p.id !== id) return p;
      return { ...p, status: p.status === "active" ? "draft" : "active" };
    }));
  };

  const toggleEventActive = (id: string) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, active: !e.active } : e));
  };

  const deletePromo = (id: string) => setPromotions(prev => prev.filter(p => p.id !== id));
  const deleteEvent = (id: string) => setEvents(prev => prev.filter(e => e.id !== id));

  const activeCount = promotions.filter(p => p.status === "active").length;
  const totalUsage = promotions.reduce((a, p) => a + p.usageCount, 0);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h1 className="text-xl font-semibold">Promotions & Events</h1>
          <p className="text-xs text-gray-400 mt-0.5">Manage your offers, discounts, and special events</p>
        </div>

        {/* Event Ticketing Mode toggle */}
        <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border-2 transition-all cursor-pointer ${
          ticketingMode ? "border-[#00aaff] bg-[#00aaff]/5" : "border-gray-200 bg-white"
        }`} onClick={() => setTicketingMode(t => !t)}>
          <Ticket size={18} className={ticketingMode ? "text-[#00aaff]" : "text-gray-400"} />
          <div>
            <p className={`text-sm font-semibold ${ticketingMode ? "text-[#00aaff]" : "text-gray-600"}`}>Event Ticketing Mode</p>
            <p className="text-xs text-gray-400">{ticketingMode ? "Active — venue shows as event-mode on B2C" : "Off — standard reservation mode"}</p>
          </div>
          {ticketingMode
            ? <ToggleRight size={22} className="text-[#00aaff]" />
            : <ToggleLeft size={22} className="text-gray-300" />
          }
        </div>
      </div>

      {ticketingMode && (
        <div className="mb-4 p-3 bg-[#00aaff]/10 rounded-xl border border-[#00aaff]/20 text-sm text-[#00aaff] font-medium flex items-center gap-2">
          <Ticket size={16} />
          Event Ticketing Mode is active. Your venue page on Tawelti now shows ticket-based booking for special events.
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Active Promotions", value: activeCount, icon: <Tag size={16} />, color: "text-[#1a1a1a]", bg: "bg-[#bdff00]/20" },
          { label: "Total Redemptions", value: totalUsage, icon: <Percent size={16} />, color: "text-[#00aaff]", bg: "bg-[#00aaff]/10" },
          { label: "Active Events", value: events.filter(e => e.active).length, icon: <Ticket size={16} />, color: "text-purple-700", bg: "bg-purple-50" },
        ].map(s => (
          <div key={s.label} className={`p-4 rounded-xl ${s.bg} flex items-center gap-3`}>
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
        <button onClick={() => setTab("promotions")}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${tab === "promotions" ? "bg-[#bdff00]" : "hover:bg-gray-100 text-gray-600"}`}>
          <span className="flex items-center gap-1.5"><Tag size={14} /> Promotions</span>
        </button>
        <button onClick={() => setTab("events")}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${tab === "events" ? "bg-[#00aaff] text-white" : "hover:bg-gray-100 text-gray-600"}`}>
          <span className="flex items-center gap-1.5"><Ticket size={14} /> Events & Ticketing</span>
        </button>
      </div>

      {tab === "promotions" && (
        <div>
          <div className="flex justify-end mb-3">
            <button onClick={() => setShowPromoModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#bdff00] text-sm font-semibold shadow-sm hover:shadow-md transition-all">
              <Plus size={16} /> New Promotion
            </button>
          </div>

          <div className="space-y-3">
            {promotions.map(promo => {
              const typeInfo = promoTypeLabels[promo.type];
              const isActive = promo.status === "active";

              return (
                <div key={promo.id} className={`bg-white rounded-2xl shadow-sm border-2 p-5 transition-all ${
                  isActive ? "border-[#bdff00]/40" : "border-gray-100 opacity-75"
                }`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm">{promo.title}</h3>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColors[promo.status]}`}>
                          {promo.status}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-0.5 ${typeInfo.color}`}>
                          {typeInfo.icon} {typeInfo.label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mb-2">{promo.description}</p>

                      <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Percent size={11} />
                          {promo.type === "percentage" ? `${promo.value}% off` : promo.type === "fixed" ? `${promo.value.toFixed(3)} JOD off` : "Special offer"}
                        </span>
                        <span className="flex items-center gap-1"><Calendar size={11} /> {promo.startDate} → {promo.endDate}</span>
                        <span className="flex items-center gap-1"><Tag size={11} /> {promo.zones.join(", ")}</span>
                        {promo.code && <span className="font-mono font-semibold text-[#00aaff]">Code: {promo.code}</span>}
                        {promo.minOrderAmount && <span>Min: {promo.minOrderAmount.toFixed(3)} JOD</span>}
                      </div>

                      {promo.status !== "expired" && (
                        <div className="mt-3 flex items-center gap-3">
                          <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#bdff00] rounded-full"
                              style={{
                                width: promo.maxUsage
                                  ? `${Math.min(100, (promo.usageCount / promo.maxUsage) * 100)}%`
                                  : "0%"
                              }}
                            />
                          </div>
                          <span className="text-xs text-gray-400 whitespace-nowrap">
                            {promo.usageCount} {promo.maxUsage ? `/ ${promo.maxUsage}` : ""} uses
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 items-end flex-shrink-0">
                      {promo.status !== "expired" && (
                        <button
                          onClick={() => togglePromoStatus(promo.id)}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            isActive ? "bg-[#bdff00] hover:bg-[#aaee00]" : "bg-gray-100 hover:bg-gray-200"
                          }`}
                        >
                          {isActive ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                          {isActive ? "Active" : "Activate"}
                        </button>
                      )}
                      <div className="flex gap-1">
                        <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                          <Edit3 size={14} />
                        </button>
                        <button onClick={() => deletePromo(promo.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {promotions.length === 0 && (
              <div className="bg-white rounded-2xl p-10 text-center text-gray-400 shadow-sm">
                <Tag size={32} className="mx-auto mb-2 opacity-30" />
                <p>No promotions yet. Create your first one!</p>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "events" && (
        <div>
          <div className="flex justify-end mb-3">
            <button onClick={() => setShowEventModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00aaff] text-white text-sm font-semibold shadow-sm hover:shadow-md transition-all">
              <Plus size={16} /> New Event
            </button>
          </div>

          <div className="space-y-3">
            {events.map(event => {
              const remaining = event.totalTickets - event.soldTickets;
              const soldPct = Math.round((event.soldTickets / event.totalTickets) * 100);
              return (
                <div key={event.id} className={`bg-white rounded-2xl shadow-sm border-2 p-5 transition-all ${
                  event.active ? "border-[#00aaff]/30" : "border-gray-100 opacity-70"
                }`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm">{event.title}</h3>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                          event.active ? "bg-[#00aaff]/10 text-[#00aaff]" : "bg-gray-100 text-gray-500"
                        }`}>
                          {event.active ? "Active" : "Inactive"}
                        </span>
                        {remaining === 0 && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-600 font-medium">Sold Out</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mb-2">{event.description}</p>

                      <div className="flex flex-wrap gap-4 text-xs text-gray-500 mb-3">
                        <span className="flex items-center gap-1"><Calendar size={11} /> {event.date}</span>
                        <span className="flex items-center gap-1"><Clock size={11} /> {event.startTime} – {event.endTime}</span>
                        <span>{event.zone}</span>
                        <span className="font-semibold text-[#00aaff]">{event.pricePerTicket.toFixed(3)} JOD / ticket</span>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Tickets sold</span>
                          <span className="font-semibold">{event.soldTickets} / {event.totalTickets}</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-[#00aaff] rounded-full transition-all" style={{ width: `${soldPct}%` }} />
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1">{remaining} tickets remaining · Revenue: {(event.soldTickets * event.pricePerTicket).toFixed(3)} JOD</p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 items-end">
                      <button onClick={() => toggleEventActive(event.id)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          event.active ? "bg-[#00aaff]/10 text-[#00aaff] hover:bg-[#00aaff]/20" : "bg-gray-100 hover:bg-gray-200"
                        }`}>
                        {event.active ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                        {event.active ? "Active" : "Activate"}
                      </button>
                      <button onClick={() => deleteEvent(event.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            {events.length === 0 && (
              <div className="bg-white rounded-2xl p-10 text-center text-gray-400 shadow-sm">
                <Ticket size={32} className="mx-auto mb-2 opacity-30" />
                <p>No events yet. Create your first event!</p>
              </div>
            )}
          </div>
        </div>
      )}

      {showPromoModal && <CreatePromoModal onAdd={p => setPromotions(prev => [p, ...prev])} onClose={() => setShowPromoModal(false)} />}
      {showEventModal && <CreateEventModal onAdd={e => setEvents(prev => [e, ...prev])} onClose={() => setShowEventModal(false)} />}
    </div>
  );
}
