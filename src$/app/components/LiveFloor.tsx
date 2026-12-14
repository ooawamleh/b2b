import React, { useState } from 'react';
import { useOutletContext } from 'react-router';
import {
  QrCode,
  PauseCircle,
  PlayCircle,
  Zap,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldAlert,
  Phone,
  Lock,
  Ban,
  Plus,
} from 'lucide-react';
import { BookingRecord } from '../../lib/types';
import { formatGuestPhonePrivacy } from '../../lib/phoneNationality';
import { evaluateCancellationEligibility } from '../../lib/financialEngine';

interface DashboardContext {
  isListingPaused: boolean;
  setIsListingPaused: (v: boolean) => void;
  pausedUntilText: string | null;
  setPausedUntilText: (v: string | null) => void;
}

const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: 'b1',
    bookingCode: 'TW-8492',
    guestUserId: 'u1',
    guestName: 'Lina Haddad',
    guestPhone: '+962 79 123 4567',
    zoneId: 'z1',
    zoneName: 'Terrace',
    bookingDate: new Date().toISOString().split('T')[0],
    bookingTime: '20:00',
    guestsCount: 4,
    specialRequest: 'Window table preferred',
    status: 'pending',
    visitCount: 5,
    isVip: true,
    isBlacklisted: false,
    hasPreorder: true,
    serveTiming: 'Upon arrival',
    preorderItems: [{ id: 'm1', name: 'Black Angus Ribeye', quantity: 2, unitPrice: 18 }],
    preorderGrossAmount: 36.0,
  },
  {
    id: 'b2',
    bookingCode: 'TW-9910',
    guestUserId: 'u2',
    guestName: 'Sara Nasser',
    guestPhone: '+962 77 222 9081',
    zoneId: 'z2',
    zoneName: 'View Zone',
    bookingDate: new Date().toISOString().split('T')[0],
    bookingTime: '21:30',
    guestsCount: 2,
    status: 'confirmed',
    visitCount: 1,
    isVip: false,
    isBlacklisted: false,
    hasPreorder: false,
    preorderItems: [],
    preorderGrossAmount: 0,
  },
];

export function LiveFloor() {
  const { isListingPaused, setIsListingPaused, setPausedUntilText } =
    useOutletContext<DashboardContext>();

  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [instantBooking, setInstantBooking] = useState(true);

  // نافذة السكانر (QR Check-in)
  const [showScannerModal, setShowScannerModal] = useState(false);
  const [qrInputCode, setQrInputCode] = useState('');

  // نافذة إيقاف الإعلان المؤقت (Pause Listing)
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [pauseDurationHours, setPauseDurationHours] = useState<number>(2);
  const [pauseReason, setPauseReason] = useState('');

  // نافذة طلب الإلغاء (Request Cancellation)
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState(
    'نعتذر، نظراً لظرف تشغيلي طارئ نرجو الموافقة على إلغاء الحجز.'
  );

  // تأكيد وصول الضيف (عبر مسح QR الضيف أو QR الطاولة)
  const handleCheckInByCode = (code: string) => {
    const clean = code.trim().toUpperCase();
    setBookings((prev) =>
      prev.map((b) =>
        b.bookingCode === clean || b.id === code
          ? {
              ...b,
              status: 'seated',
              checkedInAt: new Date().toISOString(),
              checkedInMethod: 'staff_scanner',
            }
          : b
      )
    );
    setQrInputCode('');
    setShowScannerModal(false);
  };

  // تفعيل إيقاف الإعلان المؤقت
  const handleConfirmPause = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pauseReason.trim()) return;
    const clampedHours = Math.min(Math.max(pauseDurationHours, 1), 24);
    const resumeDate = new Date(Date.now() + clampedHours * 3600 * 1000);
    setPausedUntilText(
      resumeDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    );
    setIsListingPaused(true);
    setShowPauseModal(false);
    setPauseReason('');
  };

  // حظر ضيف (Blacklist)
  const handleBlacklistGuest = (id: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, isBlacklisted: true, status: 'cancelled' } : b))
    );
  };

  return (
    <div className="space-y-6">
      {/* الشريط العلوي للعمليات السريعة */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-[20px] border border-[#E2E8DF]">
        <div>
          <h2 className="text-xl font-bold text-[#082F3D]">Live Floor Operations</h2>
          <p className="text-sm text-[#4A606A]">
            إدارة الوصول اللحظي، مسح تذاكر QR، والتحكم الفوري باستقبال الحجوزات
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* زر Scan Guest QR */}
          <button
            onClick={() => setShowScannerModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#075C84] text-white text-sm font-bold hover:opacity-95 transition"
          >
            <QrCode className="w-4 h-4 text-[#BDFF00]" />
            <span>Scan Guest QR</span>
          </button>

          {/* زر Pause / Resume Listing */}
          {isListingPaused ? (
            <button
              onClick={() => {
                setIsListingPaused(false);
                setPausedUntilText(null);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#DCFCE7] text-[#15803D] text-sm font-bold border border-[#15803D]/20"
            >
              <PlayCircle className="w-4 h-4" />
              <span>Resume Listing Now</span>
            </button>
          ) : (
            <button
              onClick={() => setShowPauseModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FEE2E2] text-[#B91C1C] text-sm font-bold hover:bg-[#FECACA] transition"
            >
              <PauseCircle className="w-4 h-4" />
              <span>Pause Listing</span>
            </button>
          )}
        </div>
      </div>

      {/* بطاقات التحكم الفوري والإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-[20px] border border-[#E2E8DF]">
          <span className="text-xs font-semibold text-[#4A606A]">حجوزات اليوم</span>
          <p className="text-2xl font-extrabold text-[#082F3D] mt-1">{bookings.length}</p>
        </div>
        <div className="bg-white p-4 rounded-[20px] border border-[#E2E8DF]">
          <span className="text-xs font-semibold text-[#4A606A]">طلبات مسبقة (Pre-orders)</span>
          <p className="text-2xl font-extrabold text-[#075C84] mt-1">
            {bookings.filter((b) => b.hasPreorder).length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-[20px] border border-[#E2E8DF]">
          <span className="text-xs font-semibold text-[#4A606A]">جالسون حالياً (Seated)</span>
          <p className="text-2xl font-extrabold text-[#15803D] mt-1">
            {bookings.filter((b) => b.status === 'seated').length}
          </p>
        </div>

        {/* مفتاح الحجز الفوري Instant Booking */}
        <div className="bg-white p-4 rounded-[20px] border border-[#E2E8DF] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#082F3D]">
              <Zap className="w-4 h-4 text-[#00AAFF]" />
              Instant Booking
            </span>
            <input
              type="checkbox"
              checked={instantBooking}
              onChange={(e) => setInstantBooking(e.target.checked)}
              className="w-4 h-4 accent-[#075C84] cursor-pointer"
            />
          </div>
          <p className="text-[11px] text-[#4A606A] mt-2 leading-snug">
            {instantBooking
              ? 'مفعّل: الإلغاء المباشر متاح قبل ساعتين فقط، وطلب الإلغاء حتى 30 دقيقة.'
              : 'مغلق: جميع الحجوزات تتطلب موافقة يدوية.'}
          </p>
        </div>
      </div>

      {/* قائمة الحجوزات الحية */}
      <div className="bg-white rounded-[20px] border border-[#E2E8DF] overflow-hidden">
        <div className="p-5 border-b border-[#E2E8DF] flex items-center justify-between">
          <h3 className="font-bold text-base text-[#082F3D]">Live Queue (Today)</h3>
          <span className="text-xs text-[#4A606A]">
            رقم هاتف الضيف يظهر تلقائياً عند مسح QR الوصول
          </span>
        </div>

        <div className="divide-y divide-[#E2E8DF]">
          {bookings.map((booking) => {
            const isCheckedIn = Boolean(booking.checkedInAt);
            const bookingISO = `${booking.bookingDate}T${booking.bookingTime}:00`;
            const cancelPolicy = evaluateCancellationEligibility(bookingISO);

            return (
              <div
                key={booking.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#F9FFF0]/60 transition"
              >
                {/* بيانات الضيف والحجز */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-base text-[#082F3D]">{booking.guestName}</span>
                    <span className="text-xs font-mono bg-[#F1F7EC] px-2 py-0.5 rounded-md text-[#075C84] font-bold">
                      {booking.bookingCode}
                    </span>
                    {booking.isVip && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#FEF3C7] text-[#B45309]">
                        VIP · {booking.visitCount} visits
                      </span>
                    )}
                    {booking.hasPreorder && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#BDFF00] text-[#082F3D]">
                        Pre-order ({booking.preorderGrossAmount.toFixed(2)} JOD)
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#4A606A]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {booking.bookingTime} · {booking.zoneName} ·{' '}
                      {booking.guestsCount} guests
                    </span>

                    {/* خصوصية رقم الهاتف */}
                    <span className="inline-flex items-center gap-1 font-medium">
                      {isCheckedIn ? (
                        <>
                          <Phone className="w-3.5 h-3.5 text-[#15803D]" />
                          <span className="text-[#082F3D] font-bold">{booking.guestPhone}</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5 text-[#7A8E96]" />
                          <span>{formatGuestPhonePrivacy(booking.guestPhone, false)}</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>

                {/* أزرار الإجراءات السريعة */}
                <div className="flex flex-wrap items-center gap-2">
                  {booking.status === 'pending' && (
                    <>
                      <button
                        onClick={() =>
                          setBookings((prev) =>
                            prev.map((b) => (b.id === booking.id ? { ...b, status: 'confirmed' } : b))
                          )
                        }
                        className="px-3.5 py-2 rounded-xl bg-[#BDFF00] text-[#082F3D] text-xs font-bold hover:bg-[#A8E600]"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() =>
                          setBookings((prev) =>
                            prev.map((b) => (b.id === booking.id ? { ...b, status: 'cancelled' } : b))
                          )
                        }
                        className="px-3.5 py-2 rounded-xl border border-[#E2E8DF] text-[#B91C1C] text-xs font-bold hover:bg-[#FEE2E2]"
                      >
                        Decline
                      </button>
                    </>
                  )}

                  {booking.status === 'confirmed' && (
                    <>
                      <button
                        onClick={() => handleCheckInByCode(booking.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:opacity-95"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Confirm Arrival (Check-in)</span>
                      </button>

                      {/* منطق الإلغاء المقيد بالوقت */}
                      {cancelPolicy.mode === 'direct_cancel' && (
                        <button
                          onClick={() =>
                            setBookings((prev) =>
                              prev.map((b) =>
                                b.id === booking.id ? { ...b, status: 'cancelled' } : b
                              )
                            )
                          }
                          className="px-3 py-2 rounded-xl border border-[#E2E8DF] text-xs font-semibold text-[#B91C1C]"
                        >
                          Cancel
                        </button>
                      )}

                      {cancelPolicy.mode === 'request_cancel' && (
                        <button
                          onClick={() => setCancelTargetId(booking.id)}
                          className="px-3 py-2 rounded-xl bg-[#FEF3C7] text-[#B45309] text-xs font-bold"
                        >
                          Request Cancellation
                        </button>
                      )}

                      {cancelPolicy.mode === 'locked' && (
                        <span
                          title={cancelPolicy.reason}
                          className="px-3 py-2 rounded-xl bg-[#F1F7EC] text-[#7A8E96] text-xs font-medium cursor-not-allowed"
                        >
                          Cancel Locked (&lt;30m)
                        </span>
                      )}
                    </>
                  )}

                  {booking.status === 'seated' && (
                    <span className="px-3 py-1.5 rounded-xl bg-[#DCFCE7] text-[#15803D] text-xs font-bold">
                      Seated & Checked-in
                    </span>
                  )}

                  {booking.status === 'cancellation_requested' && (
                    <span className="px-3 py-1.5 rounded-xl bg-[#FEF3C7] text-[#B45309] text-xs font-bold">
                      Awaiting Guest Approval
                    </span>
                  )}

                  {/* زر الحظر للنايتلايف والمطاعم */}
                  {!booking.isBlacklisted && (
                    <button
                      onClick={() => handleBlacklistGuest(booking.id)}
                      title="Blacklist / Block Guest"
                      className="p-2 rounded-xl border border-[#E2E8DF] text-[#7A8E96] hover:text-[#B91C1C] hover:bg-[#FEE2E2]"
                    >
                      <Ban className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal 1: مسح كود QR للضيف */}
      {showScannerModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[20px] max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-[#082F3D]">Scan Guest Booking / Ticket QR</h3>
              <button onClick={() => setShowScannerModal(false)}>
                <XCircle className="w-5 h-5 text-[#7A8E96]" />
              </button>
            </div>
            <p className="text-xs text-[#4A606A]">
              وجّه كاميرا التابلت نحو QR الضيف، أو أدخل رمز الحجز يدوياً لتأكيد الوصول وإظهار رقم الهاتف وتفعيل الخصم/التذكرة.
            </p>
            <input
              type="text"
              placeholder="مثال: TW-8492"
              value={qrInputCode}
              onChange={(e) => setQrInputCode(e.target.value)}
              className="w-full border border-[#E2E8DF] rounded-xl px-4 py-3 text-sm font-mono uppercase focus:outline-none focus:border-[#00AAFF]"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowScannerModal(false)}
                className="px-4 py-2 rounded-xl border border-[#E2E8DF] text-xs font-bold"
              >
                إلغاء
              </button>
              <button
                onClick={() => handleCheckInByCode(qrInputCode)}
                className="px-4 py-2 rounded-xl bg-[#BDFF00] text-[#082F3D] text-xs font-bold"
              >
                تأكيد الوصول الآن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: إيقاف الإعلان المؤقت (Pause Listing) */}
      {showPauseModal && (
        <form
          onSubmit={handleConfirmPause}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
        >
          <div className="bg-white rounded-[20px] max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#B91C1C]">
              <ShieldAlert className="w-5 h-5" />
              <h3 className="font-bold text-lg">Pause Listing Temporarily</h3>
            </div>
            <p className="text-xs text-[#4A606A]">
              سيظهر مطعمك للمستخدمين كـ "مكتمل حالياً" مع تفعيل قائمة الانتظار (Waitlist)، وسيُعاد فتحه تلقائياً بعد انتهاء المدة (بحد أقصى 24 ساعة).
            </p>

            <div>
              <label className="block text-xs font-bold mb-1.5">مدة الإيقاف (ساعات)</label>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 24].map((h) => (
                  <button
                    type="button"
                    key={h}
                    onClick={() => setPauseDurationHours(h)}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      pauseDurationHours === h
                        ? 'bg-[#082F3D] text-white border-[#082F3D]'
                        : 'border-[#E2E8DF] text-[#4A606A]'
                    }`}
                  >
                    {h === 24 ? 'يوم كامل (24h)' : `${h} ساعة`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5">
                التبرير (إجباري — يصل لإدارة طاولتي فقط) *
              </label>
              <textarea
                required
                rows={3}
                placeholder="مثال: ضغط زبائن Walk-in مفاجئ في الصالة..."
                value={pauseReason}
                onChange={(e) => setPauseReason(e.target.value)}
                className="w-full border border-[#E2E8DF] rounded-xl p-3 text-xs focus:outline-none focus:border-[#00AAFF]"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPauseModal(false)}
                className="px-4 py-2 rounded-xl border border-[#E2E8DF] text-xs font-bold"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#B91C1C] text-white text-xs font-bold"
              >
                تأكيد الإيقاف المؤقت
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Modal 3: طلب إلغاء حجز من الضيف (Request Cancellation) */}
      {cancelTargetId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[20px] max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-lg text-[#082F3D]">Send Cancellation Request</h3>
            <p className="text-xs text-[#4A606A]">
              بما أن الموعد بعد أقل من ساعتين، سيتم إرسال طلب للضيف للموافقة على الإلغاء:
            </p>
            <textarea
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full border border-[#E2E8DF] rounded-xl p-3 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setCancelTargetId(null)}
                className="px-4 py-2 rounded-xl border border-[#E2E8DF] text-xs font-bold"
              >
                تراجع
              </button>
              <button
                onClick={() => {
                  setBookings((prev) =>
                    prev.map((b) =>
                      b.id === cancelTargetId ? { ...b, status: 'cancellation_requested' } : b
                    )
                  );
                  setCancelTargetId(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#B45309] text-white text-xs font-bold"
              >
                إرسال الطلب للضيف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}