import { useState, useEffect } from "react";
import { useNavigate, useLocation, Outlet } from "react-router";
import {
  Bell,
  Calendar,
  CalendarDays,
  ChartColumn,
  House,
  Info,
  Lightbulb,
  MessageCircle,
  Music2,
  Printer,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Users,
  Volume2,
  X,
  Menu,
  Megaphone,
  ShieldCheck,
  Edit3,
  Check,
  Sparkles,
} from "lucide-react";
import LOGO_SRC from "../../imports/final.jpeg";

export type StaffRole = "owner" | "operations_manager" | "host_cashier";

const INITIAL_NOTIFICATIONS = [
  {
    id: "1",
    type: "booking",
    message: "New booking: Table for 4 · Terrace Zone · 8:00 PM",
    time: "2 min ago",
    read: false,
  },
  {
    id: "2",
    type: "preorder",
    message: "Pre-order confirmed: Grilled Salmon × 2, Salad · Table 3",
    time: "11 min ago",
    read: false,
  },
  {
    id: "3",
    type: "confirmation",
    message: "Guest confirmed arrival for 7:30 PM reservation",
    time: "24 min ago",
    read: true,
  },
  {
    id: "4",
    type: "booking",
    message: "New booking: Table for 2 · Quiet Zone · 9:00 PM",
    time: "1 hr ago",
    read: true,
  },
];

const NAV_ITEMS = [
  { path: "/dashboard/home", icon: House, label: "Home", roles: ["owner", "operations_manager", "host_cashier"] },
  { path: "/dashboard/reservations", icon: CalendarDays, label: "Reservations", roles: ["owner", "operations_manager", "host_cashier"] },
  { path: "/dashboard/info", icon: Info, label: "Venue Profile", roles: ["owner", "operations_manager"] },
  { path: "/dashboard/zones", icon: SlidersHorizontal, label: "Zone Config", roles: ["owner", "operations_manager"] },
  { path: "/dashboard/promotions", icon: Calendar, label: "Promotions", roles: ["owner", "operations_manager"] },
  { path: "/dashboard/upselling", icon: ShoppingBag, label: "Menu & Upsell", roles: ["owner", "operations_manager"] },
  { path: "/dashboard/facilities", icon: Music2, label: "Happenings", roles: ["owner", "operations_manager"] },
  { path: "/dashboard/customers", icon: Users, label: "Customers", roles: ["owner", "operations_manager"] },
  { path: "/dashboard/analytics", icon: ChartColumn, label: "Analytics", roles: ["owner"] },
  { path: "/dashboard/operations", icon: Settings, label: "Operations", roles: ["owner"] },
  { path: "/dashboard/ads", icon: Sparkles, label: "Ads & Growth", roles: ["owner"] },
  { path: "/dashboard/tips", icon: Lightbulb, label: "Tips by Tawelti", roles: ["owner", "operations_manager"] },
];

export function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [role, setRole] = useState<StaffRole>("owner");
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [showNotifications, setShowNotifications] = useState(false);
  const [printAgentConnected, setPrintAgentConnected] = useState(true);
  const [hasUnread, setHasUnread] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // ملاحظات المدير للموظفين
  const [shiftNote, setShiftNote] = useState(
    "Focus today on recommending Grilled Salmon & Truffle Fries in pre-orders. VIP table arriving at 8:30 PM on Terrace."
  );
  const [editingNote, setEditingNote] = useState(false);
  const [tempNote, setTempNote] = useState(shiftNote);

  const visibleNavItems = NAV_ITEMS.filter((item) => item.roles.includes(role));
  const unreadCount = notifications.filter((n) => !n.read).length;

  const isActive = (path: string) => {
    if (path === "/dashboard/home" && location.pathname === "/dashboard") return true;
    return location.pathname === path;
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setHasUnread(false);
  };

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const newNotif = {
        id: Date.now().toString(),
        type: "booking",
        message: `New booking: Table for ${Math.floor(Math.random() * 6) + 2} · ${
          ["Terrace", "Quiet Zone", "View Zone"][Math.floor(Math.random() * 3)]
        } · ${Math.floor(Math.random() * 4) + 7}:${Math.random() > 0.5 ? "30" : "00"} PM`,
        time: "Just now",
        read: false,
      };
      setNotifications((prev) => [newNotif, ...prev.slice(0, 9)]);
      setHasUnread(true);
    }, 45000);
    return () => clearInterval(interval);
  }, []);

  const getNotifColor = (type: string) =>
    type === "booking"
      ? "bg-[#bdff00]"
      : type === "preorder"
      ? "bg-[#00aaff]"
      : "bg-orange-400";

  const primaryMobileTabs = visibleNavItems.slice(0, 4);

  return (
    <div className="flex h-screen bg-[#F9FFF0] overflow-hidden flex-col md:flex-row">
      {/* 1. Desktop Sidebar */}
      <aside className="hidden md:flex w-28 bg-white border-r border-gray-100 flex-col items-center py-4 space-y-1 shadow-sm flex-shrink-0 z-20">
        <div className="mb-3 mt-1">
          <img
            src={LOGO_SRC}
            alt="Tawelti"
            className="w-12 h-12 rounded-xl object-contain drop-shadow-xs"
          />
        </div>
        <div className="flex-1 w-full space-y-1 overflow-y-auto px-2">
          {visibleNavItems.map(({ path, icon: Icon, label }) => (
            <button
              key={path}
              onClick={() => navigate(path)}
              title={label}
              className={`w-full h-14 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all ${
                isActive(path)
                  ? "bg-[#bdff00] text-[#1a1a1a] shadow-sm font-semibold"
                  : "hover:bg-gray-50 text-gray-500 hover:text-gray-800"
              }`}
            >
              <Icon size={20} />
              <span className="text-[10px] leading-tight text-center px-1 truncate w-full">
                {label.split(" ")[0]}
              </span>
            </button>
          ))}
        </div>
      </aside>

      {/* 2. Main Container */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-100 px-3 sm:px-6 py-2.5 sm:py-3 flex flex-wrap justify-between items-center gap-2 shadow-xs z-10 flex-shrink-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="md:hidden flex items-center gap-1.5 mr-1">
              <img src={LOGO_SRC} alt="Tawelti" className="w-8 h-8 rounded-lg object-contain" />
            </div>

            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${
                printAgentConnected
                  ? "bg-green-50 border-green-200 text-green-700"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              <Printer size={13} />
              <span className="hidden sm:inline">Print Agent:</span>
              <span
                className={`w-2 h-2 rounded-full ${
                  printAgentConnected ? "bg-green-500 animate-pulse" : "bg-red-500"
                }`}
              />
              <span className="text-[11px] sm:text-xs">
                {printAgentConnected ? "Connected" : "Offline"}
              </span>
            </div>

            <button
              onClick={() => setPrintAgentConnected((p) => !p)}
              className="text-[11px] sm:text-xs text-gray-400 hover:text-gray-600 underline"
            >
              {printAgentConnected ? "Disconnect" : "Reconnect"}
            </button>
          </div>

          {/* Role Switcher + Action Icons */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-[#F9FFF0] border border-gray-200 rounded-xl px-2.5 py-1">
              <ShieldCheck size={14} className="text-[#075c84]" />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as StaffRole)}
                className="text-xs font-semibold text-[#113e4c] bg-transparent outline-none cursor-pointer"
                title="Switch Staff Role"
              >
                <option value="owner">Owner / GM</option>
                <option value="operations_manager">Operations Mgr</option>
                <option value="host_cashier">Hostess / Cashier</option>
              </select>
            </div>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications((s) => !s);
                  markAllRead();
                }}
                className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
                title="Notifications"
              >
                <Bell
                  size={20}
                  className={hasUnread && unreadCount > 0 ? "text-[#1a1a1a]" : "text-gray-400"}
                />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] rounded-full flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="fixed inset-x-2 top-14 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 w-auto sm:w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/50">
                    <span className="font-semibold text-sm text-gray-800">Notifications</span>
                    <button onClick={() => setShowNotifications(false)}>
                      <X size={16} className="text-gray-400" />
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-gray-400 text-xs">No notifications</div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-3 flex gap-2.5 items-start ${n.read ? "" : "bg-[#F9FFF0]"}`}
                        >
                          <div
                            className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${getNotifColor(
                              n.type
                            )}`}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-800 leading-snug">{n.message}</p>
                            <p className="text-[10px] text-gray-400 mt-0.5">{n.time}</p>
                          </div>
                          <button
                            onClick={() => removeNotification(n.id)}
                            className="text-gray-300 hover:text-gray-500 p-1"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                  {notifications.length > 0 && (
                    <button
                      onClick={markAllRead}
                      className="w-full py-2.5 text-xs text-[#00aaff] hover:bg-gray-50 border-t border-gray-100 font-medium"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>
              )}
            </div>

            <button
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors hidden sm:block"
              title="Sound alerts"
            >
              <Volume2 size={20} className="text-gray-400" />
            </button>

            <button
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              title="Customer Support"
            >
              <MessageCircle size={20} style={{ color: "#00aaff" }} />
            </button>
          </div>
        </header>

        {/* Staff Shift Notes Banner */}
        <div className="bg-[#075c84] text-white px-4 sm:px-6 py-2 flex items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Megaphone size={15} className="text-[#bdff00] flex-shrink-0" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#bdff00] flex-shrink-0">
              Team Note:
            </span>
            {editingNote ? (
              <input
                value={tempNote}
                onChange={(e) => setTempNote(e.target.value)}
                className="flex-1 bg-white/15 border border-white/30 rounded-lg px-2.5 py-1 text-xs text-white outline-none"
              />
            ) : (
              <p className="text-xs truncate">{shiftNote}</p>
            )}
          </div>

          {role !== "host_cashier" && (
            <div>
              {editingNote ? (
                <button
                  onClick={() => {
                    setShiftNote(tempNote);
                    setEditingNote(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#bdff00] text-[#113e4c] text-xs font-bold"
                >
                  <Check size={12} /> Save
                </button>
              ) : (
                <button
                  onClick={() => {
                    setTempNote(shiftNote);
                    setEditingNote(true);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-white/80 hover:text-white"
                >
                  <Edit3 size={12} /> Edit
                </button>
              )}
            </div>
          )}
        </div>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
          <Outlet context={{ role }} />
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-200/80 px-2 py-1.5 flex items-center justify-around z-30 shadow-lg">
          {primaryMobileTabs.map(({ path, icon: Icon, label }) => {
            const active = isActive(path);
            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all ${
                  active ? "text-[#1a1a1a] font-bold" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <div
                  className={`p-1 rounded-lg ${
                    active ? "bg-[#bdff00] text-[#1a1a1a]" : "bg-transparent"
                  }`}
                >
                  <Icon size={18} />
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight truncate max-w-[65px]">
                  {label.split(" ")[0]}
                </span>
              </button>
            );
          })}

          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-gray-400 hover:text-gray-700"
          >
            <div className="p-1 rounded-lg bg-gray-100 text-gray-600">
              <Menu size={18} />
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight">More</span>
          </button>
        </nav>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50 bg-black/40 flex flex-col justify-end">
            <div className="fixed inset-0" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative bg-white rounded-t-3xl p-5 max-h-[82vh] overflow-y-auto shadow-2xl z-10 space-y-4">
              <div className="w-12 h-1 bg-gray-200 rounded-full mx-auto mb-2" />
              <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <img src={LOGO_SRC} alt="Tawelti" className="w-7 h-7 rounded-lg object-contain" />
                  <h3 className="font-bold text-sm text-gray-900">All Sections</h3>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-1">
                {visibleNavItems.map(({ path, icon: Icon, label }) => {
                  const active = isActive(path);
                  return (
                    <button
                      key={path}
                      onClick={() => {
                        navigate(path);
                        setMobileMenuOpen(false);
                      }}
                      className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-center border transition-all ${
                        active
                          ? "bg-[#bdff00] border-[#bdff00] text-[#1a1a1a] font-bold shadow-xs"
                          : "bg-gray-50/60 border-gray-100 text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      <Icon size={20} />
                      <span className="text-[11px] leading-tight truncate w-full">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {showNotifications && (
        <div
          className="fixed inset-0 z-40 bg-black/10 backdrop-blur-2xs"
          onClick={() => setShowNotifications(false)}
        />
      )}
    </div>
  );
}