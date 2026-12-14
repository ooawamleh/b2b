import { useState } from "react";
import {
  Users, Clock, ChevronDown, ChevronUp, Search, Filter,
  CheckCircle2, Utensils, Bell, X, MessageSquare
} from "lucide-react";

type ReservationStatus = "upcoming" | "confirmed" | "seated" | "completed" | "no-show";

interface PreOrderItem { name: string; quantity: number; price: number; }

interface Reservation {
  id: string;
  guestName: string;
  guestPhone: string;
  partySize: number;
  zone: string;
  bookingTime: string;
  preOrderPlacedTime?: string;
  specialRequests?: string;
  preOrderItems?: PreOrderItem[];
  preOrderTotal?: number;
  status: ReservationStatus;
  source: "tawelti" | "walkin";
  confirmationSent?: boolean;
}

const allReservations: Reservation[] = [
  {
    id: "r1", guestName: "Ahmad Al-Rashid", guestPhone: "+962 77 123 4567",
    partySize: 4, zone: "Terrace",
    bookingTime: "19:00",
    preOrderPlacedTime: "16:30",
    specialRequests: "Window seat preferred, one guest is vegetarian",
    status: "confirmed", source: "tawelti", confirmationSent: true,
    preOrderItems: [
      { name: "Grilled Salmon", quantity: 2, price: 24.9 },
      { name: "Caesar Salad", quantity: 2, price: 8.5 },
      { name: "Fresh Lemonade", quantity: 3, price: 4.5 },
      { name: "Tiramisu", quantity: 2, price: 7.5 }
    ],
    preOrderTotal: 125.5
  },
  {
    id: "r2", guestName: "Sara Mahmoud", guestPhone: "+962 79 234 5678",
    partySize: 2, zone: "Terrace",
    bookingTime: "20:30",
    specialRequests: "Anniversary dinner — please arrange candles",
    status: "upcoming", source: "tawelti", confirmationSent: false,
  },
  {
    id: "r3", guestName: "Omar Khalil", guestPhone: "+962 78 345 6789",
    partySize: 6, zone: "Quiet Zone",
    bookingTime: "18:30",
    preOrderPlacedTime: "15:00",
    status: "seated", source: "tawelti",
    preOrderItems: [
      { name: "Pasta Carbonara", quantity: 3, price: 18.9 },
      { name: "Margherita Pizza", quantity: 2, price: 15.9 },
      { name: "Cappuccino", quantity: 4, price: 4.5 }
    ],
    preOrderTotal: 145.2
  },
  {
    id: "r4", guestName: "Lina Hamdan", guestPhone: "+962 77 456 7890",
    partySize: 3, zone: "View Zone",
    bookingTime: "21:00",
    specialRequests: "High chair needed for one child",
    status: "upcoming", source: "tawelti", confirmationSent: false,
  },
  {
    id: "r5", guestName: "Rami Nasser", guestPhone: "+962 79 567 8901",
    partySize: 5, zone: "Quiet Zone",
    bookingTime: "20:00",
    preOrderPlacedTime: "14:30",
    status: "upcoming", source: "tawelti", confirmationSent: false,
    preOrderItems: [
      { name: "Mixed Grill Platter", quantity: 2, price: 35.0 },
      { name: "Hummus", quantity: 2, price: 6.5 },
      { name: "Soft Drinks", quantity: 5, price: 3.5 }
    ],
    preOrderTotal: 100.5
  },
  {
    id: "r6", guestName: "Walk-in Guest", guestPhone: "—",
    partySize: 2, zone: "Terrace",
    bookingTime: "17:15",
    status: "completed", source: "walkin"
  }
];

const zones = ["All", "Terrace", "Quiet Zone", "View Zone"];

const statusConfig: Record<ReservationStatus, { label: string; color: string }> = {
  upcoming: { label: "Upcoming", color: "bg-yellow-100 text-yellow-700" },
  confirmed: { label: "Confirmed", color: "bg-green-100 text-green-700" },
  seated: { label: "Seated", color: "bg-[#bdff00] text-[#1a1a1a]" },
  completed: { label: "Completed", color: "bg-gray-100 text-gray-500" },
  "no-show": { label: "No-Show", color: "bg-red-100 text-red-600" },
};

function timeUntil(bookingTime: string) {
  const now = new Date("2026-09-23T17:00:00");
  const target = new Date("2026-09-23T" + bookingTime + ":00");
  const diffMs = target.getTime() - now.getTime();
  const diffH = diffMs / 3600000;
  if (diffH < 0) return { label: "Past", isClose: false, isVeryClose: false };
  const isVeryClose = diffH <= 1.5;
  const isClose = diffH <= 3;
  const m = Math.round(diffH * 60);
  const label = m < 60 ? `${m}m away` : `${Math.round(diffH * 10) / 10}h away`;
  return { label, isClose, isVeryClose };
}

export function Reservations() {
  const [reservations, setReservations] = useState<Reservation[]>(allReservations);
  const [zoneFilter, setZoneFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<string>("active");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = reservations.filter(r => {
    const matchZone = zoneFilter === "All" || r.zone === zoneFilter;
    const matchSearch = r.guestName.toLowerCase().includes(search.toLowerCase()) ||
      r.guestPhone.includes(search);
    const matchStatus = statusFilter === "active"
      ? ["upcoming", "confirmed", "seated"].includes(r.status)
      : statusFilter === "all" || r.status === statusFilter;
    return matchZone && matchSearch && matchStatus;
  });

  const updateStatus = (id: string, status: ReservationStatus) => {
    setReservations(prev => prev.map(r => r.id === id ? { ...r, status } : r));
  };

  const sendConfirmation = (id: string) => {
    setReservations(prev => prev.map(r => r.id === id ? { ...r, confirmationSent: true, status: "confirmed" } : r));
  };

  const counts = {
    upcoming: reservations.filter(r => r.status === "upcoming").length,
    confirmed: reservations.filter(r => r.status === "confirmed").length,
    seated: reservations.filter(r => r.status === "seated").length,
    total: reservations.filter(r => ["upcoming", "confirmed", "seated"].includes(r.status)).length,
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-start gap-3 mb-6">
        <div>
          <h1 className="text-xl font-semibold">Reservations</h1>
          <p className="text-xs text-gray-400 mt-0.5">Today — September 23, 2026</p>
        </div>

        {/* Stats */}
        <div className="flex gap-3">
          {[
            { label: "Total Active", count: counts.total, color: "text-[#1a1a1a]", bg: "bg-[#bdff00]/20" },
            { label: "Upcoming", count: counts.upcoming, color: "text-yellow-700", bg: "bg-yellow-50" },
            { label: "Confirmed", count: counts.confirmed, color: "text-green-700", bg: "bg-green-50" },
            { label: "Seated", count: counts.seated, color: "text-[#1a1a1a]", bg: "bg-[#bdff00]/40" },
          ].map(s => (
            <div key={s.label} className={`px-4 py-2.5 rounded-xl ${s.bg} text-center min-w-[70px]`}>
              <p className={`text-xl font-bold ${s.color}`}>{s.count}</p>
              <p className="text-[10px] text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm p-4 mb-4 flex flex-wrap gap-3 items-center">
        <div className="flex-1 relative min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or phone..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#bdff00]"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {zones.map(z => (
            <button
              key={z}
              onClick={() => setZoneFilter(z)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                zoneFilter === z ? "bg-[#bdff00]" : "bg-gray-100 hover:bg-gray-200 text-gray-600"
              }`}
            >
              {z}
            </button>
          ))}
        </div>

        <div className="flex gap-2 flex-wrap">
          {[
            { key: "active", label: "Active" },
            { key: "upcoming", label: "Upcoming" },
            { key: "completed", label: "Completed" },
            { key: "all", label: "All" },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
                statusFilter === f.key ? "bg-[#00aaff] text-white" : "bg-gray-100 hover:bg-gray-200 text-gray-600"
              }`}
            >
              <Filter size={11} /> {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reservations list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl p-10 text-center text-gray-400 shadow-sm">
            <Users size={32} className="mx-auto mb-2 opacity-30" />
            <p>No reservations match your filters</p>
          </div>
        )}

        {filtered.map(res => {
          const { label: timeLabel, isClose, isVeryClose } = timeUntil(res.bookingTime);
          const isExpanded = expanded === res.id;
          const { label: statusLabel, color: statusColor } = statusConfig[res.status];

          return (
            <div
              key={res.id}
              className={`bg-white rounded-2xl shadow-sm border-2 overflow-hidden transition-all ${
                isVeryClose && res.status !== "seated" && res.status !== "completed"
                  ? "border-orange-300"
                  : "border-transparent"
              }`}
            >
              <div
                className={`flex items-center gap-4 p-4 cursor-pointer hover:bg-gray-50/50 transition-colors`}
                onClick={() => setExpanded(isExpanded ? null : res.id)}
              >
                {/* Avatar */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                  res.source === "tawelti" ? "bg-[#bdff00]" : "bg-gray-200"
                }`}>
                  {res.guestName.charAt(0)}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-sm">{res.guestName}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColor}`}>{statusLabel}</span>
                    {res.source === "tawelti" && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#00aaff]/10 text-[#00aaff] font-medium">Tawelti</span>
                    )}
                    {res.specialRequests && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-600 font-medium flex items-center gap-0.5">
                        <MessageSquare size={9} /> Request
                      </span>
                    )}
                    {isVeryClose && !["seated", "completed"].includes(res.status) && !res.confirmationSent && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 font-medium flex items-center gap-0.5 animate-pulse">
                        <Bell size={9} /> Re-confirm needed
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400 mt-0.5">
                    <span className="flex items-center gap-1"><Users size={11} /> {res.partySize} guests</span>
                    <span className="flex items-center gap-1 font-semibold"><Clock size={11} /> Booking: {res.bookingTime}</span>
                    {res.preOrderPlacedTime && (
                      <span className="flex items-center gap-1 text-[#00aaff] font-semibold"><Clock size={11} /> Pre-order: {res.preOrderPlacedTime}</span>
                    )}
                    <span className="text-gray-500">{res.zone}</span>
                    <span className={`font-medium ${isClose && !["seated", "completed"].includes(res.status) ? "text-orange-500" : "text-gray-400"}`}>
                      {timeLabel}
                    </span>
                    {res.preOrderTotal && (
                      <span className="text-[#00aaff] font-medium">{res.preOrderTotal.toFixed(3)} JOD pre-order</span>
                    )}
                  </div>
                </div>

                {/* Actions shortcut */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {res.status === "upcoming" && !res.confirmationSent && isVeryClose && (
                    <button
                      onClick={e => { e.stopPropagation(); sendConfirmation(res.id); }}
                      className="px-2.5 py-1.5 bg-orange-100 text-orange-700 text-xs rounded-lg font-medium hover:bg-orange-200 transition-colors flex items-center gap-1"
                    >
                      <Bell size={12} /> Send Re-confirm
                    </button>
                  )}
                  {isExpanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                </div>
              </div>

              {isExpanded && (
                <div className="px-5 pb-5 space-y-4 border-t border-gray-100">
                  {/* Timing block */}
                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <div className="p-3 bg-gray-50 rounded-xl text-center">
                      <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">Booking Time</p>
                      <p className="text-xl font-bold text-[#1a1a1a]">{res.bookingTime}</p>
                      <p className="text-[10px] text-gray-400">Guest arrives</p>
                    </div>
                    {res.preOrderPlacedTime ? (
                      <div className="p-3 bg-[#00aaff]/8 rounded-xl text-center border border-[#00aaff]/20">
                        <p className="text-[10px] text-[#00aaff] uppercase tracking-wide mb-0.5 font-medium">Pre-order Placed</p>
                        <p className="text-xl font-bold text-[#00aaff]">{res.preOrderPlacedTime}</p>
                        <p className="text-[10px] text-gray-400">Order submitted</p>
                      </div>
                    ) : (
                      <div className="p-3 bg-gray-50 rounded-xl text-center">
                        <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">Pre-order</p>
                        <p className="text-sm text-gray-300 font-medium mt-2">None</p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-gray-400 mb-0.5">Guest Phone</p>
                      <p className="text-sm font-medium">{res.guestPhone}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-0.5">Zone</p>
                      <p className="text-sm font-medium">{res.zone}</p>
                    </div>
                  </div>

                  {res.specialRequests && (
                    <div className="p-3 bg-yellow-50 rounded-xl border border-yellow-100">
                      <p className="text-xs font-semibold text-yellow-700 mb-1 flex items-center gap-1">
                        <MessageSquare size={12} /> Special Requests
                      </p>
                      <p className="text-sm text-yellow-800">{res.specialRequests}</p>
                    </div>
                  )}

                  {res.preOrderItems && res.preOrderItems.length > 0 && (
                    <div className="bg-[#F9FFF0] rounded-xl p-3 border border-[#bdff00]/20">
                      <p className="text-xs font-semibold text-gray-600 mb-2 flex items-center gap-1">
                        <Utensils size={12} /> Pre-Order Items
                      </p>
                      {res.preOrderItems.map((item, i) => (
                        <div key={i} className="flex justify-between text-xs py-1 border-b border-gray-100 last:border-0">
                          <span>{item.name} × {item.quantity}</span>
                          <span className="font-medium text-[#00aaff]">{(item.price * item.quantity).toFixed(3)} JOD</span>
                        </div>
                      ))}
                      <div className="flex justify-between text-sm font-bold pt-2 mt-1 border-t border-gray-200">
                        <span>Total Pre-order</span>
                        <span style={{ color: "#00aaff" }}>{res.preOrderTotal?.toFixed(3)} JOD</span>
                      </div>
                    </div>
                  )}

                  {/* Status actions */}
                  {!["completed", "no-show"].includes(res.status) && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {res.status === "upcoming" && !res.confirmationSent && (
                        <button
                          onClick={() => sendConfirmation(res.id)}
                          className="flex-1 py-2 rounded-xl bg-[#00aaff] text-white text-xs font-medium flex items-center justify-center gap-1"
                        >
                          <Bell size={13} /> Send Re-confirmation SMS
                        </button>
                      )}
                      {res.status !== "seated" && (
                        <button
                          onClick={() => updateStatus(res.id, "seated")}
                          className="flex-1 py-2 rounded-xl bg-[#bdff00] text-sm font-medium flex items-center justify-center gap-1"
                        >
                          <CheckCircle2 size={14} /> Mark as Seated
                        </button>
                      )}
                      {res.status === "seated" && (
                        <button
                          onClick={() => updateStatus(res.id, "completed")}
                          className="flex-1 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm font-medium"
                        >
                          Mark as Completed / Checked Out
                        </button>
                      )}
                      <button
                        onClick={() => updateStatus(res.id, "no-show")}
                        className="px-4 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100 flex items-center gap-1"
                      >
                        <X size={13} /> No-Show
                      </button>
                    </div>
                  )}

                  {res.status === "confirmed" && res.confirmationSent && (
                    <p className="text-xs text-green-600 flex items-center gap-1">
                      <CheckCircle2 size={12} /> Re-confirmation SMS sent
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
