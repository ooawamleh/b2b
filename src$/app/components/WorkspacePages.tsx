import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Plus, Music2, MessageSquare, Phone, Save, CheckCircle2, Trash2,
  CalendarDays, Settings, Tag, BarChart3, Info, SlidersHorizontal,
  Lightbulb, ShoppingBag, X, QrCode, PauseCircle, PlayCircle,
  Lock, Ban, Download, Send, Sparkles, Search, Upload, UserPlus, Gift, 
  AlertTriangle, Calendar, FileSpreadsheet, ChevronRight,
  Megaphone, TrendingUp, Eye, MousePointerClick, 
  CalendarCheck, CreditCard, Clock, Award, LayoutTemplate, Check, MapPin
} from 'lucide-react';
import { INITIAL_ZUWADEH_MENU, MenuCategoryGroup } from '../../data/zuwwadehMenu';

const Card = ({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) => (
  <section className="bg-white rounded-2xl border border-[#e8eedf] p-6 md:p-7 shadow-sm">
    <div className="mb-5">
      <h2 className="font-semibold text-[#113e4c] text-lg">{title}</h2>
      {desc && <p className="text-sm text-slate-500 mt-1">{desc}</p>}
    </div>
    {children}
  </section>
);

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="block space-y-1.5">
    <span className="text-sm font-medium text-slate-600">{label}</span>
    {children}
  </label>
);

const input = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#00aaff]';
const Btn = ({ children, onClick, type = 'button' }: { children: React.ReactNode; onClick?: () => void; type?: 'button' | 'submit' }) => (
  <button type={type} onClick={onClick} className="inline-flex items-center gap-2 rounded-xl bg-[#bdff00] px-4 py-2.5 text-sm font-semibold text-[#113e4c] hover:brightness-95 transition">
    {children}
  </button>
);

const today = () => new Date().toISOString().slice(0, 10);

function detectNationality(phone: string) {
  const clean = phone.replace(/\s+/g, '');
  if (clean.startsWith('07') || clean.startsWith('+962')) return '🇯🇴 Jordan';
  if (clean.startsWith('+966')) return '🇸🇦 Saudi Arabia';
  if (clean.startsWith('+971')) return '🇦🇪 UAE';
  if (clean.startsWith('+974')) return '🇶🇦 Qatar';
  if (clean.startsWith('+965')) return '🇰🇼 Kuwait';
  if (clean.startsWith('+973')) return '🇧🇭 Bahrain';
  if (clean.startsWith('+1')) return '🌎 USA / Canada';
  return '🌍 International';
}

export function Home() {
  const nav = useNavigate();
  const [instant, setInstant] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [pausedUntil, setPausedUntil] = useState('');
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [pauseHours, setPauseHours] = useState(2);
  const [pauseReason, setPauseReason] = useState('');

  const [showScanner, setShowScanner] = useState(false);
  const [scanCode, setScanCode] = useState('');

  const [verifyingBookingId, setVerifyingBookingId] = useState<number | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [bookings, setBookings] = useState([
    { id: 1, code: 'TW-101', arrivalPin: '4829', name: 'Lina Haddad', phone: '+962 79 123 4567', zone: 'Terrace', date: today(), time: '20:00', guests: 4, status: 'Pending', arrived: false, blacklisted: false },
    { id: 2, code: 'TW-102', arrivalPin: '7391', name: 'Omar Khalil', phone: '+962 78 555 1020', zone: 'Main Hall', date: today(), time: '20:30', guests: 2, status: 'Pending', arrived: false, blacklisted: false },
    { id: 3, code: 'TW-103', arrivalPin: '9104', name: 'Sara Nasser', phone: '+962 77 222 9081', zone: 'Garden', date: today(), time: '21:00', guests: 5, status: 'Confirmed', arrived: true, blacklisted: false },
  ]);

  const [form, setForm] = useState(false);
  const [newBooking, setNewBooking] = useState({
    first: '',
    last: '',
    phone: '',
    zone: '',
    date: today(),
    time: '19:30',
    guests: NaN,
  });

  const quick = [
    ['Reservations', '/dashboard/reservations', CalendarDays],
    ['Venue profile', '/dashboard/info', Info],
    ['Zones', '/dashboard/zones', SlidersHorizontal],
    ['Analytics', '/dashboard/analytics', BarChart3],
    ['Promotions', '/dashboard/promotions', Tag],
    ['Operations', '/dashboard/operations', Settings],
  ] as const;

  const openVerifyArrivalModal = (bookingId?: number) => {
    setVerifyingBookingId(bookingId ?? null);
    setPinInput('');
    setPinError('');
    setShowScanner(true);
  };

  const handleVerifyArrivalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.trim();
    if (!cleaned) return;

    const matched = bookings.find((b) =>
      verifyingBookingId
        ? b.id === verifyingBookingId && b.arrivalPin === cleaned
        : b.arrivalPin === cleaned
    );

    if (!matched) {
      setPinError('Invalid Guest Arrival PIN. Ask the guest to show their Tawelti Arrival Code or scan their QR.');
      return;
    }

    setBookings((bs) =>
      bs.map((b) =>
        b.id === matched.id ? { ...b, arrived: true, status: 'Seated' } : b
      )
    );
    setPinInput('');
    setPinError('');
    setVerifyingBookingId(null);
    setShowScanner(false);
  };

  const handleSimulateQrScan = () => {
    const target = verifyingBookingId
      ? bookings.find((b) => b.id === verifyingBookingId)
      : bookings.find((b) => !b.arrived);
    if (!target) return;

    setBookings((bs) =>
      bs.map((b) =>
        b.id === target.id ? { ...b, arrived: true, status: 'Seated' } : b
      )
    );
    setPinInput('');
    setPinError('');
    setVerifyingBookingId(null);
    setShowScanner(false);
  };

  const handlePauseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pauseReason.trim()) return;
    const hrs = Math.min(Math.max(pauseHours, 1), 24);
    const resumeTime = new Date(Date.now() + hrs * 3600000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setPausedUntil(resumeTime);
    setIsPaused(true);
    setShowPauseModal(false);
    setPauseReason('');
  };

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-[1600px] mx-auto">
      {/* Header + Scan QR + Pause Listing */}
      <div className="flex flex-wrap justify-between gap-4 items-center">
        <div>
          <p className="text-sm text-slate-500">
            {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
          <h1 className="text-2xl font-bold text-[#113e4c] mt-1">Good evening, Venue team</h1>
          <p className="text-slate-500 mt-1 text-sm">Your live reservations, QR check-in scanner, and instant floor controls.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => openVerifyArrivalModal()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#075c84] text-white px-4 py-2.5 text-sm font-semibold hover:opacity-95"
          >
            
            <QrCode size={17} className="text-[#bdff00]" /> Scan Guest QR
          </button>

          {isPaused ? (
            <button
              onClick={() => setIsPaused(false)}
              className="inline-flex items-center gap-2 rounded-xl bg-green-100 text-green-800 px-4 py-2.5 text-sm font-semibold"
            >
              <PlayCircle size={17} /> Resume Listing (Paused until {pausedUntil})
            </button>
          ) : (
            <button
              onClick={() => setShowPauseModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-red-50 text-red-600 border border-red-200 px-4 py-2.5 text-sm font-semibold hover:bg-red-100"
            >
              <PauseCircle size={17} /> Pause Listing
            </button>
          )}
          

          <Btn onClick={() => setForm(!form)}>
            <Plus size={17} /> Add reservation
          </Btn>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          ['Today’s bookings', '24'],
          ['Awaiting confirmation', String(bookings.filter((b) => b.status === 'Pending').length)],
          ['Pre-orders', '8'],
          ['Expected guests', '76'],
        ].map(([a, b]) => (
          <div className="rounded-2xl bg-white border border-[#e8eedf] p-5" key={a}>
            <p className="text-sm text-slate-500">{a}</p>
            <p className="text-2xl font-bold text-[#113e4c] mt-3">{b}</p>
          </div>
        ))}
      </div>

      

      {/* Live Reservations */}
      <Card
        title="Live Shift Feed (Next 2 Hours & Currently Seated)"
        desc="Real-time floor operations. For full daily/future schedules and kitchen prep lists, open Reservations."
      >
        <div className="space-y-2.5">
          {bookings
            .filter((b) => b.status !== 'Completed')
            .map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e8eedf] bg-[#F9FFF0]/50 p-3.5"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-[#113e4c] text-sm">{b.name}</span>
                    <span className="text-[11px] font-mono bg-white border border-gray-200 px-2 py-0.5 rounded font-semibold">
                      {b.code}
                    </span>
                    <span
                      className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                        b.status === 'Seated'
                          ? 'bg-[#bdff00] text-[#113e4c]'
                          : b.status === 'Confirmed'
                          ? 'bg-[#00aaff]/10 text-[#00aaff]'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {b.status}
                    </span>
                    {b.hasPreOrder && (
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-bold">
                        Pre-order · {b.preOrderServe}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 flex items-center gap-2 flex-wrap">
                    <span>
                      <strong>{b.zone}</strong> · {b.time} · {b.guests} guests
                    </span>
                    <span>·</span>
                    {b.arrived && b.status === 'Seated' ? (
                      <span className="font-semibold text-green-700">{b.phone}</span>
                    ) : (
                      <span className="text-slate-400">Phone hidden until arrival</span>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {b.status === 'Pending' && (
                    <button
                      onClick={() =>
                        setBookings((bs) =>
                          bs.map((x) => (x.id === b.id ? { ...x, status: 'Confirmed' } : x))
                        )
                      }
                      className="px-3.5 py-2 rounded-xl bg-[#bdff00] text-[#113e4c] text-xs font-bold hover:brightness-95"
                    >
                      Accept
                    </button>
                  )}

                  {b.status === 'Confirmed' && (
                    <button
                      onClick={() => openVerifyArrivalModal(b.id)}
                      className="px-3.5 py-2 rounded-xl bg-[#00aaff] text-white text-xs font-bold hover:opacity-90"
                    >
                      Verify PIN / QR
                    </button>
                  )}

                  {b.status === 'Seated' && (
                    <button
                      onClick={() =>
                        setBookings((bs) =>
                          bs.map((x) => (x.id === b.id ? { ...x, status: 'Completed' } : x))
                        )
                      }
                      className="px-3.5 py-2 rounded-xl bg-green-600 text-white text-xs font-bold hover:bg-green-700"
                    >
                      Complete Visit
                    </button>
                  )}
                </div>
              </div>
            ))}
        </div>
      </Card>

      {/* Bottom 3 Cards */}
      <div className="grid lg:grid-cols-3 gap-5">
        <Card title="Quick access">
          <div className="grid grid-cols-2 gap-3">
            {quick.map(([t, path, Icon]) => (
              <button
                key={t}
                onClick={() => nav(path)}
                className="text-left p-4 rounded-xl bg-[#f7faef] hover:bg-[#eafbc2] text-sm font-medium flex items-center gap-2 transition"
              >
                <Icon size={17} />
                {t}
                <span className="ml-auto">↗</span>
              </button>
            ))}
          </div>
        </Card>

        <Card title="Customer care">
          <p className="text-sm text-slate-500 mb-4">Direct partner support line & live chat.</p>
          <button className="w-full border rounded-xl p-3 flex items-center gap-2 mb-3 hover:bg-gray-50">
            <Phone size={17} /> Call Tawelti support
          </button>
          <button className="w-full border rounded-xl p-3 flex items-center gap-2 hover:bg-gray-50">
            <MessageSquare size={17} /> Start a live chat
          </button>
        </Card>

        <Card title="Today’s service">
          <p className="text-sm text-slate-500">Quick duplicate of instant booking & live visibility status.</p>
          <div className="mt-4 text-sm flex items-center gap-2 text-green-700">
            <CheckCircle2 size={16} /> {isPaused ? `Paused until ${pausedUntil}` : 'Venue is visible to guests'}
          </div>
          <label className="mt-4 flex gap-2 items-center text-sm font-medium cursor-pointer">
            <input type="checkbox" checked={instant} onChange={(e) => setInstant(e.target.checked)} /> Instant booking enabled
          </label>
          <p className="text-xs text-slate-400 mt-1.5">
            When enabled, direct cancellations require ≥2h notice; within 30m–2h you must send a cancellation request.
          </p>
        </Card>
      </div>

      {/* Modal: Scan Guest QR */}
      {showScanner && (
  <form onSubmit={handleVerifyArrivalSubmit} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
    <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-lg text-[#113e4c]">Verify Guest Arrival</h3>
        <button type="button" onClick={() => setShowScanner(false)}>
          <X size={18} className="text-gray-400" />
        </button>
      </div>
      <p className="text-xs text-slate-500 leading-relaxed">
        Enter the <strong>4-digit Arrival Code</strong> shown on the guest’s Tawelti screen (different from Booking ID) or scan their Arrival QR to unlock their phone number.
      </p>

      {verifyingBookingId && (
        <div className="p-2.5 rounded-xl bg-[#F9FFF0] border border-[#bdff00] text-xs text-[#113e4c]">
          Verifying arrival for: <strong>{bookings.find((b) => b.id === verifyingBookingId)?.name}</strong>{' '}
          <span className="text-gray-400">(Demo PIN: {bookings.find((b) => b.id === verifyingBookingId)?.arrivalPin})</span>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">Guest Arrival Code (PIN)</label>
        <input
          value={pinInput}
          onChange={(e) => {
            setPinInput(e.target.value);
            setPinError('');
          }}
          placeholder="e.g. 4829"
          maxLength={6}
          className={input + ' font-mono text-center text-lg tracking-widest font-bold'}
        />
        {pinError && <p className="text-xs text-red-600 mt-1.5 font-medium">{pinError}</p>}
      </div>

      <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-gray-100">
        <button
          type="button"
          onClick={handleSimulateQrScan}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#075c84] text-white text-xs font-semibold hover:opacity-95"
        >
          <QrCode size={15} className="text-[#bdff00]" /> Scan Guest QR Instead
        </button>
        <div className="flex gap-2">
          <button type="button" onClick={() => setShowScanner(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">
            Cancel
          </button>
          <Btn type="submit">Verify & Unlock Phone</Btn>
        </div>
      </div>
    </div>
  </form>
)}

      {/* Modal: Pause Listing */}
      {showPauseModal && (
        <form onSubmit={handlePauseSubmit} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg text-red-600">Pause Listing on Tawelti</h3>
              <button type="button" onClick={() => setShowPauseModal(false)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Your venue will appear as “Fully booked / Not accepting bookings right now” with a Waitlist option, and will automatically re-open after the selected duration (max 24 hours).
            </p>

            <div>
              <span className="block text-xs font-semibold text-slate-600 mb-2">Pause Duration</span>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 24].map((h) => (
                  <button
                    type="button"
                    key={h}
                    onClick={() => setPauseHours(h)}
                    className={`py-2 rounded-xl text-xs font-semibold border ${
                      pauseHours === h ? 'bg-[#113e4c] text-white border-[#113e4c]' : 'border-gray-200 text-gray-600'
                    }`}
                  >
                    {h === 24 ? '1 Day (Max)' : `${h} Hour${h > 1 ? 's' : ''}`}
                  </button>
                ))}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs text-slate-500">Custom hours (1–24):</span>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={pauseHours}
                  onChange={(e) => setPauseHours(Number(e.target.value))}
                  className="w-20 rounded-lg border px-2 py-1 text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-600 mb-1">
                Justification (Required — sent to Tawelti operations team) *
              </span>
              <textarea
                required
                rows={3}
                value={pauseReason}
                onChange={(e) => setPauseReason(e.target.value)}
                placeholder="e.g. Unexpected walk-in rush, private event takeover, kitchen maintenance..."
                className={input}
              />
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowPauseModal(false)} className="px-4 py-2 rounded-xl border text-sm">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold">
                Confirm Pause
              </button>
            </div>
          </div>
        </form>
      )}
      {/* Modal: Add Direct / Phone Reservation */}
      {form && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="fixed inset-0" onClick={() => setForm(false)} />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newBooking.first || !newBooking.last || !newBooking.phone || !newBooking.date || !newBooking.time) return;
              const generatedPin = String(Math.floor(1000 + Math.random() * 9000));
              setBookings([
                {
                  id: Date.now(),
                  code: `TW-${Math.floor(100 + Math.random() * 900)}`,
                  arrivalPin: generatedPin,
                  name: `${newBooking.first.trim()} ${newBooking.last.trim()}`,
                  phone: newBooking.phone.trim(),
                  zone: newBooking.zone,
                  date: newBooking.date,
                  time: newBooking.time,
                  guests: Number(newBooking.guests) || 2,
                  status: 'Confirmed',
                  arrived: false,
                  blacklisted: false,
                },
                ...bookings,
              ]);
              setForm(false);
              setNewBooking({
                first: '',
                last: '',
                phone: '',
                zone: '',
                date: today(),
                time: '19:30',
                guests: Nan,
              });
            }}
            className="relative z-10 bg-white rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl border border-[#e8eedf]"
          >
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-lg text-[#113e4c]">Add Direct Reservation</h3>
                <p className="text-xs text-slate-500">Log phone or walk-in bookings directly into your floor schedule</p>
              </div>
              <button
                type="button"
                onClick={() => setForm(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="First name *">
                <input
                  required
                  autoFocus
                  className={input}
                  value={newBooking.first}
                  onChange={(e) => setNewBooking({ ...newBooking, first: e.target.value })}
                  placeholder="First name"
                />
              </Field>
              <Field label="Last name *">
                <input
                  required
                  className={input}
                  value={newBooking.last}
                  onChange={(e) => setNewBooking({ ...newBooking, last: e.target.value })}
                  placeholder="Last name"
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Phone number *">
                <input
                  required
                  className={input}
                  value={newBooking.phone}
                  onChange={(e) => setNewBooking({ ...newBooking, phone: e.target.value })}
                  placeholder="07X XXX XXXX"
                />
              </Field>
              <Field label="Number of guests *">
                <input
                  required
                  type="number"
                  min={1}
                  max={30}
                  className={input}
                  value={newBooking.guests}
                  onChange={(e) => setNewBooking({ ...newBooking, guests: Number(e.target.value) })}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="Zone *">
                <select
                  className={input}
                  value={newBooking.zone}
                  onChange={(e) => setNewBooking({ ...newBooking, zone: e.target.value })}
                >
                  <option>Terrace</option>
                  <option>Main Hall</option>
                  <option>Garden</option>
                  <option>Quiet Zone</option>
                  <option>View Zone</option>
                </select>
              </Field>
              <Field label="Date *">
                <input
                  required
                  type="date"
                  min={today()}
                  className={input}
                  value={newBooking.date}
                  onChange={(e) => setNewBooking({ ...newBooking, date: e.target.value })}
                />
              </Field>
              <Field label="Time *">
                <input
                  required
                  type="time"
                  className={input}
                  value={newBooking.time}
                  onChange={(e) => setNewBooking({ ...newBooking, time: e.target.value })}
                />
              </Field>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setForm(false)}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <Btn type="submit">
                <Plus size={16} /> Save Reservation
              </Btn>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function Operations() {
  const [taxIncluded, setTaxIncluded] = useState(false);
  const [minimum, setMinimum] = useState(false);
  const [instant, setInstant] = useState(true);
  const [autoNoShow, setAutoNoShow] = useState(true);
  const [saved, setSaved] = useState(false);

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[#113e4c]">Operations settings</h1>
      <p className="text-slate-500">Guest communication, pricing & tax policies, and automated no-show rules.</p>

      <Card title="Guest messages & cancellation request template">
        <div className="grid md:grid-cols-2 gap-5">
          <Field label="Welcome message · after booking">
            <textarea className={input} rows={3} defaultValue="Welcome to our venue! We’re looking forward to hosting you." />
          </Field>
          <Field label="Thank-you message · after checkout">
            <textarea className={input} rows={3} defaultValue="Thank you for visiting us. We hope to see you again soon!" />
          </Field>
        </div>
        <div className="mt-4">
          <Field label="Custom Request-to-Cancel message (sent to guest when cancelling 30m–2h before slot)">
            <textarea
              className={input}
              rows={2}
              defaultValue="We sincerely apologize, due to an unforeseen operational issue we kindly ask to cancel your reservation."
            />
          </Field>
        </div>
      </Card>

      <Card title="No-show policy & automation" desc="Choose whether Tawelti automatically marks late guests as No-Show after the 15-minute grace period.">
        <label className="flex gap-3 items-center mb-4 font-medium text-sm cursor-pointer">
          <input type="checkbox" checked={autoNoShow} onChange={(e) => setAutoNoShow(e.target.checked)} />
          Auto-assign No-Shows (automatically mark No-Show & release table capacity after 15 mins grace period)
        </label>
        <Field label="Pre-order No-show fee (%)">
          <input className={input + ' max-w-xs'} type="number" min="0" max="100" defaultValue="50" />
        </Field>
      </Card>

      <Card title="Menu pricing & taxes (Commission calculation)">
        <label className="flex gap-3 items-center mb-4 font-medium text-sm cursor-pointer">
          <input type="checkbox" checked={taxIncluded} onChange={(e) => setTaxIncluded(e.target.checked)} />
          Menu prices already include tax and service charge
        </label>
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Tax (%)">
            <input className={input} type="number" min="0" defaultValue="16" />
          </Field>
          <Field label="Service charge (%)">
            <input className={input} type="number" min="0" defaultValue="5" />
          </Field>
        </div>
        <p className="text-xs text-slate-500 mt-3">
          {taxIncluded
            ? 'Tawelti will automatically deduct the tax & service percentage above from gross prices before calculating commission.'
            : 'Since prices exclude tax/service, Tawelti calculates commission directly on your base item prices.'}
        </p>
      </Card>

      <Card title="Minimum order per guest">
        <label className="flex gap-3 items-center text-sm font-medium cursor-pointer">
          <input type="checkbox" checked={minimum} onChange={(e) => setMinimum(e.target.checked)} /> Set a minimum order per guest
        </label>
        {minimum && (
          <div className="mt-3 max-w-xs">
            <Field label="Minimum per person (JOD)">
              <input className={input} type="number" min="0" defaultValue="10" />
            </Field>
          </div>
        )}
      </Card>

      <Card title="Booking confirmation">
        <label className="flex gap-3 items-center text-sm font-medium cursor-pointer">
          <input type="checkbox" checked={instant} onChange={(e) => setInstant(e.target.checked)} /> Enable instant booking
        </label>
        <p className="text-xs text-slate-500 mt-2">
          When disabled, guest requests require venue confirmation. This status is disclosed to guests on your listing card.
        </p>
      </Card>

      <div className="flex justify-end items-center gap-3">
        {saved && <span className="text-sm text-green-700 font-medium">Settings saved!</span>}
        <Btn onClick={() => setSaved(true)}>
          <Save size={16} /> Save settings
        </Btn>
      </div>
    </div>
  );
}

export function Facilities() {
  const [items, setItems] = useState([
    { name: 'Live Oud', kind: 'Recurring weekly', schedule: 'Every Tuesday · 8:00 PM' },
    { name: 'Live Band Night', kind: 'Recurring weekly', schedule: 'Every Thursday & Friday · 9:30 PM' },
    { name: 'Italian Kitchen Day', kind: 'One-time', schedule: 'Oct 18 · 6:00 PM' },
  ]);
  const [name, setName] = useState('');
  const [kind, setKind] = useState('Recurring weekly');
  const [date, setDate] = useState(today());
  const [time, setTime] = useState('20:00');
  const [selectedDays, setSelectedDays] = useState<string[]>(['Thursday']);

  const toggleDay = (d: string) => {
    setSelectedDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[#113e4c]">Venue Happenings & Weekly Vibes</h1>
      <p className="text-slate-500">
        Light events without tickets - Recurring or one-time live experiences (live bands, Oud nights, sports screenings) that automate weekly on your venue page.
      </p>

      <Card title="Create an automated happening / activity">
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
          <Field label="Activity name">
            <input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Live band, Oud night" />
          </Field>
          <Field label="Automation / Schedule type">
            <select className={input} value={kind} onChange={(e) => setKind(e.target.value)}>
              <option>Recurring weekly</option>
              <option>One-time</option>
            </select>
          </Field>
          {kind === 'One-time' ? (
            <Field label="Date">
              <input type="date" className={input} value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
          ) : (
            <Field label="Repeat every week on">
              <div className="flex flex-wrap gap-1 pt-1">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                  <button
                    type="button"
                    key={d}
                    onClick={() => toggleDay(d)}
                    className={`px-2 py-1 rounded-lg text-xs font-semibold border ${
                      selectedDays.includes(d) ? 'bg-[#bdff00] border-[#bdff00]' : 'border-gray-200 text-gray-500'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </Field>
          )}
          <Field label="Start time">
            <input type="time" className={input} value={time} onChange={(e) => setTime(e.target.value)} />
          </Field>
        </div>
        <div className="mt-4">
          <Btn
            onClick={() => {
              if (name.trim()) {
                setItems([
                  ...items,
                  {
                    name,
                    kind,
                    schedule: kind === 'One-time' ? `${date} · ${time}` : `Every ${selectedDays.join(', ')} · ${time}`,
                  },
                ]);
                setName('');
              }
            }}
          >
            <Plus size={16} /> Add activity
          </Btn>
        </div>
      </Card>

      <Card title="Scheduled happenings">
        <div className="space-y-3">
          {items.map((x, i) => (
            <div key={i} className="flex items-center gap-3 p-4 border rounded-xl">
              <div className="w-10 h-10 bg-[#eafbc2] rounded-xl flex items-center justify-center">
                <Music2 />
              </div>
              <div className="flex-1">
                <b>{x.name}</b>
                <p className="text-sm text-slate-500">
                  {x.kind} · {x.schedule}
                </p>
              </div>
              <button onClick={() => setItems(items.filter((_, j) => j !== i))} className="text-slate-400 hover:text-red-500">
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function Tips() {
  const [items] = useState([
    'Enable a 15% weekday lunch offer (1 PM – 4 PM) to boost off-peak occupancy by ~28%',
    'Upload high-resolution photos for Quiet Zone to increase conversion',
    'Add a Friday night live music happening to capture weekend group bookings',
  ]);
  const [done, setDone] = useState<string[]>([]);

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[#113e4c]">Tips by Tawelti</h1>
      <p className="text-slate-500">Data-driven recommendations generated by Tawelti based on your venue performance.</p>
      <Card title="Actionable insights for your venue">
        <div className="space-y-3">
          {items.map((x, i) => (
            <label key={i} className="flex items-center gap-3 border rounded-xl p-4 cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                checked={done.includes(x)}
                onChange={(e) => setDone(e.target.checked ? [...done, x] : done.filter((y) => y !== x))}
              />
              <span className={done.includes(x) ? 'line-through text-slate-400' : 'text-[#113e4c] font-medium'}>{x}</span>
              <span className="ml-auto text-xs font-semibold text-[#00aaff]">{done.includes(x) ? 'Completed' : 'Recommended'}</span>
            </label>
          ))}
        </div>
      </Card>
    </div>
  );
}

interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  visits: number;
  totalGuestsBrought: number;
  lastVisitDate: string; // YYYY-MM-DD
  zone: string;
  items: string;
  avgBill: number;
  totalSpent: number;
  payment: string;
  statusOverride: 'auto' | 'vip' | 'regular' | 'blacklist';
  notes: string;
  source: 'tawelti' | 'venue_imported';
}

// تشفير رقم الهاتف: يظهر أول 3 أرقام وآخر 4 أرقام فقط (مثلاً +962 *** 4567)
function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  if (digits.length < 7) return '*** ****';
  const prefix = digits.slice(0, digits.startsWith('+') ? 4 : 3);
  const suffix = digits.slice(-4);
  return `${prefix} *** ${suffix}`;
}

function getDaysSince(dateStr: string): number {
  const past = new Date(dateStr).getTime();
  const now = new Date('2026-12-12').getTime();
  return Math.max(0, Math.floor((now - past) / 86400000));
}

// حساب الحالة التلقائية والهجينة (New, Regular, VIP, At Risk, Blacklisted)
function computeCustomerLifecycle(c: CustomerRecord) {
  const daysAbsent = getDaysSince(c.lastVisitDate);
  const isAutoVip = c.visits >= 4;

  // التحقق من التعديل اليدوي أولاً
  const isBlacklisted = c.statusOverride === 'blacklist';
  const isVip =
    c.statusOverride === 'vip'
      ? true
      : c.statusOverride === 'regular' || isBlacklisted
      ? false
      : isAutoVip;
  const isRegular =
    c.statusOverride === 'regular' ? true : c.visits >= 2 && !isVip && !isBlacklisted;
  const isAtRisk = daysAbsent > 60 && (isVip || isRegular) && !isBlacklisted;

  if (isBlacklisted) {
    return { badge: 'Blacklisted', color: 'bg-red-100 text-red-700', isVip: false, isAtRisk: false, isBlacklisted: true, daysAbsent };
  }
  if (isAtRisk) {
    return {
      badge: isVip ? 'VIP · At Risk' : 'At Risk (60d+)',
      color: 'bg-orange-100 text-orange-800',
      isVip,
      isAtRisk: true,
      isBlacklisted: false,
      daysAbsent,
    };
  }
  if (isVip) {
    return {
      badge: c.statusOverride === 'vip' ? 'VIP (Assigned)' : 'VIP (Auto 4+)',
      color: 'bg-amber-100 text-amber-800',
      isVip: true,
      isAtRisk: false,
      isBlacklisted: false,
      daysAbsent,
    };
  }
  if (isRegular) {
    return {
      badge: c.statusOverride === 'regular' ? 'Regular (Manual)' : 'Regular',
      color: 'bg-blue-50 text-[#075c84]',
      isVip: false,
      isAtRisk: false,
      isBlacklisted: false,
      daysAbsent,
    };
  }
  return { badge: 'New', color: 'bg-green-50 text-green-700', isVip: false, isAtRisk: false, isBlacklisted: false, daysAbsent };
}

export function Customers() {
  const [search, setSearch] = useState('');
  const [segmentFilter, setSegmentFilter] = useState<
    'all' | 'vip' | 'tourists' | 'high_spenders' | 'missing_you' | 'blacklisted'
  >('all');

  const [customers, setCustomers] = useState<CustomerRecord[]>([
    {
      id: 'c1',
      name: 'Lina Haddad',
      phone: '+962791234567',
      visits: 6,
      totalGuestsBrought: 22,
      lastVisitDate: '2026-12-08',
      zone: 'Terrace',
      items: 'Grilled Salmon · Caesar Salad · Lemonade · Tiramisu',
      avgBill: 34.5,
      totalSpent: 207.0,
      payment: 'Apple Pay',
      statusOverride: 'vip',
      notes: 'Prefers corner table on Terrace, allergic to peanuts.',
      source: 'tawelti',
    },
    {
      id: 'c2',
      name: 'Faisal Al-Qahtani',
      phone: '+966505551020',
      visits: 4,
      totalGuestsBrought: 18,
      lastVisitDate: '2026-12-01',
      zone: 'Main Hall',
      items: 'Ribeye Steak · Truffle Fries · Mojito',
      avgBill: 68.0,
      totalSpent: 272.0,
      payment: 'Credit card',
      statusOverride: 'auto',
      notes: 'Saudi tourist visiting Amman monthly, loves medium-well Ribeye.',
      source: 'tawelti',
    },
    {
      id: 'c3',
      name: 'Sara Nasser',
      phone: '+971552229081',
      visits: 3,
      totalGuestsBrought: 9,
      lastVisitDate: '2026-09-20',
      zone: 'Garden',
      items: 'Mixed Grill · Hummos Beiruti · Lemon & Mint',
      avgBill: 54.0,
      totalSpent: 162.0,
      payment: 'Google Pay',
      statusOverride: 'auto',
      notes: 'Usually books weekend family dinners.',
      source: 'tawelti',
    },
    {
      id: 'c4',
      name: 'Tariq Mansour',
      phone: '+962789993311',
      visits: 1,
      totalGuestsBrought: 2,
      lastVisitDate: '2026-12-10',
      zone: 'Quiet Zone',
      items: 'Freekeh Chicken · Lentil Soup',
      avgBill: 21.5,
      totalSpent: 21.5,
      payment: 'Cash',
      statusOverride: 'auto',
      notes: 'First-time guest via Tawelti.',
      source: 'tawelti',
    },
  ]);

  // 1. نافذة بروفايل العميل (Customer Profile Modal)
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [confirmBlacklistId, setConfirmBlacklistId] = useState<string | null>(null);

  // 2. نافذة إرسال عرض مستهدف من 4 خطوات (Targeted In-App Offers)
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [openedFromSpecificGuest, setOpenedFromSpecificGuest] = useState(false);
  const [guestOfferSearch, setGuestOfferSearch] = useState('');
  const [offerStep, setOfferStep] = useState<1 | 2 | 3 | 4>(1);
  const [offerForm, setOfferForm] = useState({
    targetType: 'all_vips' as 'single' | 'all_vips' | 'at_risk' | 'tourists' | 'high_spenders',
    targetCustomerName: '',
    rewardType: 'percentage' as 'percentage' | 'free_item' | 'fixed_voucher',
    rewardValue: '15',
    minSpendJod: '25',
    freeItemName: 'Tiramisu / Signature Dessert',
    offerNote: 'Valid on food items only',
    validDays: 14,
    specificDaysOnly: false,
    allowedDays: ['Sun', 'Mon', 'Tue', 'Wed'] as string[],
  });
  const [offerSuccessToast, setOfferSuccessToast] = useState('');

  // 3. نافذة Add Yours (إضافة فردية أو رفع ملف قاعدة بيانات المطعم)
  const [addYoursOpen, setAddYoursOpen] = useState(false);
  const [addMode, setAddMode] = useState<'single' | 'bulk'>('single');
  const [singleGuestForm, setSingleGuestForm] = useState({
    name: '',
    phone: '',
    visits: 1,
    totalGuests: 2,
    avgBill: 30,
    statusOverride: 'auto' as 'auto' | 'vip' | 'regular',
    notes: '',
  });
  const [bulkSuccessCount, setBulkSuccessCount] = useState<number | null>(null);

  const openCustomerProfile = (c: CustomerRecord) => {
    setSelectedCustomer(c);
    setNoteDraft(c.notes);
    setConfirmBlacklistId(null);
  };

  const applyCustomerStatusOverride = (
    id: string,
    override: 'auto' | 'vip' | 'regular' | 'blacklist'
  ) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const updated = { ...c, statusOverride: override };
        if (selectedCustomer?.id === id) setSelectedCustomer(updated);
        return updated;
      })
    );
    setConfirmBlacklistId(null);
  };

  const saveCustomerNote = () => {
    if (!selectedCustomer) return;
    setCustomers((prev) =>
      prev.map((c) => (c.id === selectedCustomer.id ? { ...c, notes: noteDraft } : c))
    );
    setSelectedCustomer({ ...selectedCustomer, notes: noteDraft });
  };

  const openOfferForCustomer = (customer?: CustomerRecord) => {
    setOfferStep(1);
    setGuestOfferSearch('');
    if (customer) {
      setOpenedFromSpecificGuest(true);
      setOfferForm((f) => ({
        ...f,
        targetType: 'single',
        targetCustomerName: customer.name,
      }));
    } else {
      setOpenedFromSpecificGuest(false);
      setOfferForm((f) => ({
        ...f,
        targetType: 'all_vips',
        targetCustomerName: '',
      }));
    }
    setOfferModalOpen(true);
  };

  const handleLaunchOffer = () => {
    setOfferModalOpen(false);
    const targetLabel =
      offerForm.targetType === 'single'
        ? offerForm.targetCustomerName || 'Selected Guest'
        : offerForm.targetType.replace('_', ' ').toUpperCase();
    setOfferSuccessToast(
      `Offer sent as Push Notification & saved in "My Vouchers" for: ${targetLabel}${
        offerForm.offerNote ? ` (${offerForm.offerNote})` : ''
      }`
    );
    setTimeout(() => setOfferSuccessToast(''), 5500);
  };

  const handleAddSingleCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleGuestForm.name.trim() || !singleGuestForm.phone.trim()) return;
    const visits = Math.max(1, Number(singleGuestForm.visits));
    const avg = Number(singleGuestForm.avgBill) || 25;
    const newRec: CustomerRecord = {
      id: `imp_${Date.now()}`,
      name: singleGuestForm.name.trim(),
      phone: singleGuestForm.phone.trim(),
      visits,
      totalGuestsBrought: Number(singleGuestForm.totalGuests) || visits * 2,
      lastVisitDate: '2026-12-12',
      zone: 'Main Hall',
      items: 'Imported Venue Guest',
      avgBill: avg,
      totalSpent: visits * avg,
      payment: 'In-Venue',
      statusOverride: singleGuestForm.statusOverride,
      notes: singleGuestForm.notes.trim(),
      source: 'venue_imported',
    };
    setCustomers((prev) => [newRec, ...prev]);
    setSingleGuestForm({
      name: '',
      phone: '',
      visits: 1,
      totalGuests: 2,
      avgBill: 30,
      statusOverride: 'auto',
      notes: '',
    });
    setAddYoursOpen(false);
  };

  const handleBulkFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const importedBatch: CustomerRecord[] = [
      {
        id: `bulk_${Date.now()}_1`,
        name: 'Rami Al-Khatib',
        phone: '+962795544332',
        visits: 5,
        totalGuestsBrought: 16,
        lastVisitDate: '2026-11-28',
        zone: 'Terrace',
        items: 'Mixed Grill · Hummos',
        avgBill: 48.0,
        totalSpent: 240.0,
        payment: 'Credit card',
        statusOverride: 'vip',
        notes: 'Imported from venue CRM',
        source: 'venue_imported',
      },
      {
        id: `bulk_${Date.now()}_2`,
        name: 'Nadia Sweiss',
        phone: '+962778899001',
        visits: 2,
        totalGuestsBrought: 6,
        lastVisitDate: '2026-09-15',
        zone: 'Garden',
        items: 'Tabbouleh · Kibbeh',
        avgBill: 35.0,
        totalSpent: 70.0,
        payment: 'Cash',
        statusOverride: 'auto',
        notes: 'Imported from venue CRM',
        source: 'venue_imported',
      },
    ];
    setCustomers((prev) => [...importedBatch, ...prev]);
    setBulkSuccessCount(importedBatch.length);
  };

  // الفلاتر + البحث بالاسم أو آخر 4 أرقام
  const filtered = customers.filter((c) => {
    const lifecycle = computeCustomerLifecycle(c);
    const nat = detectNationality(c.phone);
    const isTouristOrExpat = !nat.includes('Jordan');

    if (segmentFilter === 'vip' && !lifecycle.isVip) return false;
    if (segmentFilter === 'tourists' && !isTouristOrExpat) return false;
    if (segmentFilter === 'high_spenders' && c.avgBill < 50) return false;
    if (segmentFilter === 'missing_you' && !lifecycle.isAtRisk) return false;
    if (segmentFilter === 'blacklisted' && !lifecycle.isBlacklisted) return false;

    const q = search.trim().toLowerCase();
    if (!q) return true;
    const last4 = c.phone.replace(/\D/g, '').slice(-4);
    return c.name.toLowerCase().includes(q) || last4.includes(q);
  });

  // تصدير Excel بدون أرقام الهواتف نهائياً
  const exportExcel = () => {
    const header = [
      'Customer Name',
      'Nationality',
      'Lifecycle Status',
      'Total Visits',
      'Total Guests Brought',
      'Avg Party Size',
      'Last Visit Date',
      'Most Booked Zone',
      'Top Ordered Items',
      'Average Bill (JOD)',
      'Total Spent (JOD)',
      'Preferred Payment',
    ];
    const csvRows = filtered.map((c) => {
      const lifecycle = computeCustomerLifecycle(c);
      const avgParty = (c.totalGuestsBrought / Math.max(1, c.visits)).toFixed(1);
      return [
        `"${c.name}"`,
        `"${detectNationality(c.phone)}"`,
        `"${lifecycle.badge}"`,
        c.visits,
        c.totalGuestsBrought,
        avgParty,
        c.lastVisitDate,
        `"${c.zone}"`,
        `"${c.items}"`,
        c.avgBill.toFixed(3),
        c.totalSpent.toFixed(3),
        `"${c.payment}"`,
      ];
    });
    const csv =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [header.join(','), ...csvRows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csv);
    link.download = 'tawelti_customers_analytics.csv';
    link.click();
  };

  return (
    <div className="p-6 md:p-10 max-w-[1600px] mx-auto space-y-6">
      {offerSuccessToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#113e4c] text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-[#bdff00] flex items-center gap-2.5 text-xs font-semibold max-w-md">
          <Sparkles size={16} className="text-[#bdff00] flex-shrink-0" />
          <span>{offerSuccessToast}</span>
        </div>
      )}

      {/* Header + Action Buttons */}
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#113e4c]">Customer CRM & Targeted Offers</h1>
          <p className="text-slate-500 text-sm">
            Click any guest to view their profile, adjust status, send Tawelti-locked offers, or import your own list.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setBulkSuccessCount(null);
              setAddYoursOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#113e4c] hover:bg-gray-50"
          >
            <Upload size={16} className="text-[#00aaff]" /> Add Yours (Import Guests)
          </button>

          <button
            type="button"
            onClick={() => openOfferForCustomer()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#075c84] text-white px-4 py-2.5 text-sm font-semibold hover:opacity-95"
          >
            <Send size={15} className="text-[#bdff00]" /> Send Campaign to Segment
          </button>

          <Btn onClick={exportExcel}>
            <Download size={16} /> Export Excel
          </Btn>
        </div>
      </div>

      {/* Segment Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: `All Guests (${customers.length})` },
          {
            key: 'vip',
            label: `VIP Guests (${customers.filter((c) => computeCustomerLifecycle(c).isVip).length})`,
          },
          {
            key: 'tourists',
            label: `Tourists / Expats (${
              customers.filter((c) => !detectNationality(c.phone).includes('Jordan')).length
            })`,
          },
          {
            key: 'high_spenders',
            label: `High Spenders (+50 JOD avg) (${customers.filter((c) => c.avgBill >= 50).length})`,
          },
          {
            key: 'missing_you',
            label: `Missing You (60+ days) (${
              customers.filter((c) => computeCustomerLifecycle(c).isAtRisk).length
            })`,
          },
          {
            key: 'blacklisted',
            label: `Blacklisted (${customers.filter((c) => computeCustomerLifecycle(c).isBlacklisted).length})`,
          },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setSegmentFilter(f.key as any)}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold transition ${
              segmentFilter === f.key
                ? 'bg-[#113e4c] text-[#bdff00]'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Customers Table */}
      <Card title="Guest Directory" desc="Phone numbers are masked for privacy and omitted from Excel exports.">
        <div className="mb-4 max-w-md relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or last 4 digits..."
            className={input + ' pl-9'}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[1150px]">
            <thead>
              <tr className="text-left text-slate-500 border-b text-xs uppercase">
                <th className="p-3">Customer</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Nationality</th>
                <th className="p-3">Lifecycle Status</th>
                <th className="p-3">Visits & Guests</th>
                <th className="p-3">Last Visit</th>
                <th className="p-3">Avg Bill</th>
                <th className="p-3">Total Spent</th>
                <th className="p-3 text-right">Targeted Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const lifecycle = computeCustomerLifecycle(c);
                const avgParty = (c.totalGuestsBrought / Math.max(1, c.visits)).toFixed(1);

                return (
                  <tr
                    key={c.id}
                    onClick={() => openCustomerProfile(c)}
                    className="border-b last:border-0 hover:bg-[#F9FFF0]/80 cursor-pointer transition"
                  >
                    <td className="p-3">
                      <p className="font-bold text-[#113e4c]">{c.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {c.zone} · {c.payment}
                      </p>
                    </td>
                    <td className="p-3 font-mono text-xs text-slate-600">{maskPhoneNumber(c.phone)}</td>
                    <td className="p-3 text-xs">{detectNationality(c.phone)}</td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${lifecycle.color}`}>
                        {lifecycle.badge}
                      </span>
                    </td>
                    <td className="p-3 text-xs">
                      <span className="font-bold text-[#113e4c]">{c.visits} visits</span>
                      <span className="block text-slate-400">
                        {c.totalGuestsBrought} guests ({avgParty} avg/visit)
                      </span>
                    </td>
                    <td className="p-3 text-xs text-slate-600">
                      {c.lastVisitDate}
                      <span className="block text-[10px] text-slate-400">{lifecycle.daysAbsent}d ago</span>
                    </td>
                    <td className="p-3 font-semibold text-[#00aaff]">{c.avgBill.toFixed(2)} JOD</td>
                    <td className="p-3 font-bold text-[#113e4c]">{c.totalSpent.toFixed(2)} JOD</td>
                    <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => openOfferForCustomer(c)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#bdff00] text-[#113e4c] text-xs font-bold hover:brightness-95"
                      >
                        <Send size={12} /> Send Offer
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 1. Customer Profile Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="fixed inset-0" onClick={() => setSelectedCustomer(null)} />
          <div className="relative z-10 bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start border-b border-gray-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold text-[#113e4c]">{selectedCustomer.name}</h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      computeCustomerLifecycle(selectedCustomer).color
                    }`}
                  >
                    {computeCustomerLifecycle(selectedCustomer).badge}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 font-mono">
                  Phone: {maskPhoneNumber(selectedCustomer.phone)} · {detectNationality(selectedCustomer.phone)}
                </p>
              </div>
              <button onClick={() => setSelectedCustomer(null)} className="p-1.5 rounded-full hover:bg-gray-100">
                <X size={18} />
              </button>
            </div>

            {/* إحصائيات العميل التفصيلية */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-xl bg-[#F9FFF0] border border-[#bdff00]/50 text-center">
                <p className="text-lg font-bold text-[#113e4c]">{selectedCustomer.visits}</p>
                <p className="text-[10px] text-slate-500">Total Visits</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-50/60 text-center">
                <p className="text-lg font-bold text-[#075c84]">{selectedCustomer.totalGuestsBrought}</p>
                <p className="text-[10px] text-slate-500">Total Guests</p>
              </div>
              <div className="p-3 rounded-xl bg-purple-50/60 text-center">
                <p className="text-lg font-bold text-purple-700">
                  {(selectedCustomer.totalGuestsBrought / Math.max(1, selectedCustomer.visits)).toFixed(1)}
                </p>
                <p className="text-[10px] text-slate-500">Avg Party Size</p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50/60 text-center">
                <p className="text-lg font-bold text-emerald-700">{selectedCustomer.totalSpent.toFixed(1)} JOD</p>
                <p className="text-[10px] text-slate-500">Total Spent</p>
              </div>
            </div>

            <div className="text-xs text-slate-600 space-y-1 bg-gray-50 p-3.5 rounded-xl">
              <p>
                <strong>Last Visit Date:</strong> {selectedCustomer.lastVisitDate} (
                {computeCustomerLifecycle(selectedCustomer).daysAbsent} days ago)
              </p>
              <p>
                <strong>Average Bill:</strong> {selectedCustomer.avgBill.toFixed(3)} JOD ·{' '}
                <strong>Preferred Zone:</strong> {selectedCustomer.zone}
              </p>
              <p>
                <strong>Favorite Items:</strong> {selectedCustomer.items}
              </p>
            </div>

            {/* تعديل الحالة (VIP / Regular / Auto / Blacklist مع تأكيد الحظر) */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-600">
                Guest Status Control (Override Auto-VIP or Regular)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => applyCustomerStatusOverride(selectedCustomer.id, 'vip')}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    selectedCustomer.statusOverride === 'vip'
                      ? 'bg-amber-100 border-amber-400 text-amber-900'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  VIP
                </button>
                <button
                  type="button"
                  onClick={() => applyCustomerStatusOverride(selectedCustomer.id, 'regular')}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    selectedCustomer.statusOverride === 'regular'
                      ? 'bg-blue-100 border-blue-400 text-[#075c84]'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  Regular
                </button>
                <button
                  type="button"
                  onClick={() => applyCustomerStatusOverride(selectedCustomer.id, 'auto')}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    selectedCustomer.statusOverride === 'auto'
                      ? 'bg-[#113e4c] text-white border-[#113e4c]'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  Auto / None
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmBlacklistId(selectedCustomer.id)}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    selectedCustomer.statusOverride === 'blacklist'
                      ? 'bg-red-600 border-red-600 text-white'
                      : 'border-red-200 text-red-600 hover:bg-red-50'
                  }`}
                >
                  Blacklist
                </button>
              </div>

              {/* مربع تأكيد الحظر لمنع الضغط بالخطأ */}
              {confirmBlacklistId === selectedCustomer.id && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-red-800 font-semibold">
                    Are you sure you want to blacklist {selectedCustomer.name} from booking your venue?
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmBlacklistId(null)}
                      className="px-2.5 py-1 rounded-lg bg-white border text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => applyCustomerStatusOverride(selectedCustomer.id, 'blacklist')}
                      className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold"
                    >
                      Confirm Blacklist
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Notes / Preferences */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Notes & Preferences</label>
              <textarea
                rows={2}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                className={input}
                placeholder="Seating preferences, allergies, birthday..."
              />
              <div className="flex justify-end mt-2">
                <button
                  type="button"
                  onClick={saveCustomerNote}
                  className="px-3.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold"
                >
                  Save Note
                </button>
              </div>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => {
                  const target = selectedCustomer;
                  setSelectedCustomer(null);
                  openOfferForCustomer(target);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#bdff00] text-[#113e4c] text-xs font-bold"
              >
                <Send size={14} /> Send Direct Offer to {selectedCustomer.name}
              </button>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Targeted In-App Offers Modal (4 خطوات سريعة) */}
      {offerModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="fixed inset-0" onClick={() => setOfferModalOpen(false)} />
          <div className="relative z-10 bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-lg text-[#113e4c]">Send Targeted Tawelti Offer</h3>
                <p className="text-xs text-slate-500">Step {offerStep} of 4 · Redeemable strictly via Tawelti reservation</p>
              </div>
              <button onClick={() => setOfferModalOpen(false)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            {/* Step Indicator */}
            <div className="grid grid-cols-4 gap-1.5">
              {['1. Target', '2. Reward', '3. Conditions', '4. Delivery'].map((label, idx) => (
                <div
                  key={label}
                  className={`py-1.5 text-center rounded-lg text-[11px] font-bold ${
                    offerStep === idx + 1
                      ? 'bg-[#bdff00] text-[#113e4c]'
                      : offerStep > idx + 1
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {label}
                </div>
              ))}
            </div>

            {/* Step 1: Target */}
            {/* Step 1: Target */}
            {offerStep === 1 && (
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-600">Select Target Audience</label>

                {openedFromSpecificGuest ? (
                  <label className="flex items-center justify-between p-3 rounded-xl border-2 border-[#113e4c] bg-[#bdff00]/25 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        checked={offerForm.targetType === 'single'}
                        onChange={() => setOfferForm({ ...offerForm, targetType: 'single' })}
                      />
                      <span className="text-xs font-bold text-[#113e4c]">
                        Specific Guest: {offerForm.targetCustomerName}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#113e4c] bg-[#bdff00] px-2 py-0.5 rounded-md">
                      ✓ Selected
                    </span>
                  </label>
                ) : (
                  <div
                    className={`p-3 rounded-xl border-2 space-y-2.5 transition-all ${
                      offerForm.targetType === 'single'
                        ? 'border-[#113e4c] bg-[#F9FFF0]'
                        : 'border-gray-200 bg-gray-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-xs font-bold text-[#113e4c] cursor-pointer">
                        <input
                          type="radio"
                          checked={offerForm.targetType === 'single'}
                          onChange={() => setOfferForm({ ...offerForm, targetType: 'single' })}
                        />
                        <span>Specific Guest (Quick Search)</span>
                      </label>
                      {offerForm.targetType === 'single' && offerForm.targetCustomerName && (
                        <span className="text-[11px] font-bold text-[#113e4c] bg-[#bdff00] px-2.5 py-0.5 rounded-full">
                          ✓ {offerForm.targetCustomerName}
                        </span>
                      )}
                    </div>

                    {offerForm.targetType === 'single' && (
                      <div className="space-y-1.5 pt-1">
                        <input
                          value={guestOfferSearch}
                          onChange={(e) => setGuestOfferSearch(e.target.value)}
                          placeholder="Type guest name or last 4 digits..."
                          className={input}
                        />
                        <div className="max-h-32 overflow-y-auto bg-white border border-gray-200 rounded-xl divide-y">
                          {customers
                            .filter(
                              (c) =>
                                c.name.toLowerCase().includes(guestOfferSearch.toLowerCase()) ||
                                c.phone.slice(-4).includes(guestOfferSearch)
                            )
                            .map((c) => {
                              const isSelected = offerForm.targetCustomerName === c.name;
                              return (
                                <button
                                  type="button"
                                  key={c.id}
                                  onClick={() =>
                                    setOfferForm({
                                      ...offerForm,
                                      targetType: 'single',
                                      targetCustomerName: c.name,
                                    })
                                  }
                                  className={`w-full text-left px-3 py-2 text-xs flex justify-between items-center transition-colors ${
                                    isSelected
                                      ? 'bg-[#bdff00]/40 text-[#113e4c] font-bold'
                                      : 'hover:bg-gray-50 text-gray-700'
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                                        isSelected
                                          ? 'bg-[#113e4c] text-[#bdff00]'
                                          : 'border border-gray-300 text-transparent'
                                      }`}
                                    >
                                      ✓
                                    </span>
                                    <span>{c.name}</span>
                                  </div>
                                  <span className="font-mono text-slate-500">{maskPhoneNumber(c.phone)}</span>
                                </button>
                              );
                            })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {[
                  { id: 'all_vips', label: 'All VIP Guests (4+ visits or assigned VIP)' },
                  { id: 'at_risk', label: 'At Risk — Missing You (No visit in 60+ days)' },
                  { id: 'tourists', label: 'Tourists & Expats (Non-Jordanian numbers)' },
                  { id: 'high_spenders', label: 'High Spenders (+50 JOD average bill)' },
                ].map((opt) => {
                  const isChecked = offerForm.targetType === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-center justify-between p-3 rounded-xl border-2 cursor-pointer transition-all ${
                        isChecked ? 'border-[#113e4c] bg-[#F9FFF0]' : 'border-gray-200 hover:bg-gray-50/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          checked={isChecked}
                          onChange={() => setOfferForm({ ...offerForm, targetType: opt.id as any })}
                        />
                        <span className="text-xs font-semibold text-[#113e4c]">{opt.label}</span>
                      </div>
                      {isChecked && (
                        <span className="text-xs font-bold text-[#113e4c] bg-[#bdff00] px-2 py-0.5 rounded-md">
                          ✓
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            )}

            {offerStep < 4 ? (
                <button
                  type="button"
                  disabled={
                    offerStep === 1 &&
                    offerForm.targetType === 'single' &&
                    !offerForm.targetCustomerName
                  }
                  onClick={() => setOfferStep((s) => (s + 1) as any)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#bdff00] px-4 py-2.5 text-sm font-semibold text-[#113e4c] hover:brightness-95 transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next Step →
                </button>
              ) : (
                <Btn onClick={handleLaunchOffer}>
                  <Send size={14} /> Send Offer Now
                </Btn>
              )}

            {/* Step 2: Reward + Min. Spend + Offer Note */}
            {offerStep === 2 && (
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-600">Choose Gift or Discount Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'percentage', label: '% Off Bill' },
                    { id: 'free_item', label: 'Free Menu Item' },
                    { id: 'fixed_voucher', label: 'Fixed JOD Voucher' },
                  ].map((r) => (
                    <button
                      type="button"
                      key={r.id}
                      onClick={() => setOfferForm({ ...offerForm, rewardType: r.id as any })}
                      className={`py-2.5 px-2 rounded-xl text-xs font-bold border ${
                        offerForm.rewardType === r.id
                          ? 'bg-[#bdff00] border-[#bdff00] text-[#113e4c]'
                          : 'border-gray-200 text-gray-600'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>

                {offerForm.rewardType === 'percentage' && (
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Discount Percentage (%) *">
                      <input
                        type="number"
                        value={offerForm.rewardValue}
                        onChange={(e) => setOfferForm({ ...offerForm, rewardValue: e.target.value })}
                        className={input}
                        placeholder="15"
                      />
                    </Field>
                    <Field label="Min. Spend (JOD) — Optional">
                      <input
                        type="number"
                        step="0.5"
                        value={offerForm.minSpendJod}
                        onChange={(e) => setOfferForm({ ...offerForm, minSpendJod: e.target.value })}
                        className={input}
                        placeholder="e.g. 25"
                      />
                    </Field>
                  </div>
                )}

                {offerForm.rewardType === 'free_item' && (
                  <Field label="Select Free Menu Item (High perceived value, low cost)">
                    <select
                      value={offerForm.freeItemName}
                      onChange={(e) => setOfferForm({ ...offerForm, freeItemName: e.target.value })}
                      className={input}
                    >
                      <option>Tiramisu / Signature Dessert</option>
                      <option>Welcome Drink / Signature Mojito</option>
                      <option>Osmalieh with Ashta Cream</option>
                      <option>Hummos Beiruti Appetizer</option>
                    </select>
                  </Field>
                )}

                {offerForm.rewardType === 'fixed_voucher' && (
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Voucher Value (JOD) *">
                      <input
                        type="number"
                        value={offerForm.rewardValue}
                        onChange={(e) => setOfferForm({ ...offerForm, rewardValue: e.target.value })}
                        className={input}
                        placeholder="5"
                      />
                    </Field>
                    <Field label="Min. Spend (JOD) — Optional">
                      <input
                        type="number"
                        step="0.5"
                        value={offerForm.minSpendJod}
                        onChange={(e) => setOfferForm({ ...offerForm, minSpendJod: e.target.value })}
                        className={input}
                        placeholder="e.g. 20"
                      />
                    </Field>
                  </div>
                )}

                <Field label="Note / Condition sent with Notification (Optional)">
                  <input
                    value={offerForm.offerNote}
                    onChange={(e) => setOfferForm({ ...offerForm, offerNote: e.target.value })}
                    className={input}
                    placeholder="e.g. Valid on food items only, excludes shisha & beverages"
                  />
                </Field>
              </div>
            )}

            {/* Step 3: Conditions */}
            {offerStep === 3 && (
              <div className="space-y-4">
                <Field label="Validity Duration (Days)">
                  <select
                    value={offerForm.validDays}
                    onChange={(e) => setOfferForm({ ...offerForm, validDays: Number(e.target.value) })}
                    className={input}
                  >
                    <option value={7}>Valid for 7 days</option>
                    <option value={14}>Valid for 14 days</option>
                    <option value={30}>Valid for 30 days</option>
                  </select>
                </Field>

                <label className="flex items-center gap-2 text-xs font-bold text-[#113e4c] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={offerForm.specificDaysOnly}
                    onChange={(e) => setOfferForm({ ...offerForm, specificDaysOnly: e.target.checked })}
                  />
                  Restrict to specific off-peak weekdays (e.g. Sun–Wed)
                </label>

                {offerForm.specificDaysOnly && (
                  <div className="flex flex-wrap gap-1.5">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => {
                      const active = offerForm.allowedDays.includes(d);
                      return (
                        <button
                          type="button"
                          key={d}
                          onClick={() =>
                            setOfferForm({
                              ...offerForm,
                              allowedDays: active
                                ? offerForm.allowedDays.filter((x) => x !== d)
                                : [...offerForm.allowedDays, d],
                            })
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                            active ? 'bg-[#bdff00] border-[#bdff00]' : 'border-gray-200 text-gray-500'
                          }`}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Step 4: Delivery & Tawelti Lock-in */}
            {offerStep === 4 && (
              <div className="p-4 rounded-2xl bg-[#F9FFF0] border border-[#bdff00] space-y-2.5 text-xs text-[#113e4c]">
                <p className="font-bold text-sm">Delivery & App Lock-in Summary</p>
                <ul className="list-disc pl-5 space-y-1 text-slate-700">
                  <li>
                    Sent immediately as a <strong>Push Notification</strong> with your note:{' '}
                    <em>“{offerForm.offerNote || 'No extra note'}”</em>.
                  </li>
                  {offerForm.minSpendJod && (
                    <li>
                      Minimum bill condition: <strong>{offerForm.minSpendJod} JOD</strong>.
                    </li>
                  )}
                  <li>
                    Saved inside <strong>“My Vouchers”</strong> in the Tawelti user app under your venue name.
                  </li>
                </ul>
              </div>
            )}

            <div className="flex justify-between items-center pt-3 border-t border-gray-100">
              {offerStep > 1 ? (
                <button
                  type="button"
                  onClick={() => setOfferStep((s) => (s - 1) as any)}
                  className="px-4 py-2 rounded-xl border text-xs font-semibold"
                >
                  Back
                </button>
              ) : (
                <div />
              )}

              {offerStep < 4 ? (
                <Btn onClick={() => setOfferStep((s) => (s + 1) as any)}>Next Step →</Btn>
              ) : (
                <Btn onClick={handleLaunchOffer}>
                  <Send size={14} /> Send Offer Now
                </Btn>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. Add Yours Modal (إضافة عميل فردي مع اختيار الحالة أو رفع قاعدة بيانات المطعم) */}
      {addYoursOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="fixed inset-0" onClick={() => setAddYoursOpen(false)} />
          <div className="relative z-10 bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-lg text-[#113e4c]">Add Your Own Guests</h3>
                <p className="text-xs text-slate-500">Add a regular guest or upload your venue’s CRM list</p>
              </div>
              <button onClick={() => setAddYoursOpen(false)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-gray-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setAddMode('single')}
                className={`py-2 rounded-lg text-xs font-bold ${
                  addMode === 'single' ? 'bg-white text-[#113e4c] shadow-xs' : 'text-gray-500'
                }`}
              >
                Single Guest
              </button>
              <button
                type="button"
                onClick={() => setAddMode('bulk')}
                className={`py-2 rounded-lg text-xs font-bold ${
                  addMode === 'bulk' ? 'bg-white text-[#113e4c] shadow-xs' : 'text-gray-500'
                }`}
              >
                Upload CSV / Excel List
              </button>
            </div>

            {addMode === 'single' ? (
              <form onSubmit={handleAddSingleCustomer} className="space-y-3">
                <Field label="Guest Full Name *">
                  <input
                    required
                    value={singleGuestForm.name}
                    onChange={(e) => setSingleGuestForm({ ...singleGuestForm, name: e.target.value })}
                    className={input}
                    placeholder="e.g. Zaid Al-Majali"
                  />
                </Field>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Phone Number *">
                    <input
                      required
                      value={singleGuestForm.phone}
                      onChange={(e) => setSingleGuestForm({ ...singleGuestForm, phone: e.target.value })}
                      className={input}
                      placeholder="+962 79 XXX XXXX"
                    />
                  </Field>
                  <Field label="Guest Status">
                    <select
                      value={singleGuestForm.statusOverride}
                      onChange={(e) =>
                        setSingleGuestForm({
                          ...singleGuestForm,
                          statusOverride: e.target.value as 'auto' | 'vip' | 'regular',
                        })
                      }
                      className={input}
                    >
                      <option value="auto">Auto (By Visits)</option>
                      <option value="vip">VIP Guest</option>
                      <option value="regular">Regular Guest</option>
                    </select>
                  </Field>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Field label="Visits">
                    <input
                      type="number"
                      min={1}
                      value={singleGuestForm.visits}
                      onChange={(e) => setSingleGuestForm({ ...singleGuestForm, visits: Number(e.target.value) })}
                      className={input}
                    />
                  </Field>
                  <Field label="Total Guests">
                    <input
                      type="number"
                      min={1}
                      value={singleGuestForm.totalGuests}
                      onChange={(e) => setSingleGuestForm({ ...singleGuestForm, totalGuests: Number(e.target.value) })}
                      className={input}
                    />
                  </Field>
                  <Field label="Avg Bill (JOD)">
                    <input
                      type="number"
                      step="0.5"
                      value={singleGuestForm.avgBill}
                      onChange={(e) => setSingleGuestForm({ ...singleGuestForm, avgBill: Number(e.target.value) })}
                      className={input}
                    />
                  </Field>
                </div>
                <Field label="Notes / Preferences">
                  <input
                    value={singleGuestForm.notes}
                    onChange={(e) => setSingleGuestForm({ ...singleGuestForm, notes: e.target.value })}
                    className={input}
                    placeholder="VIP preference, favorite table..."
                  />
                </Field>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setAddYoursOpen(false)}
                    className="px-4 py-2 rounded-xl border text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <Btn type="submit">Add Guest to CRM</Btn>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <label className="border-2 border-dashed border-[#00aaff]/50 bg-[#00aaff]/5 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-[#00aaff]">
                  <Upload size={26} className="text-[#00aaff] mb-2" />
                  <p className="text-xs font-bold text-[#113e4c]">Click to upload CSV or Excel (.xlsx) file</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Columns supported: Name, Phone, Status (VIP/Regular), Visits, Avg Bill, Notes
                  </p>
                  <input type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={handleBulkFileUpload} />
                </label>

                {bulkSuccessCount !== null && (
                  <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-xs text-green-800 font-semibold">
                    Successfully imported {bulkSuccessCount} guests into your Tawelti CRM! You can now send them targeted vouchers.
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setAddYoursOpen(false)}
                    className="px-4 py-2 rounded-xl bg-[#bdff00] text-xs font-bold"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function Upselling() {
  const [menuGroups, setMenuGroups] = useState<MenuCategoryGroup[]>(INITIAL_ZUWADEH_MENU);
  const [isMenuOpen, setIsMenuOpen] = useState(false); // مسكر افتراضياً حتى يفتحه المستخدم
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('ALL');
  const [menuSearch, setMenuSearch] = useState('');

  // إضافة / تعديل طبق
  const [showDishModal, setShowDishModal] = useState(false);
  const [editingDish, setEditingDish] = useState<{ groupId: string; itemId?: string } | null>(null);
  const [dishForm, setDishForm] = useState({
    groupId: INITIAL_ZUWADEH_MENU[0].id,
    nameEn: '',
    nameAr: '',
    price: '',
    description: '',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&auto=format&fit=crop&q=80',
    inStock: true,
  });

  const handleAddCategory = () => {
    const titleEn = window.prompt('Enter Category Name (English) e.g. Pasta & Pizza:');
    if (!titleEn?.trim()) return;
    const titleAr = window.prompt('Enter Category Name (Arabic) e.g. باستا وبيتزا:') || titleEn.trim();
    setMenuGroups((prev) => [
      ...prev,
      { id: `cat_${Date.now()}`, titleEn: titleEn.trim(), titleAr: titleAr.trim(), items: [] },
    ]);
    setIsMenuOpen(true);
  };

  const openAddDish = (groupId?: string) => {
    setEditingDish({ groupId: groupId || menuGroups[0]?.id || 'cat_specials' });
    setDishForm({
      groupId: groupId || menuGroups[0]?.id || 'cat_specials',
      nameEn: '',
      nameAr: '',
      price: '',
      description: '',
      image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&auto=format&fit=crop&q=80',
      inStock: true,
    });
    setShowDishModal(true);
  };

  const openEditDish = (groupId: string, item: any) => {
    setEditingDish({ groupId, itemId: item.id });
    setDishForm({
      groupId,
      nameEn: item.nameEn,
      nameAr: item.nameAr,
      price: String(item.price),
      description: item.description,
      image: item.image || 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&auto=format&fit=crop&q=80',
      inStock: item.inStock,
    });
    setShowDishModal(true);
  };

  const handleSaveDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishForm.nameEn.trim() || !dishForm.price) return;

    setMenuGroups((prev) =>
      prev.map((group) => {
        if (group.id !== dishForm.groupId) {
          if (editingDish?.itemId) {
            return { ...group, items: group.items.filter((i) => i.id !== editingDish.itemId) };
          }
          return group;
        }

        if (editingDish?.itemId) {
          const existsInGroup = group.items.some((i) => i.id === editingDish.itemId);
          if (existsInGroup) {
            return {
              ...group,
              items: group.items.map((i) =>
                i.id === editingDish.itemId
                  ? {
                      ...i,
                      nameEn: dishForm.nameEn.trim(),
                      nameAr: dishForm.nameAr.trim() || dishForm.nameEn.trim(),
                      price: parseFloat(dishForm.price) || 0,
                      description: dishForm.description.trim(),
                      image: dishForm.image,
                      inStock: dishForm.inStock,
                    }
                  : i
              ),
            };
          }
        }

        return {
          ...group,
          items: [
            ...group.items,
            {
              id: `dish_${Date.now()}`,
              nameEn: dishForm.nameEn.trim(),
              nameAr: dishForm.nameAr.trim() || dishForm.nameEn.trim(),
              price: parseFloat(dishForm.price) || 0,
              description: dishForm.description.trim(),
              image: dishForm.image,
              inStock: dishForm.inStock,
            },
          ],
        };
      })
    );
    setShowDishModal(false);
    setIsMenuOpen(true);
  };

  const toggleDishStock = (groupId: string, itemId: string) => {
    setMenuGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              items: g.items.map((item) =>
                item.id === itemId ? { ...item, inStock: !item.inStock } : item
              ),
            }
          : g
      )
    );
  };

  const deleteDish = (groupId: string, itemId: string) => {
    setMenuGroups((prev) =>
      prev.map((g) =>
        g.id === groupId ? { ...g, items: g.items.filter((i) => i.id !== itemId) } : g
      )
    );
  };

  // Upselling Pairs (في الأعلى)
  const [pairs, setPairs] = useState([
    { a: 'Mixed Grill Platter', b: 'Hummos Beiruti', note: 'Pair your grill platter with fresh Beirut Hummos!' },
    { a: 'Ribeye Steak & Mushroom Sauce', b: 'Fresh Lemon & Mint', note: 'Refreshing signature drink pairing' },
  ]);
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [pitch, setPitch] = useState('');

  const allFlatDishes = menuGroups.flatMap((g) => g.items);
  const totalDishesCount = allFlatDishes.length;
  const outOfStockCount = allFlatDishes.filter((d) => !d.inStock).length;

  const visibleGroups = menuGroups
    .filter((g) => activeCategoryFilter === 'ALL' || g.id === activeCategoryFilter)
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (item) =>
          item.nameEn.toLowerCase().includes(menuSearch.toLowerCase()) ||
          item.nameAr.includes(menuSearch)
      ),
    }))
    .filter((g) => g.items.length > 0 || activeCategoryFilter !== 'ALL');

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#113e4c]">Smart Upselling & Menu Manager</h1>
          <p className="text-slate-500 text-sm">
            Configure pre-order add-on suggestions above, or expand your full menu below to manage stock and dishes.
          </p>
        </div>
      </div>

      {/* 1. Smart Pre-Order Upselling Pairings (في الأعلى + مقسمة حسب الكاتيجوريز) */}
      <Card
        title="Smart Pre-Order Upselling Pairings"
        desc="Select a trigger dish and a recommended add-on grouped by your menu categories."
      >
        <div className="grid md:grid-cols-3 gap-4">
          <Field label="When guest selects (by Category)">
            <select className={input} value={a} onChange={(e) => setA(e.target.value)}>
              <option value="">Choose trigger item...</option>
              {menuGroups.map((group) => (
                <optgroup key={group.id} label={`${group.titleEn} (${group.titleAr})`}>
                  {group.items.map((item) => (
                    <option key={item.id} value={item.nameEn}>
                      {item.nameEn} ({item.price.toFixed(2)} JOD)
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </Field>

          <Field label="Suggest this add-on (by Category)">
            <select className={input} value={b} onChange={(e) => setB(e.target.value)}>
              <option value="">Choose add-on item...</option>
              {menuGroups.map((group) => (
                <optgroup key={group.id} label={`${group.titleEn} (${group.titleAr})`}>
                  {group.items.map((item) => (
                    <option key={item.id} value={item.nameEn}>
                      {item.nameEn} ({item.price.toFixed(2)} JOD)
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </Field>

          <Field label="Custom suggestion message">
            <input
              className={input}
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              placeholder="e.g. Complete your meal with..."
            />
          </Field>
        </div>

        <div className="mt-4">
          <Btn
            onClick={() => {
              if (a && b && a !== b) {
                setPairs([...pairs, { a, b, note: pitch || 'Chef recommended pairing' }]);
                setA('');
                setB('');
                setPitch('');
              }
            }}
          >
            <Plus size={16} /> Add pairing
          </Btn>
        </div>

        <div className="space-y-3 mt-5">
          {pairs.map((p, i) => (
            <div className="border rounded-xl p-4 flex items-center gap-3 bg-[#F9FFF0]/50" key={i}>
              <div className="flex-1">
                <b className="text-[#113e4c]">{p.a}</b>
                <p className="text-sm text-slate-500">
                  Suggest with → <strong className="text-[#00aaff]">{p.b}</strong> · “{p.note}”
                </p>
              </div>
              <button onClick={() => setPairs(pairs.filter((_, j) => j !== i))} className="text-slate-400 hover:text-red-500">
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* 2. Collapsible Full Interactive Menu (مسكر افتراضياً لتجنب الازدحام ويفتح عند الضغط) */}
      <section className="bg-white rounded-2xl border border-[#e8eedf] shadow-sm overflow-hidden">
        <div
          onClick={() => setIsMenuOpen((prev) => !prev)}
          className="p-6 flex flex-wrap justify-between items-center gap-4 cursor-pointer hover:bg-gray-50/70 transition"
        >
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-semibold text-[#113e4c] text-lg">
                Full Venue Menu & Stock Availability
              </h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#bdff00] text-[#113e4c] font-bold">
                {totalDishesCount} Items
              </span>
              {outOfStockCount > 0 && (
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 font-bold">
                  {outOfStockCount} Out of Stock
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Click to {isMenuOpen ? 'collapse' : 'expand'} your full categorized menu, edit prices/photos, or mark items In-Stock / Out-of-Stock.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleAddCategory();
              }}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#113e4c] hover:bg-gray-50"
            >
              + Category
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openAddDish();
              }}
              className="px-3.5 py-2 rounded-xl bg-[#bdff00] text-xs font-semibold text-[#113e4c] hover:brightness-95"
            >
              + Add Dish
            </button>
            <span className="p-2 rounded-xl bg-gray-100 text-gray-600 text-xs font-semibold">
              {isMenuOpen ? 'Hide ▲' : 'Open ▼'}
            </span>
          </div>
        </div>

        {isMenuOpen && (
          <div className="p-6 pt-2 border-t border-gray-100 space-y-4">
            <div className="relative max-w-md">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                placeholder="Search dish in English or Arabic..."
                className={input + ' pl-9'}
              />
            </div>

            {/* Category Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                type="button"
                onClick={() => setActiveCategoryFilter('ALL')}
                className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
                  activeCategoryFilter === 'ALL'
                    ? 'bg-[#113e4c] text-[#bdff00]'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                All Categories ({totalDishesCount})
              </button>
              {menuGroups.map((g) => (
                <button
                  type="button"
                  key={g.id}
                  onClick={() => setActiveCategoryFilter(g.id)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                    activeCategoryFilter === g.id
                      ? 'bg-[#bdff00] text-[#113e4c]'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {g.titleEn} ({g.items.length})
                </button>
              ))}
            </div>

            {/* Dishes with Photos */}
            <div className="space-y-6 pt-2">
              {visibleGroups.map((group) => (
                <div key={group.id} className="border border-gray-100 rounded-2xl p-4 bg-[#F9FFF0]/50 space-y-3">
                  <div className="flex justify-between items-center border-b border-gray-200/70 pb-2.5">
                    <h3 className="font-bold text-base text-[#113e4c]">
                      {group.titleEn}{' '}
                      <span className="text-xs font-normal text-gray-500 mr-1">({group.titleAr})</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => openAddDish(group.id)}
                      className="text-xs font-semibold text-[#00aaff] hover:underline flex items-center gap-1"
                    >
                      <Plus size={13} /> Add to {group.titleEn}
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-3">
                    {group.items.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border bg-white flex items-center gap-3 transition ${
                          item.inStock ? 'border-gray-200/80' : 'border-red-200 bg-red-50/30 opacity-75'
                        }`}
                      >
                        <img
                          src={item.image}
                          alt={item.nameEn}
                          className="w-16 h-16 rounded-xl object-cover flex-shrink-0 border border-gray-100"
                        />

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="font-bold text-sm text-[#113e4c] truncate">{item.nameEn}</p>
                            <span className="text-xs text-gray-500">({item.nameAr})</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{item.description}</p>
                          <p className="text-sm font-bold text-[#00aaff] mt-1">
                            {item.price.toFixed(3)} JOD
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleDishStock(group.id, item.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                              item.inStock
                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                : 'bg-red-100 text-red-700 hover:bg-red-200'
                            }`}
                          >
                            {item.inStock ? 'In Stock' : 'Out of Stock'}
                          </button>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditDish(group.id, item)}
                              className="px-2 py-1 rounded-lg text-gray-500 hover:text-[#113e4c] hover:bg-gray-100 text-xs font-medium"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteDish(group.id, item.id)}
                              className="p-1 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Add / Edit Dish Modal */}
      {showDishModal && (
        <form onSubmit={handleSaveDish} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg text-[#113e4c]">
                {editingDish?.itemId ? 'Edit Dish' : 'Add New Dish'}
              </h3>
              <button type="button" onClick={() => setShowDishModal(false)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            <Field label="Category">
              <select
                className={input}
                value={dishForm.groupId}
                onChange={(e) => setDishForm({ ...dishForm, groupId: e.target.value })}
              >
                {menuGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.titleEn} ({g.titleAr})
                  </option>
                ))}
              </select>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Dish Name (English) *">
                <input
                  required
                  className={input}
                  value={dishForm.nameEn}
                  onChange={(e) => setDishForm({ ...dishForm, nameEn: e.target.value })}
                  placeholder="e.g. Mixed Grill"
                />
              </Field>
              <Field label="Dish Name (Arabic)">
                <input
                  className={input}
                  value={dishForm.nameAr}
                  onChange={(e) => setDishForm({ ...dishForm, nameAr: e.target.value })}
                  placeholder="مثال: مشاوي مشكلة"
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Price (JOD) *">
                <input
                  required
                  type="number"
                  step="0.001"
                  className={input}
                  value={dishForm.price}
                  onChange={(e) => setDishForm({ ...dishForm, price: e.target.value })}
                  placeholder="0.000"
                />
              </Field>
              <Field label="Dish Photo Upload">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setDishForm({ ...dishForm, image: URL.createObjectURL(file) });
                  }}
                  className="text-xs pt-1.5"
                />
              </Field>
            </div>

            <Field label="Description">
              <textarea
                rows={2}
                className={input}
                value={dishForm.description}
                onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })}
                placeholder="Ingredients & preparation details..."
              />
            </Field>

            <label className="flex items-center gap-2 text-sm font-semibold text-[#113e4c] cursor-pointer">
              <input
                type="checkbox"
                checked={dishForm.inStock}
                onChange={(e) => setDishForm({ ...dishForm, inStock: e.target.checked })}
              />
              Available in stock
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowDishModal(false)} className="px-4 py-2 rounded-xl border text-sm">
                Cancel
              </button>
              <Btn type="submit">Save Dish</Btn>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

export function AdsAndGrowth({
  currentUserRole = 'owner',
}: {
  currentUserRole?: 'super_admin' | 'owner' | 'gm' | 'hostess';
}) {
  const [activeAdsSection, setActiveAdsSection] = useState<'campaigns' | 'placements'>('campaigns');

  // 1. الحملات المشتركة والموسمية من شركة طاولتي (تبدأ غير منضمة افتراضياً لإظهار الحالة الصفرية النظيفة)
  const [officialCampaigns, setOfficialCampaigns] = useState<
    Array<{
      id: string;
      title: string;
      badge: string;
      participationType: string;
      requiresApproval: boolean;
      venueRequirement: string;
      taweltiDeliverables: string;
      dates: string;
      joinStatus: 'none' | 'pending_approval' | 'active';
      impressions: number;
      taps: number;
      bookings: number;
      revenue: number;
    }>
  >([
    {
      id: 'camp_digital_2w',
      title: '2-Week Social Media & YouTube Blitz (Reels, Stories & Shorts)',
      badge: 'Digital · 14 Days',
      participationType: '120 JOD Co-Op Fee',
      requiresApproval: true,
      venueRequirement: 'Provide 1 signature dish/offer spotlight + 120 JOD co-op media fee',
      taweltiDeliverables:
        'Dedicated Instagram/TikTok Reels & Stories + YouTube geo-targeted ads in Amman + Home carousel',
      dates: 'Next 14 Days · 8 Venues Max',
      joinStatus: 'none',
      impressions: 14200,
      taps: 1180,
      bookings: 64,
      revenue: 2890,
    },
    {
      id: 'camp_street_mupis',
      title: 'Amman Street Mupis & Outdoor Screens Week',
      badge: 'Street Mupis · 7 Days',
      participationType: '250 JOD Sponsorship',
      requiresApproval: true,
      venueRequirement: '250 JOD outdoor media slot + verified high-res venue artwork',
      taweltiDeliverables:
        'Venue logo & visual on prime Amman street Mupis & digital screens for 7 days + push alert',
      dates: '7-Day Citywide Outdoor Flight',
      joinStatus: 'none',
      impressions: 28500,
      taps: 1640,
      bookings: 82,
      revenue: 3750,
    },
    {
      id: 'camp_amman_week',
      title: 'Amman Dining Week (Sun–Wed)',
      badge: 'In-App · 7 Days',
      participationType: 'Offer-Based · 25% Off',
      requiresApproval: false,
      venueRequirement: 'Commit to 25% off food on Sun–Wed bookings (verified Tawelti menu prices)',
      taweltiDeliverables:
        'Top placement in "Amman Dining Week" strip + push notifications to nearby diners',
      dates: 'Weekly Sun – Wed',
      joinStatus: 'none',
      impressions: 7400,
      taps: 590,
      bookings: 41,
      revenue: 1720,
    },
    {
      id: 'camp_offline_fest',
      title: 'Tawelti Offline Pop-up: Boulevard & Dabouq Fest',
      badge: 'Field Booth · Weekend',
      participationType: 'Hybrid · Welcome Voucher',
      requiresApproval: true,
      venueRequirement: '10 JOD welcome voucher for booth visitors (redeemable only via Tawelti booking)',
      taweltiDeliverables:
        'Physical Tawelti booth distribution in Abdali Boulevard & Dabouq + Reels coverage',
      dates: 'Thu – Sat · Weekend Activation',
      joinStatus: 'none',
      impressions: 9800,
      taps: 810,
      bookings: 55,
      revenue: 2410,
    },
  ]);

  const [campaignDetailModal, setCampaignDetailModal] = useState<(typeof officialCampaigns)[number] | null>(null);

  // نافذة إضافة حملة (تظهر حصرياً لحساب Super Admin الخاص بإدارة طاولتي)
  const [showNewCampaignModal, setShowNewCampaignModal] = useState(false);
  const [newCampForm, setNewCampForm] = useState({
    title: '',
    badge: 'Seasonal Campaign',
    participationType: 'Offer-Based (e.g. 20% Off)',
    requiresApproval: true,
    venueRequirement: '',
    taweltiDeliverables: '',
    dates: '7 Days',
  });

  const handleAddOfficialCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUserRole !== 'super_admin' || !newCampForm.title.trim()) return;
    setOfficialCampaigns((prev) => [
      {
        id: `camp_${Date.now()}`,
        title: newCampForm.title.trim(),
        badge: newCampForm.badge.trim(),
        participationType: newCampForm.participationType.trim(),
        requiresApproval: newCampForm.requiresApproval,
        venueRequirement: newCampForm.venueRequirement.trim() || 'Defined per campaign terms',
        taweltiDeliverables: newCampForm.taweltiDeliverables.trim() || 'In-app & social spotlight',
        dates: newCampForm.dates.trim(),
        joinStatus: 'none',
        impressions: 4200,
        taps: 320,
        bookings: 22,
        revenue: 980,
      },
      ...prev,
    ]);
    setShowNewCampaignModal(false);
    setNewCampForm({
      title: '',
      badge: 'Seasonal Campaign',
      participationType: 'Offer-Based (e.g. 20% Off)',
      requiresApproval: true,
      venueRequirement: '',
      taweltiDeliverables: '',
      dates: '7 Days',
    });
  };

  // 2. المساحات الإعلانية الممولة (التسعير الأسبوعي، الـ 14 يوم، والشهري + توازن الارتفاع البصري)
  const paidPlacements = [
    {
      id: 'priority_listing',
      title: 'Priority Listing',
      subtitle: 'Top 10 Cards in Category & Relevant Searches',
      description:
        'Appear within the first 10 venue cards in your category and in every relevant search or filter match (neighborhood, cuisine, Suitable For, and amenities).',
      highlightsTitle: 'Where It Appears:',
      highlights: [
        'Top 10 slots inside your primary & secondary venue categories.',
        'Top 10 results across area, cuisine, and occasion filters.',
      ],
      tag: 'Top 10 Visibility',
      pricing: { 7: 25, 14: 45, 30: 80 },
    },
    {
      id: 'home_hero',
      title: 'Home Hero Spotlight',
      subtitle: 'Main Discovery Screen Top Banner',
      description:
        'High-impact visual hero banner at the very top of the Tawelti Explore screen, with direct linking to a specific promotion or ticketed event.',
      highlightsTitle: 'Banner Capabilities:',
      highlights: [
        'Full-width visual card above the fold on the user Home screen.',
        'One-tap deep link to your active offer, event tickets, or venue page.',
      ],
      tag: 'Maximum Reach',
      pricing: { 7: 40, 14: 75, 30: 140 },
    },
    {
      id: 'featured_badge',
      title: 'Featured Venue Badge',
      subtitle: 'Highlighted #BDFF00 Card & Curated Strip',
      description:
        'Give your listing card an unmistakable visual edge across the app while building immediate diner trust.',
      highlightsTitle: 'Where It Appears:',
      highlights: [
        'Distinct #BDFF00 signature border & "Featured" badge in search results.',
        'Permanent inclusion in the Home "Curated Places in Amman" strip.',
      ],
      tag: 'Brand Trust',
      pricing: { 7: 35, 14: 65, 30: 120 },
    },
    {
      id: 'off_peak_boost',
      title: 'Off-Peak Smart Boost',
      subtitle: 'Conditional Priority Listing & "Available Now" Strip',
      description:
        'Fill empty daytime and weekday tables without spending ad budget during busy rush hours.',
      highlightsTitle: 'How Off-Peak Boost Works:',
      highlights: [
        'Active only in your chosen quiet hours (e.g. Sun–Wed 1–6 PM) & pauses automatically at rush hour.',
        'Features your venue in the Home "Available Now / Quiet Hours" strip, optionally linked to a Lunch Deal.',
      ],
      tag: 'Smart ROI · Exclusive',
      pricing: { 7: 20, 14: 35, 30: 65 },
    },
  ];

  const [configuringAd, setConfiguringAd] = useState<(typeof paidPlacements)[number] | null>(null);
  const [adDuration, setAdDuration] = useState<7 | 14 | 30>(7);
  const [offPeakDays, setOffPeakDays] = useState<string[]>(['Sun', 'Mon', 'Tue', 'Wed']);
  const [offPeakFrom, setOffPeakFrom] = useState('13:00');
  const [offPeakTo, setOffPeakTo] = useState('18:00');
  const [linkedOfferOrEvent, setLinkedOfferOrEvent] = useState('Weekday / Lunch Deal');
  const [requestedBoosts, setRequestedBoosts] = useState<
    Array<{
      id: string;
      title: string;
      duration: number;
      pricePaid: number;
      scheduleNote: string;
      status: 'Active';
      impressions: number;
      taps: number;
      bookings: number;
      revenue: number;
    }>
  >([]);

  const handleCampaignButtonClick = (camp: (typeof officialCampaigns)[number]) => {
    if (camp.joinStatus === 'none') {
      setOfficialCampaigns((prev) =>
        prev.map((c) =>
          c.id === camp.id
            ? { ...c, joinStatus: c.requiresApproval ? 'pending_approval' : 'active' }
            : c
        )
      );
    } else {
      setCampaignDetailModal(camp);
    }
  };

  const handleWithdrawCampaign = (id: string) => {
    setOfficialCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, joinStatus: 'none' } : c))
    );
    setCampaignDetailModal(null);
  };

  const handleConfirmAdRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!configuringAd) return;

    const totalPrice = configuringAd.pricing[adDuration];
    const scheduleNote =
      configuringAd.id === 'off_peak_boost'
        ? `${offPeakDays.join(', ')} (${offPeakFrom} – ${offPeakTo}) · Linked: ${linkedOfferOrEvent}`
        : configuringAd.id === 'home_hero'
        ? `Linked to: ${linkedOfferOrEvent}`
        : 'All Operating Hours';

    setRequestedBoosts((prev) => [
      {
        id: `${configuringAd.id}_${Date.now()}`,
        title: configuringAd.title,
        duration: adDuration,
        pricePaid: totalPrice,
        scheduleNote,
        status: 'Active',
        impressions: 2400,
        taps: 210,
        bookings: 16,
        revenue: 720,
      },
      ...prev,
    ]);
    setConfiguringAd(null);
  };

  // حساب الأداء الحي (يُحتسب فقط للحملات النشطة فعلياً + الإعلانات المفعلة)
  const activeOfficialCampaigns = officialCampaigns.filter((c) => c.joinStatus === 'active');
  const pendingCampaignsCount = officialCampaigns.filter((c) => c.joinStatus === 'pending_approval').length;
  const hasActiveMetrics = activeOfficialCampaigns.length > 0 || requestedBoosts.length > 0;

  const liveMetrics = {
    impressions:
      activeOfficialCampaigns.reduce((acc, c) => acc + c.impressions, 0) +
      requestedBoosts.reduce((acc, b) => acc + b.impressions, 0),
    taps:
      activeOfficialCampaigns.reduce((acc, c) => acc + c.taps, 0) +
      requestedBoosts.reduce((acc, b) => acc + b.taps, 0),
    bookings:
      activeOfficialCampaigns.reduce((acc, c) => acc + c.bookings, 0) +
      requestedBoosts.reduce((acc, b) => acc + b.bookings, 0),
    revenue:
      activeOfficialCampaigns.reduce((acc, c) => acc + c.revenue, 0) +
      requestedBoosts.reduce((acc, b) => acc + b.revenue, 0),
  };

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#113e4c]">In-App Advertising & Growth</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Join Tawelti official campaigns or activate weekly/monthly placement boosts to fill your tables.
          </p>
        </div>
      </div>

      {/* Top ROI Strip: 4 Clean White Cards (نفس ستايل كاردات بروفايل الزبون + حالة صفرية ترحيبية) */}
      <section className="bg-white rounded-2xl border border-[#e8eedf] p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Campaign & Boost ROI Overview
          </span>
          {!hasActiveMetrics ? (
            <span className="text-xs text-[#075c84] font-medium">
              {pendingCampaignsCount > 0
                ? `${pendingCampaignsCount} campaign awaiting artwork/payment approval — live stats will appear once active.`
                : 'No active campaigns yet — join a campaign or launch a boost below to start tracking bookings.'}
            </span>
          ) : (
            <span className="text-xs font-semibold text-emerald-700">
              ● Live tracking ({activeOfficialCampaigns.length + requestedBoosts.length} active)
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-100 text-center">
            <p className="text-xl font-bold text-[#113e4c]">
              {liveMetrics.impressions.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Impressions</p>
          </div>
          <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-100/60 text-center">
            <p className="text-xl font-bold text-[#075c84]">
              {liveMetrics.taps.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Profile Taps</p>
          </div>
          <div className="p-3.5 rounded-xl bg-purple-50/50 border border-purple-100/60 text-center">
            <p className="text-xl font-bold text-purple-700">
              {liveMetrics.bookings}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Confirmed Bookings</p>
          </div>
          <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-100/60 text-center">
            <p className="text-xl font-bold text-emerald-700">
              {liveMetrics.revenue.toLocaleString()} JOD
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Generated Revenue</p>
          </div>
        </div>
      </section>

      {/* Unified Side-by-Side Section Toggle Buttons */}
      <div className="grid grid-cols-2 gap-3 bg-white p-2 rounded-2xl border border-[#e8eedf] shadow-sm">
        <button
          type="button"
          onClick={() => setActiveAdsSection('campaigns')}
          className={`py-3.5 px-4 rounded-xl text-sm font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-2 ${
            activeAdsSection === 'campaigns'
              ? 'bg-[#113e4c] text-white shadow-sm'
              : 'text-slate-600 hover:bg-gray-50'
          }`}
        >
          <span>1. Tawelti Official Campaigns</span>
          <span
            className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${
              activeAdsSection === 'campaigns'
                ? 'bg-white/15 text-[#bdff00]'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            Digital, Street Mupis & Seasonal
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveAdsSection('placements')}
          className={`py-3.5 px-4 rounded-xl text-sm font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-2 ${
            activeAdsSection === 'placements'
              ? 'bg-[#113e4c] text-white shadow-sm'
              : 'text-slate-600 hover:bg-gray-50'
          }`}
        >
          <span>2. Paid Placements & Smart Boosts</span>
          <span
            className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${
              activeAdsSection === 'placements'
                ? 'bg-white/15 text-[#bdff00]'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            Weekly / 14-Day / Monthly
          </span>
        </button>
      </div>

      {/* SECTION 1: Tawelti Official Campaigns */}
      {activeAdsSection === 'campaigns' && (
        <section className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#113e4c]">
                Tawelti Official Campaigns (Digital, Street Mupis & Co-Marketing)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Participate in curated seasonal, social media, and street Mupis campaigns managed by Tawelti.
              </p>
            </div>

            {/* يظهر حصرياً لحساب إدارة طاولتي (Super Admin) ومخفي تماماً عن المطاعم */}
            {currentUserRole === 'super_admin' && (
              <button
                type="button"
                onClick={() => setShowNewCampaignModal(true)}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-[#113e4c] hover:bg-gray-50"
              >
                + Add Custom Campaign (Super Admin)
              </button>
            )}
          </div>

          <div className="space-y-3">
            {officialCampaigns.map((camp) => (
              <div
                key={camp.id}
                className="bg-white rounded-2xl border border-[#e8eedf] p-5 shadow-sm transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-slate-300"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-base text-[#113e4c]">{camp.title}</h3>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {camp.badge}
                    </span>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-[#075c84]">
                      {camp.participationType}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">{camp.dates}</span>
                  </div>

                  {/* سطران نظيفان مع أيقونة صح صغيرة بدون صناديق داخلية */}
                  <div className="space-y-1 text-xs text-slate-600 pt-0.5">
                    <p className="flex items-start gap-2">
                      <span className="text-[#075c84] font-bold mt-0.5">✓</span>
                      <span>
                        <strong className="text-[#113e4c]">Requirement:</strong> {camp.venueRequirement}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold mt-0.5">✓</span>
                      <span>
                        <strong className="text-[#113e4c]">Exposure:</strong> {camp.taweltiDeliverables}
                      </span>
                    </p>
                  </div>
                </div>

                {/* زر CTA بلون #BDFF00 عند الإتاحة، وحالة واضحة بعد الانضمام */}
                <div className="flex items-center gap-2.5 flex-shrink-0">
                  {camp.joinStatus === 'none' && (
                    <button
                      type="button"
                      onClick={() => handleCampaignButtonClick(camp)}
                      className="px-5 py-2.5 rounded-xl bg-[#bdff00] text-[#113e4c] text-xs font-bold hover:brightness-95 transition shadow-xs"
                    >
                      Join Campaign
                    </button>
                  )}

                  {camp.joinStatus === 'pending_approval' && (
                    <button
                      type="button"
                      onClick={() => handleCampaignButtonClick(camp)}
                      className="px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold hover:bg-amber-100 transition"
                    >
                      ✓ Joined · Pending Approval
                    </button>
                  )}

                  {camp.joinStatus === 'active' && (
                    <button
                      type="button"
                      onClick={() => handleCampaignButtonClick(camp)}
                      className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold hover:bg-emerald-100 transition"
                    >
                      ✓ Joined · Active
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 2: Self-Serve Paid Placements & Smart Boosts */}
      {activeAdsSection === 'placements' && (
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-[#113e4c]">
              Self-Serve Paid Placements & Off-Peak Smart Boosts
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose a placement package (7 days, 14 days, or 30 days) and customize your targeting window.
            </p>
          </div>

          {requestedBoosts.length > 0 && (
            <div className="space-y-2">
              {requestedBoosts.map((b) => (
                <div
                  key={b.id}
                  className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap justify-between items-center gap-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-[#113e4c]">{b.title}</span>
                    <span className="text-slate-500 ml-2">
                      · {b.duration} Days ({b.pricePaid} JOD) · {b.scheduleNote}
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                    ✓ {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-5 items-stretch">
            {paidPlacements.map((ad) => (
              <div
                key={ad.id}
                className="bg-white rounded-2xl border border-[#e8eedf] p-6 shadow-sm flex flex-col justify-between space-y-4 hover:border-slate-300 transition"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-bold text-base text-[#113e4c]">{ad.title}</h3>
                      <p className="text-xs font-semibold text-[#00aaff]">{ad.subtitle}</p>
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                      {ad.tag}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{ad.description}</p>

                  {/* مربع موحد متوازن الارتفاع لكل الكاردات (بما فيها Featured Venue Badge و Off-Peak Smart Boost) */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-[11px] text-[#113e4c]">
                    <p className="font-bold text-slate-700">{ad.highlightsTitle}</p>
                    <ul className="space-y-1 text-slate-600">
                      {ad.highlights.map((line, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-[#075c84] font-bold">✓</span>
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-slate-600 space-x-2">
                    <span className="font-bold text-[#113e4c]">{ad.pricing[7]} JOD / wk</span>
                    <span>·</span>
                    <span>{ad.pricing[14]} JOD / 14d</span>
                    <span>·</span>
                    <span className="font-bold text-[#075c84]">{ad.pricing[30]} JOD / mo</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setConfiguringAd(ad);
                      setAdDuration(7);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#bdff00] text-[#113e4c] text-xs font-bold hover:brightness-95 transition"
                  >
                    Configure & Request
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modal: Campaign Participation Details & Withdraw */}
      {campaignDetailModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="fixed inset-0" onClick={() => setCampaignDetailModal(null)} />
          <div className="relative z-10 bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-lg text-[#113e4c]">{campaignDetailModal.title}</h3>
                <p className="text-xs text-slate-500">{campaignDetailModal.participationType}</p>
              </div>
              <button onClick={() => setCampaignDetailModal(null)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
              <p>
                <strong>Status:</strong>{' '}
                {campaignDetailModal.joinStatus === 'pending_approval'
                  ? 'Pending Tawelti Account Manager Review (Artwork / Co-op Confirmation)'
                  : 'Active & Live on Tawelti'}
              </p>
              <p>
                <strong>Requirement:</strong> {campaignDetailModal.venueRequirement}
              </p>
              <p>
                <strong>Deliverables:</strong> {campaignDetailModal.taweltiDeliverables}
              </p>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => handleWithdrawCampaign(campaignDetailModal.id)}
                className="px-3.5 py-2 rounded-xl border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50"
              >
                Leave Campaign
              </button>
              <button
                type="button"
                onClick={() => setCampaignDetailModal(null)}
                className="px-4 py-2 rounded-xl bg-[#bdff00] text-[#113e4c] text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Configure & Request Paid Placement */}
      {configuringAd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="fixed inset-0" onClick={() => setConfiguringAd(null)} />
          <form
            onSubmit={handleConfirmAdRequest}
            className="relative z-10 bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-lg text-[#113e4c]">{configuringAd.title}</h3>
                <p className="text-xs text-slate-500">{configuringAd.subtitle}</p>
              </div>
              <button type="button" onClick={() => setConfiguringAd(null)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            {/* Duration Selection (7 / 14 / 30 days) */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-2">
                Select Package Duration *
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {([
                  { days: 7 as const, label: '1 Week (7d)' },
                  { days: 14 as const, label: '2 Weeks (14d)' },
                  { days: 30 as const, label: '1 Month (30d)' },
                ]).map((pkg) => (
                  <button
                    type="button"
                    key={pkg.days}
                    onClick={() => setAdDuration(pkg.days)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold border-2 transition ${
                      adDuration === pkg.days
                        ? 'bg-[#bdff00] border-[#bdff00] text-[#113e4c]'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {pkg.label}
                    <span className="block text-xs font-extrabold text-[#075c84] mt-0.5">
                      {configuringAd.pricing[pkg.days]} JOD
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {configuringAd.id === 'off_peak_boost' && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="text-xs font-bold text-[#113e4c]">
                  Conditional Priority Window (Auto-pauses outside these hours)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => {
                    const active = offPeakDays.includes(d);
                    return (
                      <button
                        type="button"
                        key={d}
                        onClick={() =>
                          setOffPeakDays((prev) =>
                            active ? prev.filter((x) => x !== d) : [...prev, d]
                          )
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                          active ? 'bg-[#113e4c] text-white border-[#113e4c]' : 'bg-white border-gray-200'
                        }`}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium mb-1">Active From</label>
                    <input
                      type="time"
                      value={offPeakFrom}
                      onChange={(e) => setOffPeakFrom(e.target.value)}
                      className={input}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium mb-1">Auto-Pause At</label>
                    <input
                      type="time"
                      value={offPeakTo}
                      onChange={(e) => setOffPeakTo(e.target.value)}
                      className={input}
                    />
                  </div>
                </div>

                <Field label="Link to Daytime Offer (Optional)">
                  <select
                    value={linkedOfferOrEvent}
                    onChange={(e) => setLinkedOfferOrEvent(e.target.value)}
                    className={input}
                  >
                    <option>Weekday / Lunch Deal</option>
                    <option>Happy Hour Sunset Drinks (25% Off)</option>
                    <option>None (Standard Available Now Listing)</option>
                  </select>
                </Field>
              </div>
            )}

            {configuringAd.id === 'home_hero' && (
              <Field label="Link Hero Banner To (Optional)">
                <select
                  value={linkedOfferOrEvent}
                  onChange={(e) => setLinkedOfferOrEvent(e.target.value)}
                  className={input}
                >
                  <option>Happy Hour Sunset Drinks (25% Off)</option>
                  <option>Burger & Pizza 1+1 Free</option>
                  <option>New Year’s Eve Gala & Live Band (Tickets)</option>
                  <option>Venue Main Profile Page</option>
                </select>
              </Field>
            )}

            <div className="p-3 rounded-xl bg-gray-50 flex justify-between items-center text-xs">
              <span className="text-slate-600">Total Package Price:</span>
              <span className="text-base font-extrabold text-[#075c84]">
                {configuringAd.pricing[adDuration]} JOD
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfiguringAd(null)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold"
              >
                Cancel
              </button>
              <Btn type="submit">Activate Boost</Btn>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Add Official Campaign (Super Admin Only) */}
      {currentUserRole === 'super_admin' && showNewCampaignModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="fixed inset-0" onClick={() => setShowNewCampaignModal(false)} />
          <form
            onSubmit={handleAddOfficialCampaign}
            className="relative z-10 bg-white rounded-3xl max-w-md w-full p-6 space-y-3.5 shadow-2xl"
          >
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-bold text-lg text-[#113e4c]">Add Tawelti Campaign</h3>
              <button type="button" onClick={() => setShowNewCampaignModal(false)}>
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            <Field label="Campaign Title *">
              <input
                required
                value={newCampForm.title}
                onChange={(e) => setNewCampForm({ ...newCampForm, title: e.target.value })}
                className={input}
                placeholder="e.g. Ramadan Iftar Spotlight / Street Mupis"
              />
            </Field>

            <div className="grid grid-cols-2 gap-2">
              <Field label="Campaign Tag">
                <input
                  value={newCampForm.badge}
                  onChange={(e) => setNewCampForm({ ...newCampForm, badge: e.target.value })}
                  className={input}
                  placeholder="e.g. Digital · 14 Days"
                />
              </Field>
              <Field label="Participation Model">
                <input
                  value={newCampForm.participationType}
                  onChange={(e) =>
                    setNewCampForm({ ...newCampForm, participationType: e.target.value })
                  }
                  className={input}
                  placeholder="e.g. 150 JOD Fee or 20% Offer"
                />
              </Field>
            </div>

            <Field label="Venue Requirement">
              <input
                value={newCampForm.venueRequirement}
                onChange={(e) =>
                  setNewCampForm({ ...newCampForm, venueRequirement: e.target.value })
                }
                className={input}
                placeholder="Fee amount or offer commitment required..."
              />
            </Field>

            <Field label="Tawelti Deliverables">
              <input
                value={newCampForm.taweltiDeliverables}
                onChange={(e) =>
                  setNewCampForm({ ...newCampForm, taweltiDeliverables: e.target.value })
                }
                className={input}
                placeholder="Reels, YouTube ads, Mupis, Push notifications..."
              />
            </Field>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewCampaignModal(false)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold"
              >
                Cancel
              </button>
              <Btn type="submit">Publish Campaign</Btn>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}