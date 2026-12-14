import React, { useState } from 'react';
import { Tag, Ticket, Music, Plus, Trash2, Clock, Repeat } from 'lucide-react';

interface OfferItem {
  id: string;
  title: string;
  category: string;
  discountLabel: string;
  timeWindow: string;
  targetMenuItem?: string;
}

interface TicketTier {
  id: string;
  name: string;
  includes: string;
  price: number;
  capacity: number;
}

interface EventItem {
  id: string;
  title: string;
  posterUrl: string;
  scheduleLabel: string;
  tiers: TicketTier[];
}

interface HappeningItem {
  id: string;
  title: string;
  schedule: string;
}

export function OffersAndEvents() {
  const [subTab, setSubTab] = useState<'offers' | 'events' | 'happenings'>('offers');

  // 1. العروض
  const [offers, setOffers] = useState<OfferItem[]>([
    {
      id: 'o1',
      title: 'Sunset Terrace Happy Hour',
      category: 'Happy Hour',
      discountLabel: '20% Off Selected Drinks',
      timeWindow: '16:00 – 19:00',
      targetMenuItem: 'Tawelti Signature Mocktail',
    },
  ]);
  const [offerTitle, setOfferTitle] = useState('');
  const [offerCategory, setOfferCategory] = useState('Bill Discount');
  const [offerDiscount, setOfferDiscount] = useState('');
  const [offerTimeWindow, setOfferTimeWindow] = useState('All Day');
  const [offerMenuItem, setOfferMenuItem] = useState('');

  // 2. الفعاليات والتذاكر متعددة الفئات
  const [events, setEvents] = useState<EventItem[]>([
    {
      id: 'e1',
      title: 'New Year’s Eve Gala & Live Band',
      posterUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&q=80',
      scheduleLabel: 'Thu, 31 Dec · 21:00 – 02:00',
      tiers: [
        { id: 't1', name: 'Tier 1: Entry + 1 Drink', includes: 'Standing/Bar access + 1 drink', price: 20, capacity: 40 },
        { id: 't2', name: 'Tier 2: Dinner + Soft Drinks', includes: '3-course set menu + soft drinks', price: 40, capacity: 50 },
        { id: 't3', name: 'Tier 3: VIP Open Buffet', includes: 'Front stage table + open buffet', price: 50, capacity: 30 },
      ],
    },
  ]);

  // إضافة فعالية جديدة مع باقات متعددة
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventPoster, setNewEventPoster] = useState('');
  const [isWeeklyRecurring, setIsWeeklyRecurring] = useState(false);
  const [recurringDay, setRecurringDay] = useState('Every Thursday');
  const [specificDate, setSpecificDate] = useState('2026-12-15');
  const [draftTiers, setDraftTiers] = useState<TicketTier[]>([
    { id: 'dt1', name: 'Standard Ticket', includes: 'Entry + Soft Drink', price: 15, capacity: 50 },
  ]);
  const [tierName, setTierName] = useState('');
  const [tierIncludes, setTierIncludes] = useState('');
  const [tierPrice, setTierPrice] = useState('');

  // 3. الأنشطة الدورية (Venue Happenings)
  const [happenings, setHappenings] = useState<HappeningItem[]>([
    { id: 'h1', title: 'Live Oud Night', schedule: 'Recurring · Every Tuesday at 20:30' },
    { id: 'h2', title: 'Champions League Screening', schedule: 'Recurring · Tue & Wed at 22:00' },
  ]);
  const [hapTitle, setHapTitle] = useState('');
  const [hapSchedule, setHapSchedule] = useState('Every Thursday at 21:00');

  const handleAddOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTitle.trim()) return;
    setOffers((prev) => [
      ...prev,
      {
        id: `o-${Date.now()}`,
        title: offerTitle,
        category: offerCategory,
        discountLabel: offerDiscount || '15% Off',
        timeWindow: offerTimeWindow,
        targetMenuItem: offerMenuItem || undefined,
      },
    ]);
    setOfferTitle('');
    setOfferDiscount('');
    setOfferMenuItem('');
  };

  const handleAddDraftTier = () => {
    if (!tierName.trim() || !tierPrice) return;
    setDraftTiers((prev) => [
      ...prev,
      {
        id: `dt-${Date.now()}`,
        name: tierName,
        includes: tierIncludes || 'Standard package',
        price: parseFloat(tierPrice),
        capacity: 40,
      },
    ]);
    setTierName('');
    setTierIncludes('');
    setTierPrice('');
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim() || draftTiers.length === 0) return;
    setEvents((prev) => [
      ...prev,
      {
        id: `e-${Date.now()}`,
        title: newEventTitle,
        posterUrl:
          newEventPoster ||
          'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&q=80',
        scheduleLabel: isWeeklyRecurring ? `Recurring · ${recurringDay}` : `Date: ${specificDate}`,
        tiers: draftTiers,
      },
    ]);
    setNewEventTitle('');
    setNewEventPoster('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-[20px] border border-[#E2E8DF]">
        <div>
          <h2 className="text-xl font-bold text-[#082F3D]">Offers, Ticketed Events & Happenings</h2>
          <p className="text-sm text-[#4A606A]">
            إدارة العروض المخصصة بالوقت والأصناف، باقات تذاكر الفعاليات، والأنشطة الأسبوعية
          </p>
        </div>

        <div className="inline-flex bg-[#F1F7EC] p-1.5 rounded-2xl gap-1">
          <button
            onClick={() => setSubTab('offers')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold ${
              subTab === 'offers' ? 'bg-[#BDFF00] text-[#082F3D]' : 'text-[#4A606A]'
            }`}
          >
            <Tag className="w-3.5 h-3.5" /> Offers
          </button>
          <button
            onClick={() => setSubTab('events')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold ${
              subTab === 'events' ? 'bg-[#075C84] text-white' : 'text-[#4A606A]'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" /> Ticketed Events
          </button>
          <button
            onClick={() => setSubTab('happenings')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold ${
              subTab === 'happenings' ? 'bg-[#082F3D] text-white' : 'text-[#4A606A]'
            }`}
          >
            <Music className="w-3.5 h-3.5" /> Venue Happenings
          </button>
        </div>
      </div>

      {/* 1. العروض المخصصة */}
      {subTab === 'offers' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddOffer}
            className="bg-white p-5 rounded-[20px] border border-[#E2E8DF] grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-bold mb-1">Offer Category</label>
              <select
                value={offerCategory}
                onChange={(e) => setOfferCategory(e.target.value)}
                className="w-full border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs font-semibold"
              >
                <option>Bill Discount</option>
                <option>Item-Specific Offer</option>
                <option>Happy Hour</option>
                <option>Lunch / Weekday Deal</option>
                <option>Others</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Offer Title *</label>
              <input
                type="text"
                required
                placeholder="مثال: خصم الغداء 20%"
                value={offerTitle}
                onChange={(e) => setOfferTitle(e.target.value)}
                className="w-full border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Active Hours (Time Window)</label>
              <input
                type="text"
                placeholder="مثال: 13:00 – 17:00"
                value={offerTimeWindow}
                onChange={(e) => setOfferTimeWindow(e.target.value)}
                className="w-full border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Specific Menu Item (Optional)</label>
              <input
                type="text"
                placeholder="اسم الصنف المشمول"
                value={offerMenuItem}
                onChange={(e) => setOfferMenuItem(e.target.value)}
                className="w-full border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="py-2.5 px-4 rounded-xl bg-[#BDFF00] text-[#082F3D] text-xs font-bold"
            >
              + Publish Offer
            </button>
          </form>

          <div className="bg-white rounded-[20px] border border-[#E2E8DF] divide-y divide-[#E2E8DF]">
            {offers.map((o) => (
              <div key={o.id} className="p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#E0F2FE] text-[#075C84] text-[11px] font-bold">
                      {o.category}
                    </span>
                    <h4 className="font-bold text-sm text-[#082F3D]">{o.title}</h4>
                  </div>
                  <p className="text-xs text-[#4A606A] mt-1">
                    <Clock className="w-3.5 h-3.5 inline mr-1" />
                    {o.timeWindow}
                    {o.targetMenuItem ? ` · Dish: ${o.targetMenuItem}` : ''}
                  </p>
                </div>
                <button
                  onClick={() => setOffers((prev) => prev.filter((item) => item.id !== o.id))}
                  className="text-[#B91C1C]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. الفعاليات ببوستر وباقات تذاكر متعددة وتكرار أسبوعي */}
      {subTab === 'events' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateEvent}
            className="bg-white p-6 rounded-[20px] border border-[#E2E8DF] space-y-4"
          >
            <h3 className="font-bold text-base text-[#082F3D]">
              Create Ticketed Event (With Poster & Multi-Tier Packages)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: Champions League Final / NYE Party"
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  className="w-full border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Event Poster URL</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={newEventPoster}
                  onChange={(e) => setNewEventPoster(e.target.value)}
                  className="w-full border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Schedule / Automation</label>
                <div className="flex items-center gap-2">
                  <select
                    value={isWeeklyRecurring ? 'weekly' : 'once'}
                    onChange={(e) => setIsWeeklyRecurring(e.target.value === 'weekly')}
                    className="border border-[#E2E8DF] rounded-xl px-2.5 py-2 text-xs font-semibold"
                  >
                    <option value="once">Specific Date</option>
                    <option value="weekly">Weekly Recurring</option>
                  </select>

                  {isWeeklyRecurring ? (
                    <input
                      type="text"
                      value={recurringDay}
                      onChange={(e) => setRecurringDay(e.target.value)}
                      placeholder="Every Thu & Fri"
                      className="flex-1 border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
                    />
                  ) : (
                    <input
                      type="date"
                      value={specificDate}
                      onChange={(e) => setSpecificDate(e.target.value)}
                      className="flex-1 border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* بناء باقات التذاكر المتعددة */}
            <div className="p-4 rounded-2xl bg-[#F9FFF0] border border-[#E2E8DF] space-y-3">
              <p className="text-xs font-bold text-[#075C84]">
                Ticket Tiers / Packages (باقات التذاكر — تظهر للمستخدم كمنيو تذاكر منفصل):
              </p>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                <input
                  type="text"
                  placeholder="اسم الباقة (مثلاً: دخول + عشاء)"
                  value={tierName}
                  onChange={(e) => setTierName(e.target.value)}
                  className="bg-white border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="ماذا تشمل؟ (مشروب + سناك...)"
                  value={tierIncludes}
                  onChange={(e) => setTierIncludes(e.target.value)}
                  className="bg-white border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="السعر (JOD)"
                  value={tierPrice}
                  onChange={(e) => setTierPrice(e.target.value)}
                  className="bg-white border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={handleAddDraftTier}
                  className="py-2 px-3 rounded-xl bg-[#082F3D] text-white text-xs font-bold"
                >
                  + Add Ticket Tier
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {draftTiers.map((dt) => (
                  <span
                    key={dt.id}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-[#E2E8DF] text-xs"
                  >
                    <strong>{dt.name}</strong> ({dt.price} JOD) — {dt.includes}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#BDFF00] text-[#082F3D] text-xs font-bold"
            >
              Publish Event & Tickets
            </button>
          </form>

          {/* الفعاليات المنشورة */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="bg-white rounded-[20px] border border-[#E2E8DF] overflow-hidden"
              >
                <img src={ev.posterUrl} alt={ev.title} className="w-full h-44 object-cover" />
                <div className="p-4 space-y-2">
                  <h4 className="font-bold text-base text-[#082F3D]">{ev.title}</h4>
                  <p className="text-xs text-[#075C84] font-semibold">{ev.scheduleLabel}</p>
                  <div className="space-y-1 pt-2 border-t border-[#E2E8DF]">
                    {ev.tiers.map((t) => (
                      <div key={t.id} className="flex justify-between text-xs">
                        <span>
                          <strong>{t.name}</strong> ({t.includes})
                        </span>
                        <span className="font-extrabold text-[#15803D]">{t.price} JOD</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. الأنشطة الدورية (Venue Happenings) */}
      {subTab === 'happenings' && (
        <div className="bg-white p-6 rounded-[20px] border border-[#E2E8DF] space-y-4">
          <h3 className="font-bold text-base text-[#082F3D]">
            Venue Happenings & Weekly Vibes (الأجواء والأنشطة الدورية)
          </h3>

          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="مثال: Live Acoustic Band"
              value={hapTitle}
              onChange={(e) => setHapTitle(e.target.value)}
              className="flex-1 border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="التكرار: Every Thursday at 21:00"
              value={hapSchedule}
              onChange={(e) => setHapSchedule(e.target.value)}
              className="flex-1 border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
            />
            <button
              onClick={() => {
                if (!hapTitle.trim()) return;
                setHappenings((prev) => [
                  ...prev,
                  { id: `h-${Date.now()}`, title: hapTitle, schedule: `Recurring · ${hapSchedule}` },
                ]);
                setHapTitle('');
              }}
              className="px-4 py-2 rounded-xl bg-[#BDFF00] text-[#082F3D] text-xs font-bold"
            >
              + Add Activity
            </button>
          </div>

          <div className="divide-y divide-[#E2E8DF]">
            {happenings.map((h) => (
              <div key={h.id} className="py-3 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-[#082F3D]">{h.title}</h4>
                  <p className="text-xs text-[#4A606A]">
                    <Repeat className="w-3 h-3 inline mr-1 text-[#00AAFF]" />
                    {h.schedule}
                  </p>
                </div>
                <button
                  onClick={() => setHappenings((prev) => prev.filter((i) => i.id !== h.id))}
                  className="text-[#B91C1C]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}