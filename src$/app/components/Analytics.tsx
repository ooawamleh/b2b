import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, Legend
} from "recharts";
import {
  Calendar,
  TrendingUp,
  TrendingDown,
  Users,
  Clock,
  CreditCard,
  Percent,
  Receipt,
  XCircle,
  Award,
  Flame,
} from "lucide-react";

const bookingsByDay = [
  { date: "2026-09-17", bookings: 12, revenue: 710 },
  { date: "2026-09-18", bookings: 15, revenue: 890 },
  { date: "2026-09-19", bookings: 10, revenue: 620 },
  { date: "2026-09-20", bookings: 18, revenue: 1080 },
  { date: "2026-09-21", bookings: 22, revenue: 1320 },
  { date: "2026-09-22", bookings: 25, revenue: 1510 },
  { date: "2026-09-23", bookings: 20, revenue: 1213.5 },
];

const peakHoursData = [
  { hour: "12:00", bookings: 8 },
  { hour: "13:00", bookings: 14 },
  { hour: "14:00", bookings: 11 },
  { hour: "15:00", bookings: 6 },
  { hour: "16:00", bookings: 4 },
  { hour: "17:00", bookings: 7 },
  { hour: "18:00", bookings: 18 },
  { hour: "19:00", bookings: 28 },
  { hour: "20:00", bookings: 32 },
  { hour: "21:00", bookings: 25 },
  { hour: "22:00", bookings: 14 },
  { hour: "23:00", bookings: 6 },
];

const zoneData = [
  { zone: "Terrace", bookings: 52, revenue: 3120 },
  { zone: "Quiet Zone", bookings: 38, revenue: 2280 },
  { zone: "View Zone", bookings: 32, revenue: 1943.5 },
];

const pieColors = ["#bdff00", "#00aaff", "#7dd3fc"];

const radarData = [
  { metric: "Bookings", Tawelti: 88, target: 100 },
  { metric: "Revenue", Tawelti: 84, target: 100 },
  { metric: "Commitment", Tawelti: 94, target: 100 },
  { metric: "Pre-orders", Tawelti: 65, target: 100 },
  { metric: "Avg Rating", Tawelti: 92, target: 100 },
];

const commitmentByDay = [
  { day: "Mon", rate: 95 }, { day: "Tue", rate: 92 }, { day: "Wed", rate: 94 },
  { day: "Thu", rate: 96 }, { day: "Fri", rate: 89 }, { day: "Sat", rate: 91 },
  { day: "Sun", rate: 94 },
];

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  color?: string;
  bg?: string;
}

function StatCard({
  label,
  value,
  sub,
  icon,
  trend,
  trendValue,
  color = "text-[#1a1a1a]",
  bg = "bg-white",
}: StatCardProps) {
  return (
    <div className={`${bg} rounded-2xl shadow-sm p-5`}>
      <div className="flex justify-between items-start mb-3">
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <div className="p-2 bg-gray-50 rounded-xl">{icon}</div>
      </div>
      <p className={`text-2xl font-bold ${color} mb-1`}>{value}</p>
      {sub && <p className="text-[10px] text-gray-400">{sub}</p>}
      {trend && trendValue && (
        <div
          className={`mt-2 flex items-center gap-1 text-xs font-medium ${
            trend === "up"
              ? "text-green-600"
              : trend === "down"
              ? "text-red-500"
              : "text-gray-500"
          }`}
        >
          {trend === "up" ? (
            <TrendingUp size={12} />
          ) : trend === "down" ? (
            <TrendingDown size={12} />
          ) : null}
          {trendValue} vs last week
        </div>
      )}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 px-4 py-3 text-sm">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-medium">
          {p.name}:{" "}
          {typeof p.value === "number" &&
          p.name?.toLowerCase().includes("revenue")
            ? `${p.value.toFixed(3)} JOD`
            : p.value}
        </p>
      ))}
    </div>
  );
};

// حساب عمولة طاولتي الدقيقة: 10% لأول 50 JOD ثم 5% لما فوقها بسقف أعلى 35 JOD لكل طلب
function computeOrderCommission(netAmount: number, cap = 35): number {
  if (netAmount <= 0) return 0;
  const raw =
    netAmount <= 50
      ? netAmount * 0.1
      : 50 * 0.1 + (netAmount - 50) * 0.05;
  return Math.min(raw, cap);
}

export function Analytics() {
  const [startDate, setStartDate] = useState("2026-09-17");
  const [endDate, setEndDate] = useState("2026-09-23");
  const [showAllTime, setShowAllTime] = useState(false);
  const [taxIncludedInPrices, setTaxIncludedInPrices] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "zones" | "commitment">("overview");

  const totalBookings = 122;
  const preorderOrdersCount = 79;
  const regularBookingsCount = 43; // حجوزات عادية بدون بري أوردر
  const regularBookingGuests = 150;

  // 1. إيرادات الطلبات المسبقة (Pre-orders)
  const grossPreOrderRevenue = 3000;
  const taxAndServiceMultiplier = 1.21;
  const commissionablePreOrderRevenue = taxIncludedInPrices
    ? grossPreOrderRevenue / taxAndServiceMultiplier
    : grossPreOrderRevenue;
  const avgPreOrderPrice = commissionablePreOrderRevenue / preorderOrdersCount;

  // 2. إيرادات الفواتير العادية (المش بري أوردر - المسجلة عند الـ Checkout)
  const avgRegularBill = 35;
  const regularBookingsRevenue = regularBookingsCount * avgRegularBill; // 1,505 JOD

  // 3. إجمالي الدخل الكلي للمطعم من طاولتي (Pre-orders + Regular Bookings)
  const totalGrossRevenue = grossPreOrderRevenue + regularBookingsRevenue; // 4,505 JOD

  // 4. تكاليف وعمولات طاولتي
  const taweltiPerPersonFee = regularBookingGuests * 1; // 1 JOD لكل ضيف في الحجوزات العادية
  const taweltiCommission =
    preorderOrdersCount * computeOrderCommission(avgPreOrderPrice, 38);
  const totalTaweltiCost = taweltiPerPersonFee + taweltiCommission;

  // 5. صافي الدخل الإجمالي بعد خصم كل تكاليف طاولتي
  const totalNetRevenue = totalGrossRevenue - totalTaweltiCost;

  const avgPartySize = 3.5;
  const preOrderRate = 65;
  const commitmentRate = 94;
  const cancellationRate = 2.4; // نسبة إلغاء منخفضة جداً

  // سجل الطلبات المسبقة الفعلية لحساب Top 5 Best Sellers ديناميكياً حسب عدد مرات الطلب
  const recordedPreOrderItems = [
    { nameEn: "Mixed Grill Platter", nameAr: "مشاوي مشكلة", category: "Assorted Grilled Meats", price: 9.5, qty: 68, image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&auto=format&fit=crop&q=80" },
    { nameEn: "Hummos Beiruti", nameAr: "حمص بيروتي", category: "Cold Appetizers", price: 3.95, qty: 61, image: "https://images.unsplash.com/photo-1577906096429-f73c2c312435?w=400&auto=format&fit=crop&q=80" },
    { nameEn: "Spicy Potatoes with Coriander", nameAr: "بطاطا حارة", category: "Hot Appetizers", price: 4.25, qty: 54, image: "https://images.unsplash.com/photo-1576107232684-1279f3908594?w=400&auto=format&fit=crop&q=80" },
    { nameEn: "Fresh Lemon & Mint", nameAr: "ليمون بالنعنع طازج", category: "Hot & Cold Beverages", price: 3.5, qty: 49, image: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=400&auto=format&fit=crop&q=80" },
    { nameEn: "Ribeye Steak & Mushroom Sauce", nameAr: "ريب آي ستيك مع الفطر", category: "Main Course", price: 27.95, qty: 37, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400&auto=format&fit=crop&q=80" },
    { nameEn: "Tabbouleh", nameAr: "تبولة", category: "Cold Appetizers", price: 4.25, qty: 31, image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&auto=format&fit=crop&q=80" },
    { nameEn: "Osmalieh with Ashta Cream", nameAr: "عثمانية بالقشطة", category: "Desserts & Sweets", price: 4.95, qty: 26, image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&auto=format&fit=crop&q=80" },
  ];

  // تجميع وترتيب الأصناف تنازلياً حسب عدد مرات الطلب وأخذ أول 5
  const top5BestSellers = [...recordedPreOrderItems]
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  const maxOrderCount = top5BestSellers[0]?.qty || 1;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-xl font-semibold">Analytics Dashboard</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Combined Pre-order & Regular Checkout revenue, capped commissions, and low cancellation metrics in JOD
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded-xl border border-gray-100 shadow-sm">
            <input
              type="checkbox"
              checked={taxIncludedInPrices}
              onChange={(e) => setTaxIncludedInPrices(e.target.checked)}
              className="w-4 h-4 rounded"
              style={{ accentColor: "#00aaff" }}
            />
            <span className="text-xs font-semibold text-gray-700">
              Prices Include Tax (Exclude 21% Tax/Service)
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showAllTime}
              onChange={(e) => setShowAllTime(e.target.checked)}
              className="w-4 h-4 rounded"
              style={{ accentColor: "#bdff00" }}
            />
            <span className="text-sm text-gray-600">All Time</span>
          </label>

          {!showAllTime && (
            <div className="flex items-center gap-2 bg-white rounded-xl px-4 py-2 shadow-sm border border-gray-100">
              <Calendar size={15} style={{ color: "#00aaff" }} />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border-none outline-none text-sm bg-transparent"
              />
              <span className="text-gray-300">→</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border-none outline-none text-sm bg-transparent"
              />
            </div>
          )}
        </div>
      </div>

      {/* KPI Grid (يشمل فواتير الحجوزات العادية + إجمالي الدخل + صافي الربح) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total Bookings"
          value={String(totalBookings)}
          sub={`${preorderOrdersCount} pre-order · ${regularBookingsCount} regular`}
          icon={<Users size={16} className="text-[#00aaff]" />}
          trend="up"
          trendValue="+18%"
          color="text-[#00aaff]"
        />
        <StatCard
          label="Pre-order Revenue"
          value={`${grossPreOrderRevenue.toLocaleString()} JOD`}
          icon={<CreditCard size={16} className="text-[#bdff00]" />}
          sub={`Avg Net Pre-order: ${avgPreOrderPrice.toFixed(3)} JOD`}
          trend="up"
          trendValue="+12%"
        />
        <StatCard
          label="Avg Regular Bill (Non-Preorder)"
          value={`${avgRegularBill.toFixed(3)} JOD`}
          icon={<Receipt size={16} className="text-indigo-500" />}
          sub={`Logged at checkout (${regularBookingsCount} tables)`}
        />
        <StatCard
          label="Regular Bookings Revenue"
          value={`${regularBookingsRevenue.toLocaleString(undefined, { minimumFractionDigits: 3 })} JOD`}
          icon={<TrendingUp size={16} className="text-indigo-600" />}
          sub="Walk-in / standard table checkout bills"
          color="text-indigo-700"
        />
        <StatCard
          label="Total Gross Revenue"
          value={`${totalGrossRevenue.toLocaleString(undefined, { minimumFractionDigits: 3 })} JOD`}
          icon={<CreditCard size={16} className="text-emerald-600" />}
          sub="Pre-orders + Regular Bookings combined"
          color="text-emerald-800"
          bg="bg-emerald-50/60"
        />
        <StatCard
          label="Tawelti — Per Guest Fee"
          value={`${taweltiPerPersonFee.toFixed(3)} JOD`}
          icon={<Percent size={16} className="text-orange-500" />}
          sub={`1 JOD × ${regularBookingGuests} non-preorder guests`}
          color="text-orange-600"
          bg="bg-orange-50"
        />
        <StatCard
          label="Tawelti — Pre-order Commission"
          value={`${taweltiCommission.toFixed(3)} JOD`}
          icon={<Percent size={16} className="text-red-500" />}
          sub="10% first 50 JOD · 5% above · 35 JOD cap"
          color="text-red-600"
          bg="bg-red-50"
        />
        <StatCard
          label="Total Net Revenue (After Fees)"
          value={`${totalNetRevenue.toLocaleString(undefined, { minimumFractionDigits: 3 })} JOD`}
          icon={<TrendingUp size={16} className="text-green-600" />}
          sub={`Total Gross (${totalGrossRevenue.toFixed(1)}) − Tawelti (${totalTaweltiCost.toFixed(1)})`}
          color="text-green-700"
          bg="bg-green-50"
        />
      </div>

      {/* Rates (Pre-order Rate + Commitment Rate + Low Cancellation Rate) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-center mb-3">
            <div>
              <p className="text-xs text-gray-500 font-medium">Pre-order Rate</p>
              <p className="text-2xl font-bold text-[#00aaff]">{preOrderRate}%</p>
            </div>
            <div className="w-16 h-16 relative flex items-center justify-center">
              <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.9"
                  fill="none"
                  stroke="#00aaff"
                  strokeWidth="3"
                  strokeDasharray={`${preOrderRate} ${100 - preOrderRate}`}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-xs font-bold text-[#00aaff]">{preOrderRate}%</span>
            </div>
          </div>
          <p className="text-xs text-gray-400">Of reservations included a pre-order</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-center mb-3">
            <div>
              <p className="text-xs text-gray-500 font-medium">Guest Commitment Rate</p>
              <p className="text-2xl font-bold text-green-600">{commitmentRate}%</p>
            </div>
            <div className="w-16 h-16 relative flex items-center justify-center">
              <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.9"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="3"
                  strokeDasharray={`${commitmentRate} ${100 - commitmentRate}`}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-xs font-bold text-green-600">{commitmentRate}%</span>
            </div>
          </div>
          <p className="text-xs text-gray-400">
            Guests who showed up after confirming (Avg party: {avgPartySize})
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-5 border border-emerald-100">
          <div className="flex justify-between items-center mb-3">
            <div>
              <p className="text-xs text-gray-500 font-medium">Cancellation Rate</p>
              <p className="text-2xl font-bold text-emerald-600">{cancellationRate}%</p>
            </div>
            <div className="w-16 h-16 relative flex items-center justify-center">
              <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.9"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3"
                  strokeDasharray={`${cancellationRate} ${100 - cancellationRate}`}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-[11px] font-bold text-emerald-600">
                {cancellationRate}%
              </span>
            </div>
          </div>
          <p className="text-xs text-emerald-700 font-medium flex items-center gap-1">
            <XCircle size={12} /> Ultra-low cancellation rate (only 3 out of 125 bookings)
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white rounded-xl p-1 shadow-sm border border-gray-100 mb-4 w-fit">
        {[
          { key: "overview", label: "Revenue & Bookings" },
          { key: "zones", label: "Zone Breakdown" },
          { key: "commitment", label: "Peak Hours" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key as typeof activeTab)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
              activeTab === t.key ? "bg-[#bdff00]" : "text-gray-500 hover:bg-gray-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold mb-4">Bookings Over Time</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={bookingsByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(v) =>
                    new Date(v).toLocaleDateString("en-US", { weekday: "short" })
                  }
                  tick={{ fontSize: 11 }}
                />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="bookings" fill="#00aaff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold mb-4">Combined Revenue Trend (JOD)</h2>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={bookingsByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(v) =>
                    new Date(v).toLocaleDateString("en-US", { weekday: "short" })
                  }
                  tick={{ fontSize: 11 }}
                />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#bdff00"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#bdff00" }}
                  name="Revenue (JOD)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold mb-4">Performance Radar</h2>
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11 }} />
                <Radar
                  name="Tawelti"
                  dataKey="Tawelti"
                  stroke="#00aaff"
                  fill="#00aaff"
                  fillOpacity={0.2}
                />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold mb-1">Guest Commitment Rate by Day</h2>
            <p className="text-xs text-gray-400 mb-4">% of reservations where guest showed up</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={commitmentByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 11 }} unit="%" />
                <Tooltip formatter={(v: number) => `${v}%`} />
                <Bar dataKey="rate" fill="#bdff00" radius={[4, 4, 0, 0]} name="Commitment %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {/* Top 5 Best Sellers (حسب عدد مرات الطلب) */}
          <div className="bg-white rounded-2xl shadow-sm p-5 lg:col-span-2 border border-[#e8eedf]">
            <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
              <div>
                <h2 className="text-sm font-bold text-[#113e4c] flex items-center gap-2">
                  <Award size={17} className="text-[#00aaff]" />
                  Top 5 Best Sellers (Ranked by Order Frequency)
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Most ordered dishes across Tawelti pre-orders — use these insights to build upselling pairings or BOGO deals
                </p>
              </div>
              <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#F9FFF0] border border-[#bdff00] text-[#113e4c]">
                Sorted by Total Times Ordered
              </span>
            </div>

            <div className="space-y-3">
              {top5BestSellers.map((dish, index) => {
                const barWidthPct = Math.round((dish.qty / maxOrderCount) * 100);
                const generatedRevenue = dish.qty * dish.price;

                return (
                  <div
                    key={dish.nameEn}
                    className="p-3 rounded-xl border border-gray-100 bg-[#F9FFF0]/40 hover:bg-[#F9FFF0] transition flex flex-wrap sm:flex-nowrap items-center gap-3.5"
                  >
                    {/* Rank Badge */}
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold flex-shrink-0 ${
                        index === 0
                          ? "bg-[#bdff00] text-[#113e4c]"
                          : index === 1
                          ? "bg-[#00aaff] text-white"
                          : index === 2
                          ? "bg-[#113e4c] text-[#bdff00]"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      #{index + 1}
                    </div>

                    {/* Dish Thumbnail */}
                    <img
                      src={dish.image}
                      alt={dish.nameEn}
                      className="w-12 h-12 rounded-xl object-cover flex-shrink-0 border border-gray-200"
                    />

                    {/* Dish Info + Progress Bar */}
                    <div className="flex-1 min-w-[180px]">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-sm text-[#113e4c]">{dish.nameEn}</p>
                        <span className="text-xs text-gray-500">({dish.nameAr})</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-gray-200 text-gray-500">
                          {dish.category}
                        </span>
                      </div>

                      <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${barWidthPct}%`,
                            backgroundColor: index === 0 ? "#00aaff" : "#bdff00",
                          }}
                        />
                      </div>
                    </div>

                    {/* Order Count & Revenue Stats */}
                    <div className="flex items-center gap-4 flex-shrink-0 ml-auto">
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-[#113e4c] flex items-center justify-end gap-1">
                          {index === 0 && <Flame size={14} className="text-orange-500" />}
                          {dish.qty} orders
                        </p>
                        <p className="text-[11px] text-gray-400">
                          {generatedRevenue.toFixed(2)} JOD sales
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === "zones" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold mb-4">Bookings by Zone</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={zoneData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="zone" tick={{ fontSize: 11 }} width={80} />
                <Tooltip />
                <Bar dataKey="bookings" fill="#00aaff" radius={[0, 4, 4, 0]} name="Bookings" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold mb-4">Revenue Distribution by Zone</h2>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={zoneData}
                  dataKey="revenue"
                  nameKey="zone"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {zoneData.map((_, i) => (
                    <Cell key={i} fill={pieColors[i]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => `${v.toFixed(3)} JOD`} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5 lg:col-span-2">
            <h2 className="text-sm font-semibold mb-4">Zone Summary</h2>
            <div className="space-y-3">
              {zoneData.map((z, i) => (
                <div key={z.zone} className="flex items-center gap-4">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: pieColors[i] }}
                  />
                  <span className="text-sm font-medium w-28">{z.zone}</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${(z.bookings / 122) * 100}%`,
                        backgroundColor: pieColors[i],
                      }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 w-20 text-right">
                    {z.bookings} bookings
                  </span>
                  <span className="text-xs font-semibold text-gray-700 w-24 text-right">
                    {z.revenue.toFixed(3)} JOD
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "commitment" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl shadow-sm p-5 lg:col-span-2">
            <h2 className="text-sm font-semibold mb-1">Peak Booking Hours</h2>
            <p className="text-xs text-gray-400 mb-4">
              Average number of active reservations per hour
            </p>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={peakHoursData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="bookings" name="Avg Bookings" fill="#bdff00" radius={[4, 4, 0, 0]}>
                  {peakHoursData.map((entry, i) => (
                    <Cell
                      key={i}
                      fill={
                        entry.bookings >= 25
                          ? "#00aaff"
                          : entry.bookings >= 15
                          ? "#bdff00"
                          : "#e5e7eb"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold mb-4">Commitment Rate by Day</h2>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={commitmentByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 11 }} unit="%" />
                <Tooltip formatter={(v: number) => `${v}%`} />
                <Line
                  type="monotone"
                  dataKey="rate"
                  stroke="#22c55e"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#22c55e" }}
                  name="Commitment Rate"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold mb-3">Key Insights</h2>
            <div className="space-y-3">
              {[
                {
                  icon: <Clock size={14} className="text-[#00aaff]" />,
                  text: "Peak hours are 7–9 PM. Consider launching a Happy Hour promo between 4–7 PM to boost off-peak occupancy.",
                },
                {
                  icon: <TrendingDown size={14} className="text-emerald-600" />,
                  text: "Cancellation rate stands at just 2.4% thanks to automated 1.5-hour pre-arrival re-confirmation prompts.",
                },
                {
                  icon: <TrendingUp size={14} className="text-green-500" />,
                  text: "Regular non-preorder tables added 2,343.500 JOD (54.500 JOD avg bill) to your total net earnings.",
                },
                {
                  icon: <Users size={14} className="text-purple-500" />,
                  text: "View Zone drives highest revenue-per-seat across both pre-order and regular bookings.",
                },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2.5 p-3 bg-[#F9FFF0] rounded-xl">
                  <div className="mt-0.5 flex-shrink-0">{item.icon}</div>
                  <p className="text-xs text-gray-600">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}