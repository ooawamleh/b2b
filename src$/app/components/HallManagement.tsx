import { useState } from "react";
import { X, Users, Clock, ChevronDown, ChevronUp, AlertCircle, UtensilsCrossed } from "lucide-react";

interface PreOrderItem {
  name: string;
  quantity: number;
  price: number;
}

interface Reservation {
  id: string;
  guestName: string;
  partySize: number;
  bookingTime: string;
  preOrderPlacedTime: string;
  specialRequests?: string;
  preOrderItems?: PreOrderItem[];
  preOrderTotal?: number;
  status: "upcoming" | "confirmed" | "seated";
  source: "tawelti" | "walkin";
}

interface Zone {
  id: string;
  name: string;
  totalCapacity: number;
  taweltiPct: number;
  walkInPct: number;
  reservations: Reservation[];
}

const initialZones: Zone[] = [
  {
    id: "terrace",
    name: "Terrace",
    totalCapacity: 40,
    taweltiPct: 40,
    walkInPct: 60,
    reservations: [
      {
        id: "r1",
        guestName: "Ahmad Al-Rashid",
        partySize: 4,
        bookingTime: "19:00",
        preOrderPlacedTime: "16:30",
        specialRequests: "Window seat preferred, one guest is vegetarian",
        status: "confirmed",
        source: "tawelti",
        preOrderItems: [
          { name: "Grilled Salmon", quantity: 2, price: 24.9 },
          { name: "Caesar Salad", quantity: 2, price: 8.5 },
          { name: "Fresh Lemonade", quantity: 3, price: 4.5 },
          { name: "Tiramisu", quantity: 2, price: 7.5 },
        ],
        preOrderTotal: 125.5,
      },
      {
        id: "r2",
        guestName: "Sara Mahmoud",
        partySize: 2,
        bookingTime: "20:30",
        preOrderPlacedTime: "17:00",
        specialRequests: "Anniversary dinner — please arrange candles",
        status: "upcoming",
        source: "tawelti",
      },
    ],
  },
  {
    id: "quiet",
    name: "Quiet Zone",
    totalCapacity: 30,
    taweltiPct: 50,
    walkInPct: 50,
    reservations: [
      {
        id: "r3",
        guestName: "Omar Khalil",
        partySize: 6,
        bookingTime: "18:30",
        preOrderPlacedTime: "15:00",
        status: "seated",
        source: "tawelti",
        preOrderItems: [
          { name: "Pasta Carbonara", quantity: 3, price: 18.9 },
          { name: "Margherita Pizza", quantity: 2, price: 15.9 },
          { name: "Cappuccino", quantity: 4, price: 4.5 },
        ],
        preOrderTotal: 145.2,
      },
      {
        id: "r5",
        guestName: "Rami Nasser",
        partySize: 5,
        bookingTime: "20:00",
        preOrderPlacedTime: "14:30",
        status: "upcoming",
        source: "tawelti",
        preOrderItems: [
          { name: "Mixed Grill Platter", quantity: 2, price: 35.0 },
          { name: "Hummus", quantity: 2, price: 6.5 },
          { name: "Soft Drinks", quantity: 5, price: 3.5 },
        ],
        preOrderTotal: 100.5,
      },
    ],
  },
  {
    id: "view",
    name: "View Zone",
    totalCapacity: 24,
    taweltiPct: 60,
    walkInPct: 40,
    reservations: [
      {
        id: "r4",
        guestName: "Lina Hamdan",
        partySize: 3,
        bookingTime: "21:00",
        preOrderPlacedTime: "16:00",
        specialRequests: "High chair needed for one child",
        status: "upcoming",
        source: "tawelti",
      },
    ],
  },
];

function statusBadge(status: Reservation["status"]) {
  const map = {
    upcoming: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-green-100 text-green-700",
    seated: "bg-[#bdff00] text-[#1a1a1a]",
  };
  return map[status];
}

function ReservationCard({ res }: { res: Reservation }) {
  const [expanded, setExpanded] = useState(false);
  const [showBill, setShowBill] = useState(false);

  return (
    <div
      className={`rounded-xl border-2 overflow-hidden transition-all ${
        res.status === "seated" ? "border-[#bdff00]/40 bg-[#bdff00]/5" : "border-gray-100 bg-[#F9FFF0]/40"
      }`}
    >
      {/* Header row */}
      <div
        className="flex items-center gap-3 p-3 cursor-pointer hover:bg-white/50 transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="w-9 h-9 rounded-full bg-[#bdff00]/30 flex items-center justify-center text-sm font-bold flex-shrink-0">
          {res.guestName.charAt(0)}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-0.5">
            <p className="font-semibold text-sm">{res.guestName}</p>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusBadge(res.status)}`}>
              {res.status}
            </span>
            {res.preOrderItems && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#00aaff]/10 text-[#00aaff] font-medium flex items-center gap-0.5">
                <UtensilsCrossed size={9} /> Pre-order
              </span>
            )}
          </div>

          {/* Times — both booking and pre-order side by side */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="flex items-center gap-1 text-gray-600">
              <Users size={11} className="text-gray-400" /> {res.partySize} guests
            </span>
            <span className="flex items-center gap-1 font-semibold text-gray-800">
              <Clock size={11} className="text-gray-400" />
              Booking: {res.bookingTime}
            </span>
            {res.preOrderItems && (
              <span className="flex items-center gap-1 text-[#00aaff] font-semibold">
                <Clock size={11} />
                Pre-order placed: {res.preOrderPlacedTime}
              </span>
            )}
          </div>
        </div>

        {expanded ? <ChevronUp size={15} className="text-gray-400 flex-shrink-0" /> : <ChevronDown size={15} className="text-gray-400 flex-shrink-0" />}
      </div>

      {expanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-gray-100 bg-white/60">
          {/* Timing breakdown */}
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="p-2.5 bg-gray-50 rounded-xl text-center">
              <p className="text-[10px] text-gray-400 mb-0.5 uppercase tracking-wide">Booking Time</p>
              <p className="text-lg font-bold text-[#1a1a1a]">{res.bookingTime}</p>
              <p className="text-[10px] text-gray-400">Guest arrives</p>
            </div>
            {res.preOrderItems && (
              <div className="p-2.5 bg-[#00aaff]/8 rounded-xl text-center border border-[#00aaff]/20">
                <p className="text-[10px] text-[#00aaff] mb-0.5 uppercase tracking-wide font-medium">Pre-order Placed</p>
                <p className="text-lg font-bold text-[#00aaff]">{res.preOrderPlacedTime}</p>
                <p className="text-[10px] text-gray-400">Order submitted</p>
              </div>
            )}
          </div>

          {res.specialRequests && (
            <div className="p-3 bg-yellow-50 rounded-xl border border-yellow-100">
              <p className="text-xs font-semibold text-yellow-700 mb-1">Special Requests</p>
              <p className="text-xs text-yellow-800">{res.specialRequests}</p>
            </div>
          )}

          {res.preOrderItems && !showBill && (
            <button
              onClick={() => setShowBill(true)}
              className="w-full py-2 rounded-xl bg-[#bdff00] text-sm font-medium"
            >
              View Pre-Order Bill
            </button>
          )}

          {showBill && res.preOrderItems && (
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div className="px-3 py-2 bg-gray-50 border-b border-gray-100">
                <p className="text-xs font-semibold text-gray-600">Pre-Order Bill</p>
              </div>
              <div className="p-3 space-y-1.5">
                {res.preOrderItems.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <div>
                      <span className="font-medium">{item.name}</span>
                      <span className="text-xs text-gray-400 ml-2">× {item.quantity}</span>
                    </div>
                    <span className="font-semibold" style={{ color: "#00aaff" }}>
                      {(item.price * item.quantity).toFixed(3)} JOD
                    </span>
                  </div>
                ))}
                <div className="flex justify-between font-bold pt-2 border-t border-gray-100 text-sm">
                  <span>Total</span>
                  <span style={{ color: "#00aaff" }}>{res.preOrderTotal?.toFixed(3)} JOD</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function HallManagement() {
  const [zones] = useState<Zone[]>(initialZones);
  const [selectedZone, setSelectedZone] = useState<string>("all");

  const activeZones = selectedZone === "all" ? zones : zones.filter(z => z.id === selectedZone);

  const getZoneOccupancyPct = (zone: Zone) => {
    const seated = zone.reservations.filter(r => r.status === "seated").length;
    const total = zone.reservations.length;
    return total > 0 ? Math.round((seated / total) * 100) : 0;
  };

  const getTaweltiSeats = (zone: Zone) =>
    Math.floor(zone.totalCapacity * zone.taweltiPct / 100);

  const totalGuests = zones
    .flatMap(z => z.reservations)
    .filter(r => r.status !== "upcoming")
    .reduce((a, r) => a + r.partySize, 0);

  const totalUpcoming = zones.flatMap(z => z.reservations).filter(r => r.status === "upcoming").length;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h1 className="text-xl font-semibold">Hall Management</h1>
          <p className="text-xs text-gray-400 mt-0.5">Zone-based seating with time-based dynamic allocation</p>
        </div>

        <div className="flex gap-2 bg-white rounded-xl p-1 shadow-sm border border-gray-100">
          <button
            onClick={() => setSelectedZone("all")}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              selectedZone === "all" ? "bg-[#bdff00]" : "hover:bg-gray-100 text-gray-600"
            }`}
          >
            All Zones
          </button>
          {zones.map(z => (
            <button
              key={z.id}
              onClick={() => setSelectedZone(z.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                selectedZone === z.id ? "bg-[#bdff00]" : "hover:bg-gray-100 text-gray-600"
              }`}
            >
              {z.name}
            </button>
          ))}
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        {[
          { label: "Guests In-House", value: totalGuests, color: "text-[#1a1a1a]", bg: "bg-[#bdff00]/20" },
          { label: "Upcoming Reservations", value: totalUpcoming, color: "text-[#00aaff]", bg: "bg-[#00aaff]/10" },
          {
            label: "Total Pre-orders",
            value: zones.flatMap(z => z.reservations).filter(r => r.preOrderItems).length,
            color: "text-green-700",
            bg: "bg-green-50",
          },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-xl p-4`}>
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Zone summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        {zones.map(zone => {
          const occ = getZoneOccupancyPct(zone);
          const taweltiCap = getTaweltiSeats(zone);
          const reservedCount = zone.reservations.filter(r => r.status !== "upcoming").length;

          return (
            <button
              key={zone.id}
              onClick={() => setSelectedZone(selectedZone === zone.id ? "all" : zone.id)}
              className={`text-left p-4 bg-white rounded-xl shadow-sm border-2 transition-all ${
                selectedZone === zone.id ? "border-[#bdff00]" : "border-transparent hover:border-gray-200"
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-semibold text-sm">{zone.name}</p>
                  <p className="text-xs text-gray-400">{zone.totalCapacity} total seats</p>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    occ >= 80
                      ? "bg-red-100 text-red-700"
                      : occ >= 50
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {reservedCount}/{zone.reservations.length} active
                </span>
              </div>

              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Tawelti seats</span>
                  <span className="font-semibold text-[#1a1a1a]">{taweltiCap} ({zone.taweltiPct}%)</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#bdff00] rounded-full"
                    style={{ width: `${zone.taweltiPct}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Dynamic allocation notice */}
      <div className="mb-5 p-3 bg-blue-50 rounded-xl border border-blue-100 flex items-start gap-2">
        <AlertCircle size={14} className="text-blue-500 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-blue-700">
          <span className="font-semibold">Dynamic Allocation Active — </span>
          Within 3 hours: capped at zone quota. Beyond 3 hours: 100% capacity open. Current time:{" "}
          <span className="font-semibold">5:00 PM</span>
        </p>
      </div>

      {/* Reservations per zone */}
      <div className="space-y-5">
        {activeZones.map(zone => (
          <div key={zone.id} className="bg-white rounded-2xl shadow-sm p-5">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-sm font-semibold">{zone.name}</h2>
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Users size={12} />
                {zone.reservations.reduce((a, r) => a + r.partySize, 0)} guests incoming
              </span>
            </div>

            {zone.reservations.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">No reservations for this zone</p>
            ) : (
              <div className="space-y-3">
                {zone.reservations.map(res => (
                  <ReservationCard key={res.id} res={res} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
