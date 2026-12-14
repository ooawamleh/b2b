import { useState } from "react";
import {
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  Users,
  ShoppingBag,
  MessageSquare,
  Phone,
  Lock,
  Ticket,
  UserPlus,
  QrCode,
  X,
  Utensils,
  ShieldAlert,
  Calendar,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

type ResStatus = "pending" | "confirmed" | "seated" | "completed" | "cancelled" | "no_show";

type PreOrderTimingOption =
  | "Same as booking time"
  | "+15 mins after booking"
  | "+30 mins after booking"
  | "+45 mins after booking";

interface Reservation {
  id: string;
  bookingCode: string;
  arrivalPin: string;
  guestName: string;
  phone: string;
  zone: string;
  date: string;
  time: string;
  hoursUntilBooking: number;
  minutesPastBooking: number;
  guests: number;
  status: ResStatus;
  hasPreOrder: boolean;
  preOrderTiming?: PreOrderTimingOption;
  preOrderItems?: string[];
  preOrderTotal?: number;
  preOrderPaid?: boolean;
  notes?: string;
}

interface TicketHolder {
  id: string;
  ticketCode: string;
  arrivalPin: string;
  eventName: string;
  packageName: string;
  guestName: string;
  phone: string;
  ticketsCount: number;
  amountPaid: number;
  checkedIn: boolean;
}

interface WaitlistGuest {
  id: string;
  guestName: string;
  phone: string;
  partySize: number;
  preferredZone: string;
  addedAt: string;
  status: "waiting" | "notified" | "seated";
}

const DEFAULT_OPERATIONS_CANCEL_MSG =
  "Dear Guest, due to an unexpected operational constraint in our dining room, we kindly request your approval to cancel or reschedule your reservation. Please confirm via the Tawelti app.";

function addMinutesToTime(timeStr: string, minsToAdd: number): string {
  const [h, m] = timeStr.split(":").map(Number);
  const totalMins = h * 60 + m + minsToAdd;
  const newH = Math.floor((totalMins % 1440) / 60);
  const newM = totalMins % 60;
  return `${String(newH).padStart(2, "0")}:${String(newM).padStart(2, "0")}`;
}

function getPreOrderExactTime(bookingTime: string, option?: PreOrderTimingOption): string {
  if (!option || option === "Same as booking time") return bookingTime;
  if (option === "+15 mins after booking") return addMinutesToTime(bookingTime, 15);
  if (option === "+30 mins after booking") return addMinutesToTime(bookingTime, 30);
  if (option === "+45 mins after booking") return addMinutesToTime(bookingTime, 45);
  return bookingTime;
}

function getShortOffsetLabel(option?: PreOrderTimingOption): string {
  if (!option || option === "Same as booking time") return "Same time";
  if (option === "+15 mins after booking") return "+15m";
  if (option === "+30 mins after booking") return "+30m";
  if (option === "+45 mins after booking") return "+45m";
  return "";
}

const allReservations: Reservation[] = [
  {
    id: "r1",
    bookingCode: "TW-1041",
    arrivalPin: "4829",
    guestName: "Lina Haddad",
    phone: "+962 79 123 4567",
    zone: "Terrace",
    date: "2026-12-13",
    time: "19:30",
    hoursUntilBooking: 3.5,
    minutesPastBooking: 0,
    guests: 4,
    status: "confirmed",
    hasPreOrder: true,
    preOrderTiming: "+30 mins after booking",
    preOrderItems: ["Grilled Salmon (×2)", "Caesar Salad (×2)", "Lemon & Mint (×4)"],
    preOrderTotal: 52.0,
    preOrderPaid: true,
    notes: "Anniversary dinner — corner table please",
  },
  {
    id: "r2",
    bookingCode: "TW-1042",
    arrivalPin: "6150",
    guestName: "Omar Al-Khatib",
    phone: "+962 78 555 0192",
    zone: "Quiet Zone",
    date: "2026-12-13",
    time: "20:00",
    hoursUntilBooking: 4.0,
    minutesPastBooking: 0,
    guests: 2,
    status: "pending",
    hasPreOrder: false,
  },
  {
    id: "r3",
    bookingCode: "TW-1043",
    arrivalPin: "7391",
    guestName: "Sara Mansour",
    phone: "+962 77 889 3410",
    zone: "View Zone",
    date: "2026-12-13",
    time: "18:30",
    hoursUntilBooking: 1.2,
    minutesPastBooking: 0,
    guests: 6,
    status: "confirmed",
    hasPreOrder: false,
    notes: "Birthday group — bringing a cake",
  },
  {
    id: "r4",
    bookingCode: "TW-1044",
    arrivalPin: "8812",
    guestName: "Zaid Nabulsi",
    phone: "+962 79 441 2233",
    zone: "Terrace",
    date: "2026-12-13",
    time: "17:00",
    hoursUntilBooking: 0,
    minutesPastBooking: 22, // تجاوز الحد الأدنى (15 دقيقة) -> زر No-Show مفعّل بالأحمر
    guests: 3,
    status: "confirmed",
    hasPreOrder: true,
    preOrderTiming: "Same as booking time",
    preOrderItems: ["Mixed Grill Platter (×2)", "Hummos Beiruti (×2)"],
    preOrderTotal: 26.9,
    preOrderPaid: true,
  },
  {
    id: "r5",
    bookingCode: "TW-1045",
    arrivalPin: "2940",
    guestName: "Rami Khoury",
    phone: "+962 78 220 1199",
    zone: "Main Hall",
    date: "2026-12-13",
    time: "17:20",
    hoursUntilBooking: 0,
    minutesPastBooking: 6, // ضمن أول 15 دقيقة -> زر No-Show مقفول (No-Show in 9m)
    guests: 2,
    status: "confirmed",
    hasPreOrder: false,
  },
  {
    id: "r6",
    bookingCode: "TW-1040",
    arrivalPin: "0000",
    guestName: "Nadia Al-Masri",
    phone: "+962 77 334 7812",
    zone: "Terrace",
    date: "2026-12-13",
    time: "16:30",
    hoursUntilBooking: 0,
    minutesPastBooking: 0,
    guests: 4,
    status: "seated",
    hasPreOrder: true,
    preOrderTiming: "+15 mins after booking",
    preOrderItems: ["Ribeye Steak (×2)", "Truffle Fries (×2)"],
    preOrderTotal: 64.4,
    preOrderPaid: true,
  },
  {
    id: "r7",
    bookingCode: "TW-1051",
    arrivalPin: "3109",
    guestName: "Yousef Tarawneh",
    phone: "+962 79 600 1122",
    zone: "Terrace",
    date: "2026-12-14",
    time: "20:30",
    hoursUntilBooking: 28,
    minutesPastBooking: 0,
    guests: 5,
    status: "confirmed",
    hasPreOrder: true,
    preOrderTiming: "+30 mins after booking",
    preOrderItems: ["Mixed Grill Platter (×3)", "Tabbouleh (×2)"],
    preOrderTotal: 37.0,
    preOrderPaid: true,
  },
];

const initialTickets: TicketHolder[] = [
  {
    id: "tk1",
    ticketCode: "EVT-901",
    arrivalPin: "5519",
    eventName: "New Year’s Eve Gala & Live Band",
    packageName: "VIP Stage & Open Buffet",
    guestName: "Kareem Haddadin",
    phone: "+962 79 444 1122",
    ticketsCount: 4,
    amountPaid: 200,
    checkedIn: false,
  },
  {
    id: "tk2",
    ticketCode: "EVT-902",
    arrivalPin: "3308",
    eventName: "Champions League & La Liga Screening",
    packageName: "Match Pass + Mocktail",
    guestName: "Nour Al-Tamimi",
    phone: "+962 78 901 2345",
    ticketsCount: 2,
    amountPaid: 20,
    checkedIn: true,
  },
];

const initialWaitlist: WaitlistGuest[] = [
  {
    id: "wl1",
    guestName: "Hala Sweiss",
    phone: "+962 79 812 3456",
    partySize: 3,
    preferredZone: "Terrace",
    addedAt: "19:15",
    status: "waiting",
  },
];

const statusConfig: Record<ResStatus, { label: string; color: string; dot: string }> = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-700", dot: "bg-yellow-500" },
  confirmed: { label: "Confirmed", color: "bg-[#00aaff]/10 text-[#00aaff]", dot: "bg-[#00aaff]" },
  seated: { label: "Seated", color: "bg-[#bdff00] text-[#1a1a1a]", dot: "bg-green-600" },
  completed: { label: "Completed", color: "bg-gray-100 text-gray-600", dot: "bg-gray-400" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-600", dot: "bg-red-500" },
  no_show: { label: "No-Show", color: "bg-orange-100 text-orange-700", dot: "bg-orange-500" },
};

// الحد الأدنى لمهلة السماح المحددة من تاب Operations (15 دقيقة)
const MIN_GRACE_MINUTES = 15;

export function Reservations() {
  const [section, setSection] = useState<"reservations" | "tickets" | "waitlist">("reservations");
  const [reservations, setReservations] = useState<Reservation[]>(allReservations);
  const [tickets, setTickets] = useState<TicketHolder[]>(initialTickets);
  const [waitlist, setWaitlist] = useState<WaitlistGuest[]>(initialWaitlist);

  // حالة فتح/طي البطاقات (Accordion - مغلقة افتراضياً)
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  // الفلاتر النظيفة (الحالة + التاريخ + البحث + الزون)
  const [filter, setFilter] = useState<string>("all");
  const [selectedDate, setSelectedDate] = useState<string>("2026-12-13");
  const [showAllDates, setShowAllDates] = useState<boolean>(false);
  const [search, setSearch] = useState("");
  const [zoneFilter, setZoneFilter] = useState("all");

  // نافذة التحقق من الوصول (PIN / QR)
  const [verifyTarget, setVerifyTarget] = useState<{
    kind: "reservation" | "ticket";
    id: string;
    guestName: string;
    expectedPin: string;
  } | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  // نافذة طلب الإلغاء (Request to Cancel)
  const [requestCancelRes, setRequestCancelRes] = useState<Reservation | null>(null);
  const [cancelMsgMode, setCancelMsgMode] = useState<"operations_default" | "custom">("operations_default");
  const [customCancelMsg, setCustomCancelMsg] = useState("");
  const [cancelToast, setCancelToast] = useState("");

  // تسجيل الفاتورة عند Checkout
  const [checkoutRes, setCheckoutRes] = useState<Reservation | null>(null);
  const [billAmount, setBillAmount] = useState("");

  // قائمة الانتظار
  const [wlName, setWlName] = useState("");
  const [wlPhone, setWlPhone] = useState("");
  const [wlSize, setWlSize] = useState(2);
  const [wlZone, setWlZone] = useState("Any Zone");

  const zones = ["all", "Terrace", "Quiet Zone", "View Zone", "Main Hall"];

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const updateStatus = (id: string, status: ResStatus) => {
    setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const handleConfirmPinVerification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyTarget) return;
    if (pinInput.trim() !== verifyTarget.expectedPin) {
      setPinError("Invalid Arrival Code. Ask the guest to show their Tawelti Arrival PIN or scan their QR.");
      return;
    }
    if (verifyTarget.kind === "reservation") {
      updateStatus(verifyTarget.id, "seated");
    } else {
      setTickets((prev) =>
        prev.map((t) => (t.id === verifyTarget.id ? { ...t, checkedIn: true } : t))
      );
    }
    setVerifyTarget(null);
    setPinInput("");
    setPinError("");
  };

  const handleQrQuickVerify = () => {
    if (!verifyTarget) return;
    if (verifyTarget.kind === "reservation") {
      updateStatus(verifyTarget.id, "seated");
    } else {
      setTickets((prev) =>
        prev.map((t) => (t.id === verifyTarget.id ? { ...t, checkedIn: true } : t))
      );
    }
    setVerifyTarget(null);
    setPinInput("");
    setPinError("");
  };

  const handleSendCancelRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestCancelRes) return;
    const finalMsg =
      cancelMsgMode === "operations_default"
        ? DEFAULT_OPERATIONS_CANCEL_MSG
        : customCancelMsg.trim() || DEFAULT_OPERATIONS_CANCEL_MSG;

    setCancelToast(
      `Cancellation approval request sent to ${requestCancelRes.guestName}: "${finalMsg}"`
    );
    setRequestCancelRes(null);
    setCustomCancelMsg("");
    setTimeout(() => setCancelToast(""), 5500);
  };

  const dateFiltered = reservations.filter((r) => showAllDates || r.date === selectedDate);

  const filtered = dateFiltered.filter((r) => {
    const matchStatus = filter === "all" || r.status === filter;
    const matchZone = zoneFilter === "all" || r.zone === zoneFilter;
    const matchSearch =
      r.guestName.toLowerCase().includes(search.toLowerCase()) ||
      r.bookingCode.toLowerCase().includes(search.toLowerCase()) ||
      r.zone.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchZone && matchSearch;
  });

  const counts = {
    all: dateFiltered.length,
    pending: dateFiltered.filter((r) => r.status === "pending").length,
    confirmed: dateFiltered.filter((r) => r.status === "confirmed").length,
    seated: dateFiltered.filter((r) => r.status === "seated").length,
    completed: dateFiltered.filter((r) => r.status === "completed").length,
    no_show: dateFiltered.filter((r) => r.status === "no_show").length,
  };

  const addWaitlistGuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wlName.trim() || !wlPhone.trim()) return;
    setWaitlist((prev) => [
      {
        id: `wl-${Date.now()}`,
        guestName: wlName.trim(),
        phone: wlPhone.trim(),
        partySize: wlSize,
        preferredZone: wlZone,
        addedAt: new Date().toTimeString().slice(0, 5),
        status: "waiting",
      },
      ...prev,
    ]);
    setWlName("");
    setWlPhone("");
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {cancelToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#113e4c] text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-[#bdff00] text-xs font-semibold max-w-md">
          {cancelToast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <div>
          <h1 className="text-xl font-bold text-[#113e4c]">Reservations, Event Tickets & Waitlist</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Full daily & future schedule, kitchen pre-order serve times, event check-ins, and walk-in waitlist
          </p>
        </div>

        <div className="flex gap-1 bg-white p-1 rounded-xl border border-gray-200 shadow-xs">
          <button
            onClick={() => setSection("reservations")}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
              section === "reservations" ? "bg-[#bdff00] text-[#113e4c]" : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            Table Reservations ({dateFiltered.length})
          </button>
          <button
            onClick={() => setSection("tickets")}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
              section === "tickets" ? "bg-[#00aaff] text-white" : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Ticket size={13} /> Event Tickets ({tickets.length})
          </button>
          <button
            onClick={() => setSection("waitlist")}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
              section === "waitlist" ? "bg-[#113e4c] text-[#bdff00]" : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <UserPlus size={13} /> Walk-in Waitlist ({waitlist.length})
          </button>
        </div>
      </div>

      {section === "reservations" && (
        <>
          {/* Summary Pills */}
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2.5 mb-4">
            {(["all", "pending", "confirmed", "seated", "completed", "no_show"] as const).map((key) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`p-3 rounded-xl text-left transition-all border-2 ${
                  filter === key ? "border-[#bdff00] bg-[#bdff00]/10" : "border-transparent bg-white shadow-sm"
                }`}
              >
                <p className="text-xl font-bold text-[#113e4c]">{counts[key]}</p>
                <p className="text-xs text-gray-500 capitalize mt-0.5">{key.replace("_", "-")}</p>
              </button>
            ))}
          </div>

          {/* Clean Filter Bar: Search + Date Picker + Zone Pills */}
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <div className="relative flex-1 min-w-[210px]">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search guest name, booking ID, or zone..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-white border border-gray-200 text-xs focus:outline-none focus:border-[#bdff00]"
              />
            </div>

            {/* Date Picker (أساسي لمراجعة حجوزات اليوم أو بكرا أو نهاية الأسبوع) */}
            <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-gray-200 text-xs">
              <Calendar size={14} className="text-[#00aaff]" />
              <input
                type="date"
                disabled={showAllDates}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="font-semibold text-[#113e4c] bg-transparent focus:outline-none disabled:opacity-40"
              />
              <button
                type="button"
                onClick={() => setShowAllDates((prev) => !prev)}
                className={`ml-1 px-2 py-0.5 rounded-md text-[11px] font-bold transition ${
                  showAllDates ? "bg-[#113e4c] text-[#bdff00]" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {showAllDates ? "All Dates" : "By Date"}
              </button>
            </div>

            {/* Zone Filter */}
            <div className="flex gap-1 flex-wrap">
              {zones.map((z) => (
                <button
                  key={z}
                  onClick={() => setZoneFilter(z)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium capitalize transition-colors ${
                    zoneFilter === z ? "bg-[#00aaff] text-white" : "bg-white text-gray-600 border border-gray-200"
                  }`}
                >
                  {z === "all" ? "All Zones" : z}
                </button>
              ))}
            </div>
          </div>

          {/* Compact Accordion Cards List (مغلقة افتراضياً بسطرين فقط وتفتح عند الضغط) */}
          <div className="space-y-2.5">
            {filtered.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center text-xs text-gray-400 border border-gray-100">
                No reservations found for this filter.
              </div>
            ) : (
              filtered.map((res) => {
                const st = statusConfig[res.status];
                const isExpanded = !!expandedIds[res.id];
                const isArrived = res.status === "seated" || res.status === "completed";

                // شروط الإلغاء المباشر مقابل طلب الإلغاء
                const canDirectCancel = !res.hasPreOrder && res.hoursUntilBooking > 2;

                // شرط تفعيل No-Show المرتبط بالحد الأدنى للوقت (15 دقيقة)
                const canMarkNoShow = res.minutesPastBooking >= MIN_GRACE_MINUTES;
                const minsLeftForNoShow = Math.max(0, MIN_GRACE_MINUTES - res.minutesPastBooking);

                const preOrderServeClock = res.hasPreOrder
                  ? getPreOrderExactTime(res.time, res.preOrderTiming)
                  : null;
                const shortOffset = getShortOffsetLabel(res.preOrderTiming);

                return (
                  <div
                    key={res.id}
                    className="bg-white rounded-2xl shadow-2xs border border-gray-100 hover:border-gray-200 transition-all overflow-hidden"
                  >
                    {/* السطران المضغوطان (Compact View) — يفتح التفاصيل عند الضغط */}
                    <div
                      onClick={() => toggleExpand(res.id)}
                      className="px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-gray-50/60 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-9 h-9 rounded-full bg-[#00aaff]/10 text-[#00aaff] flex items-center justify-center font-bold text-xs flex-shrink-0">
                          {res.guestName.split(" ").map((n) => n[0]).join("")}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          {/* السطر 1: الاسم + رقم الحجز + الحالة + شارة البري أوردر بوقت التقديم */}
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-[#113e4c] truncate">
                              {res.guestName}
                            </span>
                            <span className="text-[11px] font-mono bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-semibold">
                              {res.bookingCode}
                            </span>
                            <span
                              className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1 ${st.color}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                              {st.label}
                            </span>
                            {res.hasPreOrder && preOrderServeClock && (
                              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-bold flex items-center gap-1">
                                <ShoppingBag size={10} /> Pre-order · {preOrderServeClock} ({shortOffset})
                              </span>
                            )}
                          </div>

                          {/* السطر 2: الزون + الوقت + عدد الضيوف + حالة الهاتف + عداد Grace/No-Show */}
                          <div className="flex items-center gap-2.5 flex-wrap text-xs text-gray-500">
                            <span className="font-semibold text-gray-700">{res.zone}</span>
                            <span>·</span>
                            <span className="font-bold text-[#075c84]">{res.time}</span>
                            {showAllDates && (
                              <>
                                <span>·</span>
                                <span>{res.date}</span>
                              </>
                            )}
                            <span>·</span>
                            <span className="inline-flex items-center gap-1">
                              <Users size={11} /> {res.guests} guests
                            </span>
                            <span>·</span>
                            {isArrived ? (
                              <span className="inline-flex items-center gap-1 text-green-700 font-semibold">
                                <Phone size={11} /> {res.phone}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-gray-400">
                                <Lock size={10} /> Phone hidden until arrival
                              </span>
                            )}
                            {res.status === "confirmed" && (
                              <>
                                <span>·</span>
                                {canMarkNoShow ? (
                                  <span className="text-red-600 font-bold">
                                    Late {res.minutesPastBooking}m (No-Show ready)
                                  </span>
                                ) : res.minutesPastBooking > 0 ? (
                                  <span className="text-amber-600 font-semibold">
                                    No-Show in {minsLeftForNoShow}m
                                  </span>
                                ) : (
                                  <span className="text-gray-400">Grace: {res.time}</span>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* زر الأكشن الأساسي الواحد على اليمين + أيقونة التوسيع */}
                      <div
                        className="flex items-center gap-2 flex-shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {res.status === "pending" && (
                          <button
                            onClick={() => updateStatus(res.id, "confirmed")}
                            className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#bdff00] text-[#113e4c] text-xs font-bold hover:brightness-95 transition"
                          >
                            <CheckCircle2 size={13} /> Accept
                          </button>
                        )}

                        {res.status === "confirmed" && (
                          <button
                            onClick={() => {
                              setVerifyTarget({
                                kind: "reservation",
                                id: res.id,
                                guestName: res.guestName,
                                expectedPin: res.arrivalPin,
                              });
                              setPinInput("");
                              setPinError("");
                            }}
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#00aaff] text-white text-xs font-bold hover:opacity-90 transition"
                          >
                            <QrCode size={13} /> Verify PIN / QR
                          </button>
                        )}

                        {res.status === "seated" && (
                          <button
                            onClick={() => setCheckoutRes(res)}
                            className="px-3.5 py-2 rounded-xl bg-green-600 text-white text-xs font-bold hover:bg-green-700 transition"
                          >
                            Complete Visit
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleExpand(res.id)}
                          className="p-2 rounded-xl hover:bg-gray-100 text-gray-400"
                          title={isExpanded ? "Collapse details" : "Expand details"}
                        >
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </div>
                    </div>

                    {/* القسم المنسدل (Expanded Details): الطلب المسبق + ملاحظة الضيف + أزرار الإلغاء و No-Show */}
                    {isExpanded && (
                      <div className="px-5 py-4 bg-[#F9FFF0]/50 border-t border-gray-100 space-y-3">
                        <div className="flex flex-wrap justify-between items-start gap-3">
                          <div className="space-y-1.5 text-xs">
                            {res.notes ? (
                              <p className="text-gray-700 flex items-center gap-1.5">
                                <MessageSquare size={13} className="text-[#00aaff]" />
                                <strong>Special Request:</strong> {res.notes}
                              </p>
                            ) : (
                              <p className="text-gray-400 italic">No special seating notes.</p>
                            )}

                            {res.hasPreOrder && res.preOrderItems && (
                              <div className="pt-1 space-y-1.5">
                                <p className="font-bold text-[#113e4c] flex items-center gap-1.5">
                                  <Utensils size={13} className="text-amber-600" />
                                  Kitchen Prep — Serve at {preOrderServeClock} ({res.preOrderTiming}) · Paid:{" "}
                                  <span className="text-[#00aaff]">{res.preOrderTotal?.toFixed(3)} JOD</span>
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {res.preOrderItems.map((item, idx) => (
                                    <span
                                      key={idx}
                                      className="bg-white border border-gray-200 px-2.5 py-1 rounded-lg text-xs font-medium text-gray-700"
                                    >
                                      {item}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* أزرار الإلغاء الثانوي و No-Show المربوط بالوقت */}
                          <div className="flex flex-wrap items-center gap-2">
                            {res.status === "confirmed" && (
                              <button
                                type="button"
                                disabled={!canMarkNoShow}
                                onClick={() => updateStatus(res.id, "no_show")}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                                  canMarkNoShow
                                    ? "bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                                    : "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                                }`}
                              >
                                {canMarkNoShow
                                  ? `Mark No-Show · ${res.minutesPastBooking}m late`
                                  : res.minutesPastBooking > 0
                                  ? `No-Show in ${minsLeftForNoShow}m`
                                  : `No-Show in ${MIN_GRACE_MINUTES}m`}
                              </button>
                            )}

                            {(res.status === "pending" || res.status === "confirmed") && (
                              <>
                                {canDirectCancel ? (
                                  <button
                                    type="button"
                                    onClick={() => updateStatus(res.id, "cancelled")}
                                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-50 text-red-600 border border-red-200 text-xs font-bold hover:bg-red-100"
                                  >
                                    <XCircle size={13} /> Cancel Booking
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRequestCancelRes(res);
                                      setCancelMsgMode("operations_default");
                                      setCustomCancelMsg("");
                                    }}
                                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 text-xs font-bold hover:bg-amber-100"
                                  >
                                    <ShieldAlert size={13} /> Request to Cancel
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* قسم تذاكر الفعاليات (بنفس آلية التحقق PIN / QR وإخفاء الهاتف قبل الدخول) */}
      {section === "tickets" && (
        <div className="space-y-3">
          {tickets.map((tk) => (
            <div key={tk.id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-wrap justify-between items-center gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold bg-[#00aaff]/10 text-[#00aaff] px-2.5 py-0.5 rounded-md">
                    {tk.ticketCode}
                  </span>
                  <h3 className="font-bold text-sm text-[#113e4c]">{tk.guestName}</h3>
                  <span className="text-xs text-gray-500">· {tk.ticketsCount} Ticket(s)</span>
                  <span className="text-[11px] font-semibold bg-[#F9FFF0] border border-[#bdff00] px-2 py-0.5 rounded-md">
                    {tk.packageName}
                  </span>
                </div>
                <p className="text-xs text-gray-600">{tk.eventName}</p>
                <div className="flex items-center gap-3 text-xs pt-1">
                  <span className="font-bold text-green-700">Paid: {tk.amountPaid.toFixed(2)} JOD</span>
                  {tk.checkedIn ? (
                    <span className="inline-flex items-center gap-1 text-green-700 bg-green-50 px-2 py-0.5 rounded font-semibold">
                      <Phone size={11} /> {tk.phone}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                      <Lock size={11} /> Phone hidden until Ticket PIN / QR Check-in
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={() => {
                  if (tk.checkedIn) return;
                  setVerifyTarget({
                    kind: "ticket",
                    id: tk.id,
                    guestName: tk.guestName,
                    expectedPin: tk.arrivalPin,
                  });
                  setPinInput("");
                  setPinError("");
                }}
                disabled={tk.checkedIn}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                  tk.checkedIn
                    ? "bg-green-100 text-green-800 cursor-default"
                    : "bg-[#bdff00] text-[#113e4c] hover:brightness-95"
                }`}
              >
                <QrCode size={14} />
                {tk.checkedIn ? "✓ Checked In" : "Check-in Ticket (PIN / QR)"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* قسم قائمة الانتظار */}
      {section === "waitlist" && (
        <div className="space-y-4">
          <form onSubmit={addWaitlistGuest} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm grid sm:grid-cols-5 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold mb-1">Guest Name *</label>
              <input value={wlName} onChange={(e) => setWlName(e.target.value)} className="w-full px-3 py-2 rounded-lg border text-xs" placeholder="Walk-in guest" required />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Phone *</label>
              <input value={wlPhone} onChange={(e) => setWlPhone(e.target.value)} className="w-full px-3 py-2 rounded-lg border text-xs" placeholder="07X XXX XXXX" required />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Party Size</label>
              <input type="number" min={1} value={wlSize} onChange={(e) => setWlSize(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Preferred Zone</label>
              <select value={wlZone} onChange={(e) => setWlZone(e.target.value)} className="w-full px-3 py-2 rounded-lg border text-xs">
                <option>Any Zone</option>
                <option>Terrace</option>
                <option>Quiet Zone</option>
                <option>View Zone</option>
              </select>
            </div>
            <button type="submit" className="py-2 px-4 rounded-xl bg-[#bdff00] text-xs font-bold">
              + Add to Waitlist
            </button>
          </form>

          <div className="space-y-2.5">
            {waitlist.map((w) => (
              <div key={w.id} className="bg-white rounded-2xl p-4 border border-gray-100 flex flex-wrap justify-between items-center gap-3">
                <div>
                  <p className="font-bold text-sm text-[#113e4c]">{w.guestName} · <span className="text-[#00aaff]">{w.partySize} Guests</span></p>
                  <p className="text-xs text-gray-500">Zone: {w.preferredZone} · Added at {w.addedAt} · {w.phone}</p>
                </div>
                <div className="flex gap-2">
                  {w.status === "waiting" && (
                    <button
                      onClick={() => setWaitlist((prev) => prev.map((x) => (x.id === w.id ? { ...x, status: "notified" } : x)))}
                      className="px-3 py-1.5 rounded-lg bg-[#00aaff] text-white text-xs font-semibold"
                    >
                      Notify Table Ready
                    </button>
                  )}
                  <button
                    onClick={() => setWaitlist((prev) => prev.map((x) => (x.id === w.id ? { ...x, status: "seated" } : x)))}
                    className="px-3 py-1.5 rounded-lg bg-[#bdff00] text-xs font-bold"
                  >
                    {w.status === "seated" ? "Seated ✓" : "Seat Now"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal 1: Verify Arrival PIN or Scan QR */}
      {verifyTarget && (
        <form onSubmit={handleConfirmPinVerification} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg text-[#113e4c]">
                {verifyTarget.kind === "ticket" ? "Verify Event Ticket Check-in" : "Verify Guest Arrival"}
              </h3>
              <button type="button" onClick={() => setVerifyTarget(null)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              Enter the <strong>Arrival PIN</strong> displayed on <strong>{verifyTarget.guestName}</strong>’s Tawelti screen or scan their QR Code to unlock their phone number and confirm check-in.
              <span className="block text-[#075c84] font-semibold mt-1">(Demo PIN: {verifyTarget.expectedPin})</span>
            </p>
            <input
              autoFocus
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                setPinError("");
              }}
              placeholder="Enter 4-digit Arrival PIN"
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 font-mono text-center text-lg font-bold tracking-widest"
            />
            {pinError && <p className="text-xs text-red-600 font-medium">{pinError}</p>}

            <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={handleQrQuickVerify}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#075c84] text-white text-xs font-semibold"
              >
                <QrCode size={14} className="text-[#bdff00]" /> Scan Guest QR Instead
              </button>
              <div className="flex gap-2">
                <button type="button" onClick={() => setVerifyTarget(null)} className="px-4 py-2 rounded-xl border text-xs font-semibold">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#bdff00] text-xs font-bold">
                  Verify & Unlock
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Modal 2: Request to Cancel */}
      {requestCancelRes && (
        <form onSubmit={handleSendCancelRequest} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-lg text-[#113e4c]">Request Guest Cancellation Approval</h3>
                <p className="text-xs text-amber-700 font-medium">
                  {requestCancelRes.hasPreOrder
                    ? "Paid Pre-order reservation — requires guest approval"
                    : "Less than 2 hours before booking — requires guest approval"}
                </p>
              </div>
              <button type="button" onClick={() => setRequestCancelRes(null)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            <div className="space-y-2.5">
              <label
                className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer ${
                  cancelMsgMode === "operations_default" ? "border-[#113e4c] bg-[#F9FFF0]" : "border-gray-200"
                }`}
              >
                <input
                  type="radio"
                  checked={cancelMsgMode === "operations_default"}
                  onChange={() => setCancelMsgMode("operations_default")}
                  className="mt-0.5"
                />
                <div className="text-xs">
                  <span className="font-bold text-[#113e4c] block">
                    Use Default Message from Operations Tab
                  </span>
                  <span className="text-gray-600 italic mt-1 block">
                    “{DEFAULT_OPERATIONS_CANCEL_MSG}”
                  </span>
                </div>
              </label>

              <label
                className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer ${
                  cancelMsgMode === "custom" ? "border-[#113e4c] bg-[#F9FFF0]" : "border-gray-200"
                }`}
              >
                <input
                  type="radio"
                  checked={cancelMsgMode === "custom"}
                  onChange={() => setCancelMsgMode("custom")}
                  className="mt-0.5"
                />
                <div className="text-xs flex-1">
                  <span className="font-bold text-[#113e4c] block mb-1.5">
                    Write a Custom Message to {requestCancelRes.guestName}
                  </span>
                  {cancelMsgMode === "custom" && (
                    <textarea
                      required
                      rows={3}
                      value={customCancelMsg}
                      onChange={(e) => setCustomCancelMsg(e.target.value)}
                      placeholder="Write your personalized apology and reason..."
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-xs"
                    />
                  )}
                </div>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setRequestCancelRes(null)} className="px-4 py-2 rounded-xl border text-xs font-semibold">
                Back
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#bdff00] text-[#113e4c] text-xs font-bold">
                Send Request to Guest
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Modal 3: Optional Bill Logging at Checkout */}
      {checkoutRes && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="font-bold text-lg text-[#113e4c]">Complete Visit — {checkoutRes.guestName}</h3>
            <p className="text-xs text-gray-500">
              Optionally log the final table bill amount (JOD) to update customer average spend & venue analytics.
            </p>
            <div>
              <label className="block text-xs font-semibold mb-1">Final Bill Amount (JOD — Optional)</label>
              <input
                type="number"
                step="0.01"
                value={billAmount}
                onChange={(e) => setBillAmount(e.target.value)}
                placeholder={checkoutRes.preOrderTotal ? String(checkoutRes.preOrderTotal) : "e.g. 42.50"}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setCheckoutRes(null)} className="px-4 py-2 rounded-xl border text-xs font-semibold">
                Cancel
              </button>
              <button
                onClick={() => {
                  updateStatus(checkoutRes.id, "completed");
                  setCheckoutRes(null);
                  setBillAmount("");
                }}
                className="px-4 py-2 rounded-xl bg-[#bdff00] text-xs font-bold"
              >
                Complete Visit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}