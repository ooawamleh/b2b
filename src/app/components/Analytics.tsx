import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, Legend
} from "recharts";
import { Calendar, TrendingUp, TrendingDown, Users, Clock, CreditCard, Percent } from "lucide-react";

const bookingsByDay = [
  { date: "2026-09-17", bookings: 12, revenue: 492 },
  { date: "2026-09-18", bookings: 15, revenue: 615 },
  { date: "2026-09-19", bookings: 10, revenue: 410 },
  { date: "2026-09-20", bookings: 18, revenue: 738 },
  { date: "2026-09-21", bookings: 22, revenue: 900 },
  { date: "2026-09-22", bookings: 25, revenue: 1025 },
  { date: "2026-09-23", bookings: 20, revenue: 820 },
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
  { zone: "Terrace", bookings: 52, revenue: 2132 },
  { zone: "Quiet Zone", bookings: 38, revenue: 1558 },
  { zone: "View Zone", bookings: 32, revenue: 1310 },
];

const pieColors = ["#bdff00", "#00aaff", "#7dd3fc"];

const radarData = [
  { metric: "Bookings", Tawelti: 85, target: 100 },
  { metric: "Revenue", Tawelti: 72, target: 100 },
  { metric: "Commitment", Tawelti: 88, target: 100 },
  { metric: "Pre-orders", Tawelti: 65, target: 100 },
  { metric: "Avg Rating", Tawelti: 90, target: 100 },
];

const commitmentByDay = [
  { day: "Mon", rate: 91 }, { day: "Tue", rate: 85 }, { day: "Wed", rate: 87 },
  { day: "Thu", rate: 92 }, { day: "Fri", rate: 78 }, { day: "Sat", rate: 82 },
  { day: "Sun", rate: 88 },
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

function StatCard({ label, value, sub, icon, trend, trendValue, color = "text-[#1a1a1a]", bg = "bg-white" }: StatCardProps) {
  return (
    <div className={`${bg} rounded-2xl shadow-sm p-5`}>
      <div className="flex justify-between items-start mb-3">
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <div className="p-2 bg-gray-50 rounded-xl">{icon}</div>
      </div>
      <p className={`text-2xl font-bold ${color} mb-1`}>{value}</p>
      {sub && <p className="text-[10px] text-gray-400">{sub}</p>}
      {trend && trendValue && (
        <div className={`mt-2 flex items-center gap-1 text-xs font-medium ${trend === "up" ? "text-green-600" : trend === "down" ? "text-red-500" : "text-gray-500"}`}>
          {trend === "up" ? <TrendingUp size={12} /> : trend === "down" ? <TrendingDown size={12} /> : null}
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
          {p.name}: {typeof p.value === "number" && p.name?.toLowerCase().includes("revenue") ? `${p.value.toFixed(3)} JOD` : p.value}
        </p>
      ))}
    </div>
  );
};

export function Analytics() {
  const [startDate, setStartDate] = useState("2026-09-17");
  const [endDate, setEndDate] = useState("2026-09-23");
  const [showAllTime, setShowAllTime] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "zones" | "commitment">("overview");

  const totalBookings = 122;
  const totalRevenue = 5000;
  const avgPartySize = 3.8;
  const avgOrderPrice = 40.9;
  const preOrderRevenue = totalRevenue;
  const taweltiPerPersonFee = totalBookings * 1;
  const taweltiCommission = (preOrderRevenue <= 50 ? preOrderRevenue * 0.10 : preOrderRevenue < 100 ? preOrderRevenue * 0.07 : preOrderRevenue * 0.05);
  const totalTaweltiCost = taweltiPerPersonFee + taweltiCommission;
  const netRevenue = totalRevenue - totalTaweltiCost;
  const preOrderRate = 65;
  const commitmentRate = 87;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-xl font-semibold">Analytics Dashboard</h1>
          <p className="text-xs text-gray-400 mt-0.5">Revenue, bookings, and performance metrics in JOD</p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showAllTime}
              onChange={e => setShowAllTime(e.target.checked)}
              className="w-4 h-4 rounded"
              style={{ accentColor: "#bdff00" }}
            />
            <span className="text-sm text-gray-600">All Time</span>
          </label>

          {!showAllTime && (
            <div className="flex items-center gap-2 bg-white rounded-xl px-4 py-2 shadow-sm border border-gray-100">
              <Calendar size={15} style={{ color: "#00aaff" }} />
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="border-none outline-none text-sm bg-transparent" />
              <span className="text-gray-300">→</span>
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="border-none outline-none text-sm bg-transparent" />
            </div>
          )}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total Bookings"
          value={String(totalBookings)}
          icon={<Users size={16} className="text-[#00aaff]" />}
          trend="up" trendValue="+18%"
          color="text-[#00aaff]"
        />
        <StatCard
          label="Pre-order Revenue"
          value={`${totalRevenue.toLocaleString()} JOD`}
          icon={<CreditCard size={16} className="text-[#bdff00]" />}
          trend="up" trendValue="+12%"
        />
        <StatCard
          label="Avg Order Price"
          value={`${avgOrderPrice.toFixed(3)} JOD`}
          icon={<TrendingUp size={16} className="text-green-500" />}
          sub="Per pre-order transaction"
        />
        <StatCard
          label="Avg Party Size"
          value={String(avgPartySize)}
          icon={<Users size={16} className="text-purple-500" />}
          sub="Guests per reservation"
        />
        <StatCard
          label="Tawelti — Per Booking"
          value={`${taweltiPerPersonFee.toFixed(3)} JOD`}
          icon={<Percent size={16} className="text-orange-500" />}
          sub={`1 JOD × ${totalBookings} bookings`}
          color="text-orange-600"
          bg="bg-orange-50"
        />
        <StatCard
          label="Tawelti — 10% Commission"
          value={`${taweltiCommission.toFixed(3)} JOD`}
          icon={<Percent size={16} className="text-red-500" />}
          sub="10% ≤ 50 JOD · 7% > 50 JOD · 5% ≥ 100 JOD"
          color="text-red-600"
          bg="bg-red-50"
        />
        <StatCard
          label="Total Tawelti Cost"
          value={`${totalTaweltiCost.toFixed(3)} JOD`}
          icon={<CreditCard size={16} className="text-red-600" />}
          sub="Per-booking + commission"
          color="text-red-700"
          bg="bg-red-50"
        />
        <StatCard
          label="Net Revenue (After Fees)"
          value={`${netRevenue.toFixed(3)} JOD`}
          icon={<TrendingUp size={16} className="text-green-600" />}
          sub="Revenue minus all Tawelti costs"
          color="text-green-700"
          bg="bg-green-50"
        />
      </div>

      {/* Rates */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <div className="flex justify-between items-center mb-3">
            <div>
              <p className="text-xs text-gray-500 font-medium">Pre-order Rate</p>
              <p className="text-2xl font-bold text-[#00aaff]">{preOrderRate}%</p>
            </div>
            <div className="w-16 h-16 relative flex items-center justify-center">
              <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#00aaff" strokeWidth="3"
                  strokeDasharray={`${preOrderRate} ${100 - preOrderRate}`} strokeLinecap="round" />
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
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#22c55e" strokeWidth="3"
                  strokeDasharray={`${commitmentRate} ${100 - commitmentRate}`} strokeLinecap="round" />
              </svg>
              <span className="absolute text-xs font-bold text-green-600">{commitmentRate}%</span>
            </div>
          </div>
          <p className="text-xs text-gray-400">Guests who showed up after confirming (no-show rate: {100 - commitmentRate}%)</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white rounded-xl p-1 shadow-sm border border-gray-100 mb-4 w-fit">
        {[
          { key: "overview", label: "Revenue & Bookings" },
          { key: "zones", label: "Zone Breakdown" },
          { key: "commitment", label: "Peak Hours" },
        ].map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key as typeof activeTab)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors ${activeTab === t.key ? "bg-[#bdff00]" : "text-gray-500 hover:bg-gray-100"}`}>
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
                <XAxis dataKey="date" tickFormatter={v => new Date(v).toLocaleDateString("en-US", { weekday: "short" })} tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="bookings" fill="#00aaff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold mb-4">Revenue Trend (JOD)</h2>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={bookingsByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tickFormatter={v => new Date(v).toLocaleDateString("en-US", { weekday: "short" })} tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="revenue" stroke="#bdff00" strokeWidth={2.5} dot={{ r: 4, fill: "#bdff00" }} name="Revenue (JOD)" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold mb-4">Performance Radar</h2>
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11 }} />
                <Radar name="Tawelti" dataKey="Tawelti" stroke="#00aaff" fill="#00aaff" fillOpacity={0.2} />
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
                <Pie data={zoneData} dataKey="revenue" nameKey="zone" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {zoneData.map((_, i) => <Cell key={i} fill={pieColors[i]} />)}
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
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: pieColors[i] }} />
                  <span className="text-sm font-medium w-28">{z.zone}</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${(z.bookings / 122) * 100}%`, backgroundColor: pieColors[i] }} />
                  </div>
                  <span className="text-xs text-gray-500 w-20 text-right">{z.bookings} bookings</span>
                  <span className="text-xs font-semibold text-gray-700 w-24 text-right">{z.revenue.toFixed(3)} JOD</span>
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
            <p className="text-xs text-gray-400 mb-4">Average number of active reservations per hour</p>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={peakHoursData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="bookings" name="Avg Bookings" fill="#bdff00" radius={[4, 4, 0, 0]}>
                  {peakHoursData.map((entry, i) => (
                    <Cell key={i} fill={entry.bookings >= 25 ? "#00aaff" : entry.bookings >= 15 ? "#bdff00" : "#e5e7eb"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-6 mt-3 justify-center text-xs text-gray-500">
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#00aaff]" /> Peak (25+)</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#bdff00]" /> Busy (15-24)</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-gray-200" /> Quiet (&lt;15)</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold mb-4">Commitment Rate by Day</h2>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={commitmentByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 11 }} unit="%" />
                <Tooltip formatter={(v: number) => `${v}%`} />
                <Line type="monotone" dataKey="rate" stroke="#22c55e" strokeWidth={2.5} dot={{ r: 4, fill: "#22c55e" }} name="Commitment Rate" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-5">
            <h2 className="text-sm font-semibold mb-3">Key Insights</h2>
            <div className="space-y-3">
              {[
                { icon: <Clock size={14} className="text-[#00aaff]" />, text: "Peak hours are 7–9 PM. Consider increasing Tawelti quota during off-peak afternoons." },
                { icon: <TrendingDown size={14} className="text-orange-500" />, text: "Friday has the lowest commitment rate (78%). Consider sending re-confirmation earlier on Fridays." },
                { icon: <TrendingUp size={14} className="text-green-500" />, text: "Thursday achieves highest commitment (92%). Friday-dinner pre-orders boost revenue significantly." },
                { icon: <Users size={14} className="text-purple-500" />, text: "View Zone drives 26% of revenue from only 24 seats — highest revenue-per-seat zone." },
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
