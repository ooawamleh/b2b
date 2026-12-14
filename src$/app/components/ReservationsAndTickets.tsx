import React, { useState } from 'react';
import {
  Calendar,
  Search,
  Ticket,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Star,
  Ban,
  Receipt,
  Hourglass,
  BellRing,
} from 'lucide-react';
import { BookingRecord } from '../../lib/types';
import { formatGuestPhonePrivacy } from '../../lib/phoneNationality';

interface TicketPurchaseRecord {
  id: string;
  ticketCode: string;
  eventTitle: string;
  tierName: string;
  guestName: string;
  quantity: number;
  totalPaid: number;
  eventDate: string;
  status: 'valid' | 'checked_in' | 'cancelled';
}

interface WaitlistRecord {
  id: string;
  guestName: string;
  zoneName: string;
  desiredDate: string;
  desiredTime: string;
  guestsCount: number;
  status: 'waiting' | 'notified';
}

const SAMPLE_RESERVATIONS: BookingRecord[] = [
  {
    id: 'r1',
    bookingCode: 'TW-7102',
    guestUserId: 'u10',
    guestName: 'Ahmad Al-Rashid',
    guestPhone: '+962 77 123 4567',
    zoneId: 'z1',
    zoneName: 'Terrace',
    bookingDate: '2026-12-03',
    bookingTime: '19:00',
    guestsCount: 4,
    specialRequest: 'Window seat preferred',
    status: 'seated',
    visitCount: 7,
    isVip: true,
    isBlacklisted: false,
    checkedInAt: '2026-12-03T19:02:00Z',
    checkedInMethod: 'guest_table_qr',
    hasPreorder: true,
    preorderItems: [{ id: 'p1', name: 'Grilled Salmon', quantity: 2, unitPrice: 15 }],
    preorderGrossAmount: 30.0,
  },
  {
    id: 'r2',
    bookingCode: 'TW-7105',
    guestUserId: 'u11',
    guestName: 'Rami Nasser',
    guestPhone: '+962 79 888 1122',
    zoneId: 'z2',
    zoneName: 'Quiet Zone',
    bookingDate: '2026-12-03',
    bookingTime: '20:30',
    guestsCount: 2,
    status: 'completed',
    visitCount: 2,
    isVip: false,
    isBlacklisted: false,
    checkedInAt: '2026-12-03T20:28:00Z',
    checkedOutAt: '2026-12-03T22:10:00Z',
    finalBillEnteredByVenue: 48.5,
    checkoutStaffNote: 'Paid via Apple Pay, loved the dessert',
    hasPreorder: false,
    preorderItems: [],
    preorderGrossAmount: 0,
  },
];

const SAMPLE_TICKETS: TicketPurchaseRecord[] = [
  {
    id: 't1',
    ticketCode: 'TK-4401',
    eventTitle: 'Live Jazz Night',
    tierName: 'VIP Dinner + Welcome Drink',
    guestName: 'Maya Khoury',
    quantity: 2,
    totalPaid: 80.0,
    eventDate: '2026-12-04',
    status: 'valid',
  },
  {
    id: 't2',
    ticketCode: 'TK-4402',
    eventTitle: 'Live Jazz Night',
    tierName: 'Standard Entry + Drink',
    guestName: 'Zaid Awamleh',
    quantity: 3,
    totalPaid: 60.0,
    eventDate: '2026-12-04',
    status: 'checked_in',
  },
];

const SAMPLE_WAITLIST: WaitlistRecord[] = [
  {
    id: 'w1',
    guestName: 'Nour Al-Khatib',
    zoneName: 'Terrace',
    desiredDate: '2026-12-03',
    desiredTime: '21:00',
    guestsCount: 3,
    status: 'waiting',
  },
];

export function ReservationsAndTickets() {
  const [activeTab, setActiveTab] = useState<'reservations' | 'tickets' | 'waitlist'>('reservations');
  const [selectedDate, setSelectedDate] = useState<string>('2026-12-03');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [reservations, setReservations] = useState<BookingRecord[]>(SAMPLE_RESERVATIONS);
  const [tickets, setTickets] = useState<TicketPurchaseRecord[]>(SAMPLE_TICKETS);
  const [waitlist, setWaitlist] = useState<WaitlistRecord[]>(SAMPLE_WAITLIST);

  // نافذة الـ Checkout لإدخال الفاتورة وتعيين VIP / Blacklist
  const [checkoutTarget, setCheckoutTarget] = useState<BookingRecord | null>(null);
  const [billAmount, setBillAmount] = useState<string>('');
  const [staffNote, setStaffNote] = useState<string>('');
  const [markVip, setMarkVip] = useState<boolean>(false);
  const [markBlacklist, setMarkBlacklist] = useState<boolean>(false);

  const filteredReservations = reservations.filter((r) => {
    const matchesDate = !selectedDate || r.bookingDate === selectedDate;
    const matchesSearch =
      r.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.bookingCode.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDate && matchesSearch;
  });

  const servedCount = reservations.filter((r) => r.status === 'completed').length;
  const cancelledCount = reservations.filter(
    (r) => r.status === 'cancelled' || r.status === 'no_show'
  ).length;

  const openCheckoutModal = (booking: BookingRecord) => {
    setCheckoutTarget(booking);
    setBillAmount(booking.preorderGrossAmount > 0 ? booking.preorderGrossAmount.toString() : '');
    setStaffNote('');
    setMarkVip(booking.isVip);
    setMarkBlacklist(booking.isBlacklisted);
  };

  const handleConfirmCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutTarget) return;
    const parsedBill = parseFloat(billAmount) || 0;

    setReservations((prev) =>
      prev.map((r) =>
        r.id === checkoutTarget.id
          ? {
              ...r,
              status: 'completed',
              checkedOutAt: new Date().toISOString(),
              finalBillEnteredByVenue: parsedBill,
              checkoutStaffNote: staffNote,
              isVip: markVip,
              isBlacklisted: markBlacklist,
              visitCount: r.visitCount + 1,
            }
          : r
      )
    );
    setCheckoutTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* العنوان والإحصائيات السريعة (بما فيها Served & Cancelled) */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-[20px] border border-[#E2E8DF]">
        <div>
          <h2 className="text-xl font-bold text-[#082F3D]">Reservations, Tickets & Waitlist</h2>
          <p className="text-sm text-[#4A606A]">
            إدارة الحجوزات اليومية والسابقة، تذاكر الفعاليات، وقائمة الانتظار
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-[#DCFCE7] text-[#15803D] text-xs font-bold">
            Served (Checked Out): {servedCount}
          </div>
          <div className="px-4 py-2 rounded-xl bg-[#FEE2E2] text-[#B91C1C] text-xs font-bold">
            Cancelled / No-Show: {cancelledCount}
          </div>
          <div className="px-4 py-2 rounded-xl bg-[#FEF3C7] text-[#B45309] text-xs font-bold">
            Waitlist: {waitlist.length}
          </div>
        </div>
      </div>

      {/* التبويبات الرئيسية الثلاثة */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex bg-white p-1.5 rounded-2xl border border-[#E2E8DF] gap-1">
          <button
            onClick={() => setActiveTab('reservations')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'reservations'
                ? 'bg-[#BDFF00] text-[#082F3D]'
                : 'text-[#4A606A] hover:text-[#082F3D]'
            }`}
          >
            Table Reservations
          </button>
          <button
            onClick={() => setActiveTab('tickets')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'tickets'
                ? 'bg-[#075C84] text-white'
                : 'text-[#4A606A] hover:text-[#082F3D]'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>Event Tickets ({tickets.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('waitlist')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'waitlist'
                ? 'bg-[#082F3D] text-white'
                : 'text-[#4A606A] hover:text-[#082F3D]'
            }`}
          >
            <Hourglass className="w-3.5 h-3.5" />
            <span>Waitlist ({waitlist.length})</span>
          </button>
        </div>

        {/* شريط البحث والتقويم (Calendar & Search) */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#7A8E96] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="بحث بالاسم أو رقم الحجز..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 bg-white border border-[#E2E8DF] rounded-xl text-xs focus:outline-none focus:border-[#00AAFF]"
            />
          </div>
          <div className="relative flex items-center bg-white border border-[#E2E8DF] rounded-xl px-3 py-1.5">
            <Calendar className="w-4 h-4 text-[#075C84] mr-2" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="text-xs font-semibold text-[#082F3D] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* محتوى التبويب 1: الحجوزات العادية */}
      {activeTab === 'reservations' && (
        <div className="bg-white rounded-[20px] border border-[#E2E8DF] divide-y divide-[#E2E8DF]">
          {filteredReservations.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#4A606A]">
              لا توجد حجوزات مطابقة للتاريخ أو البحث المحدد.
            </div>
          ) : (
            filteredReservations.map((booking) => {
              const isCheckedIn = Boolean(booking.checkedInAt);
              return (
                <div
                  key={booking.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-base text-[#082F3D]">{booking.guestName}</span>
                      <span className="text-xs font-mono bg-[#F1F7EC] px-2 py-0.5 rounded-md text-[#075C84] font-bold">
                        {booking.bookingCode}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#E0F2FE] text-[#075C84]">
                        {booking.visitCount} {booking.visitCount === 1 ? 'Visit' : 'Visits'}
                      </span>
                      {booking.isVip && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#FEF3C7] text-[#B45309]">
                          <Star className="w-3 h-3 fill-current" /> VIP
                        </span>
                      )}
                      {booking.isBlacklisted && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#FEE2E2] text-[#B91C1C]">
                          <Ban className="w-3 h-3" /> Blacklisted
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#4A606A]">
                      <span>
                        <Clock className="w-3.5 h-3.5 inline mr-1" />
                        {booking.bookingDate} · {booking.bookingTime}
                      </span>
                      <span>
                        <Users className="w-3.5 h-3.5 inline mr-1" />
                        {booking.zoneName} ({booking.guestsCount} guests)
                      </span>
                      <span>{formatGuestPhonePrivacy(booking.guestPhone, isCheckedIn)}</span>
                    </div>

                    {booking.finalBillEnteredByVenue !== undefined && (
                      <p className="text-xs text-[#15803D] font-semibold">
                        Checkout Bill: {booking.finalBillEnteredByVenue.toFixed(3)} JOD
                        {booking.checkoutStaffNote ? ` — "${booking.checkoutStaffNote}"` : ''}
                      </p>
                    )}
                  </div>

                  {/* إجراءات الحالة */}
                  <div className="flex items-center gap-2">
                    {booking.status === 'seated' && (
                      <button
                        onClick={() => openCheckoutModal(booking)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#082F3D] text-white text-xs font-bold hover:opacity-95"
                      >
                        <Receipt className="w-3.5 h-3.5 text-[#BDFF00]" />
                        <span>Checkout & Log Bill</span>
                      </button>
                    )}

                    {booking.status === 'completed' && (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#DCFCE7] text-[#15803D] text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Served
                      </span>
                    )}

                    {(booking.status === 'cancelled' || booking.status === 'no_show') && (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FEE2E2] text-[#B91C1C] text-xs font-bold">
                        <XCircle className="w-3.5 h-3.5" /> {booking.status.toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* محتوى التبويب 2: تذاكر الفعاليات */}
      {activeTab === 'tickets' && (
        <div className="bg-white rounded-[20px] border border-[#E2E8DF] divide-y divide-[#E2E8DF]">
          {tickets.map((t) => (
            <div key={t.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base text-[#082F3D]">{t.guestName}</span>
                  <span className="text-xs font-mono bg-[#E0F2FE] text-[#075C84] px-2 py-0.5 rounded-md font-bold">
                    {t.ticketCode}
                  </span>
                </div>
                <p className="text-xs text-[#4A606A]">
                  Event: <strong>{t.eventTitle}</strong> · Package: <strong>{t.tierName}</strong> ·{' '}
                  {t.quantity} Tickets ({t.totalPaid.toFixed(2)} JOD)
                </p>
              </div>
              <div>
                {t.status === 'valid' ? (
                  <button
                    onClick={() =>
                      setTickets((prev) =>
                        prev.map((item) =>
                          item.id === t.id ? { ...item, status: 'checked_in' } : item
                        )
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-[#BDFF00] text-[#082F3D] text-xs font-bold"
                  >
                    Validate & Check-in Ticket
                  </button>
                ) : (
                  <span className="px-3 py-1.5 rounded-xl bg-[#DCFCE7] text-[#15803D] text-xs font-bold">
                    Ticket Redeemed
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* محتوى التبويب 3: قائمة الانتظار (Waitlist) */}
      {activeTab === 'waitlist' && (
        <div className="bg-white rounded-[20px] border border-[#E2E8DF] divide-y divide-[#E2E8DF]">
          {waitlist.map((w) => (
            <div key={w.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h4 className="font-bold text-base text-[#082F3D]">{w.guestName}</h4>
                <p className="text-xs text-[#4A606A]">
                  Zone: {w.zoneName} · {w.desiredDate} at {w.desiredTime} · {w.guestsCount} guests
                </p>
              </div>
              <button
                onClick={() =>
                  setWaitlist((prev) =>
                    prev.map((item) => (item.id === w.id ? { ...item, status: 'notified' } : item))
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#075C84] text-white text-xs font-bold"
              >
                <BellRing className="w-3.5 h-3.5 text-[#BDFF00]" />
                <span>
                  {w.status === 'notified' ? 'Table Offer Sent!' : 'Notify Table Available'}
                </span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Checkout + إدخال الفاتورة + VIP / Blacklist */}
      {checkoutTarget && (
        <form
          onSubmit={handleConfirmCheckout}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
        >
          <div className="bg-white rounded-[20px] max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-lg text-[#082F3D]">
              Checkout — {checkoutTarget.guestName}
            </h3>
            <p className="text-xs text-[#4A606A]">
              أدخل إجمالي الفاتورة لتحليل إنفاق الضيف، وحرّر سعة الطاولة في منطقة{' '}
              <strong>{checkoutTarget.zoneName}</strong>.
            </p>

            <div>
              <label className="block text-xs font-bold mb-1">إجمالي الفاتورة النهائية (JOD) *</label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={billAmount}
                onChange={(e) => setBillAmount(e.target.value)}
                className="w-full border border-[#E2E8DF] rounded-xl px-3.5 py-2.5 text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">ملاحظة داخلية عن الضيف (اختياري)</label>
              <input
                type="text"
                placeholder="مثال: يفضل الطاولة المطلة، أو طلب خاص..."
                value={staffNote}
                onChange={(e) => setStaffNote(e.target.value)}
                className="w-full border border-[#E2E8DF] rounded-xl px-3.5 py-2 text-xs"
              />
            </div>

            <div className="flex items-center gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#B45309] cursor-pointer">
                <input
                  type="checkbox"
                  checked={markVip}
                  onChange={(e) => setMarkVip(e.target.checked)}
                  className="accent-[#B45309]"
                />
                <span>Assign as VIP</span>
              </label>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#B91C1C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={markBlacklist}
                  onChange={(e) => setMarkBlacklist(e.target.checked)}
                  className="accent-[#B91C1C]"
                />
                <span>Add to Blacklist</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCheckoutTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E2E8DF] text-xs font-bold"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#BDFF00] text-[#082F3D] text-xs font-bold"
              >
                إتمام الـ Checkout وتحرير الطاولة
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}