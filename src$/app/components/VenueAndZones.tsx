import React, { useState } from 'react';
import {
  Eye,
  Plus,
  Trash2,
  Check,
  Smartphone,
  X,
  AlertTriangle,
  Sparkles,
  MapPin,
} from 'lucide-react';

const VENUE_CATEGORIES = [
  { id: 'luxury_dining', label: 'Luxury Dining' },
  { id: 'fast_casual', label: 'Fast & Casual' },
  { id: 'tourism_restaurant', label: 'Tourism Restaurant' },
  { id: 'cafe', label: 'Café' },
  { id: 'coffee_house', label: 'Coffee House' },
  { id: 'dessert_shop', label: 'Dessert Shop' },
  { id: 'lounges_bars', label: 'Lounges & Bars' },
  { id: 'nightclubs', label: 'Nightclubs' },
  { id: 'malls_villages', label: 'Malls & Villages' },
];

const SUB_CATEGORIES_FOR_MALLS = VENUE_CATEGORIES.filter((c) => c.id !== 'malls_villages');

const DEFAULT_VIBES = ['Elegant', 'Sunset', 'Social', 'Warm', 'Romantic', 'Energetic', 'Cozy'];

const HIGHLIGHT_OPTIONS = [
  'Valet Parking',
  'Live Music / DJ',
  'Private Dining Room',
  'Shisha Available',
  'Wheelchair Accessible',
  'Kids Friendly Area',
  'Fast Wi-Fi & Work Friendly',
  'Specialty Coffee Bar',
];

interface ZoneItem {
  id: string;
  name: string;
  description: string;
  totalTables: number;
  totalSeats: number;
  imageUrl: string;
}

export function VenueAndZones() {
  const [venueName, setVenueName] = useState('Luna Terrace');
  const [neighborhood, setNeighborhood] = useState('Abdali Boulevard');
  const [cuisine, setCuisine] = useState('Mediterranean');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['luxury_dining']);
  const [selectedSubCategories, setSelectedSubCategories] = useState<string[]>([]);
  const [venueTheme, setVenueTheme] = useState('Modern Botanical & Open-Fire');
  const [availableVibes, setAvailableVibes] = useState<string[]>(DEFAULT_VIBES);
  const [selectedVibes, setSelectedVibes] = useState<string[]>(['Elegant', 'Sunset']);
  const [customVibeInput, setCustomVibeInput] = useState('');
  const [priceRange, setPriceRange] = useState<1 | 2 | 3>(3);

  // أسئلة Yes / No
  const [hasView, setHasView] = useState(true);
  const [hasOutdoor, setHasOutdoor] = useState(true);
  const [hasRooftop, setHasRooftop] = useState(true);
  const [couplesMixedOnly, setCouplesMixedOnly] = useState(true);

  // القيود التي تنعكس تلقائياً كشارات تحذيرية تحت بطاقة المطعم في تطبيق المستخدم
  const [instantBookingEnabled, setInstantBookingEnabled] = useState(false);
  const [preorderEnabled, setPreorderEnabled] = useState(true);
  const [minOrderPerGuest, setMinOrderPerGuest] = useState<number>(15);
  const [blockedTimeWindow, setBlockedTimeWindow] = useState('No bookings 16:00–18:00');

  // أهم 3 ميزات
  const [topThreeHighlights, setTopThreeHighlights] = useState<string[]>([
    'Valet Parking',
    'Live Music / DJ',
    'Private Dining Room',
  ]);

  // المناطق (Zones) شاملة السعة الكلية من الطاولات والأشخاص
  const [zones, setZones] = useState<ZoneItem[]>([
    {
      id: 'z1',
      name: 'Terrace',
      description: 'Open air seating with sunset skyline view',
      totalTables: 12,
      totalSeats: 40,
      imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80',
    },
    {
      id: 'z2',
      name: 'Quiet Zone',
      description: 'Indoor low-noise tables for business & couples',
      totalTables: 8,
      totalSeats: 30,
      imageUrl: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600&q=80',
    },
  ]);

  const [newZoneName, setNewZoneName] = useState('');
  const [newZoneDesc, setNewZoneDesc] = useState('');
  const [newZoneTables, setNewZoneTables] = useState(6);
  const [newZoneSeats, setNewZoneSeats] = useState(24);
  const [newZoneImage, setNewZoneImage] = useState('');

  // نافذة المعاينة الحية كما يراها المستخدم
  const [showUserPreview, setShowUserPreview] = useState(false);

  const toggleCategory = (id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleHighlight = (item: string) => {
    setTopThreeHighlights((prev) => {
      if (prev.includes(item)) return prev.filter((i) => i !== item);
      if (prev.length >= 3) return prev; // الحد الأقصى 3 ميزات
      return [...prev, item];
    });
  };

  const handleAddCustomVibe = () => {
    const trimmed = customVibeInput.trim();
    if (!trimmed) return;
    if (!availableVibes.includes(trimmed)) {
      setAvailableVibes((prev) => [...prev, trimmed]);
    }
    if (!selectedVibes.includes(trimmed)) {
      setSelectedVibes((prev) => [...prev, trimmed]);
    }
    setCustomVibeInput('');
  };

  const handleAddZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newZoneName.trim()) return;
    setZones((prev) => [
      ...prev,
      {
        id: `z-${Date.now()}`,
        name: newZoneName,
        description: newZoneDesc,
        totalTables: newZoneTables,
        totalSeats: newZoneSeats,
        imageUrl:
          newZoneImage ||
          'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=600&q=80',
      },
    ]);
    setNewZoneName('');
    setNewZoneDesc('');
    setNewZoneTables(6);
    setNewZoneSeats(24);
    setNewZoneImage('');
  };

  return (
    <div className="space-y-6">
      {/* الرأس وزر المعاينة الحية كـ مستخدم */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-[20px] border border-[#E2E8DF]">
        <div>
          <h2 className="text-xl font-bold text-[#082F3D]">Venue Profile & Zones Setup</h2>
          <p className="text-sm text-[#4A606A]">
            أي تعديل هنا ينعكس تلقائياً في فلاتر البحث وبطاقة المطعم داخل تطبيق المستخدمين
          </p>
        </div>

        <button
          onClick={() => setShowUserPreview(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#075C84] text-white text-xs font-bold hover:opacity-95"
        >
          <Eye className="w-4 h-4 text-[#BDFF00]" />
          <span>Preview Listing as User</span>
        </button>
      </div>

      {/* 1. التصنيفات المتعددة وتخصص المولات والقرى */}
      <div className="bg-white p-6 rounded-[20px] border border-[#E2E8DF] space-y-4">
        <h3 className="font-bold text-base text-[#082F3D]">
          1. Venue Categories (Multiple Selection)
        </h3>
        <div className="flex flex-wrap gap-2">
          {VENUE_CATEGORIES.map((cat) => {
            const active = selectedCategories.includes(cat.id);
            return (
              <button
                type="button"
                key={cat.id}
                onClick={() => toggleCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                  active
                    ? 'bg-[#BDFF00] text-[#082F3D] border-[#BDFF00]'
                    : 'bg-[#F9FFF0] text-[#4A606A] border-[#E2E8DF]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* إذا اختار Malls & Villages يظهر التخصيص الداخلي */}
        {selectedCategories.includes('malls_villages') && (
          <div className="p-4 rounded-2xl bg-[#F1F7EC] border border-[#E2E8DF] space-y-2">
            <p className="text-xs font-bold text-[#075C84]">
              تخصص المكان داخل المول / القرية السياحية:
            </p>
            <div className="flex flex-wrap gap-2">
              {SUB_CATEGORIES_FOR_MALLS.map((sub) => {
                const active = selectedSubCategories.includes(sub.id);
                return (
                  <button
                    type="button"
                    key={sub.id}
                    onClick={() =>
                      setSelectedSubCategories((prev) =>
                        prev.includes(sub.id) ? prev.filter((i) => i !== sub.id) : [...prev, sub.id]
                      )
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      active
                        ? 'bg-[#075C84] text-white border-[#075C84]'
                        : 'bg-white text-[#4A606A] border-[#E2E8DF]'
                    }`}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. الثيم، الفايب القابل للإضافة، والفئة السعرية */}
      <div className="bg-white p-6 rounded-[20px] border border-[#E2E8DF] grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">Venue Theme</label>
            <input
              type="text"
              value={venueTheme}
              onChange={(e) => setVenueTheme(e.target.value)}
              placeholder="مثال: Industrial Loft, Ottoman Heritage, Tropical Rooftop..."
              className="w-full border border-[#E2E8DF] rounded-xl px-3.5 py-2.5 text-xs font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5">Price Range (3 Tiers)</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 1, label: '$ · Casual (5–15 JOD)' },
                { val: 2, label: '$$ · Mid-Range (15–30 JOD)' },
                { val: 3, label: '$$$ · Fine Dining (30+ JOD)' },
              ].map((tier) => (
                <button
                  type="button"
                  key={tier.val}
                  onClick={() => setPriceRange(tier.val as 1 | 2 | 3)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border ${
                    priceRange === tier.val
                      ? 'bg-[#082F3D] text-white border-[#082F3D]'
                      : 'border-[#E2E8DF] text-[#4A606A]'
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Venue Vibe + Add Custom */}
        <div className="space-y-3">
          <label className="block text-xs font-bold">Venue Vibe (اختر أو أضف فايب خاص)</label>
          <div className="flex flex-wrap gap-1.5">
            {availableVibes.map((vibe) => {
              const active = selectedVibes.includes(vibe);
              return (
                <button
                  type="button"
                  key={vibe}
                  onClick={() =>
                    setSelectedVibes((prev) =>
                      prev.includes(vibe) ? prev.filter((v) => v !== vibe) : [...prev, vibe]
                    )
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    active
                      ? 'bg-[#BDFF00] text-[#082F3D] border-[#BDFF00]'
                      : 'bg-white text-[#4A606A] border-[#E2E8DF]'
                  }`}
                >
                  {vibe}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={customVibeInput}
              onChange={(e) => setCustomVibeInput(e.target.value)}
              placeholder="أضف فايب غير موجود (مثلاً: Boho, Jazz Lounge)..."
              className="flex-1 border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={handleAddCustomVibe}
              className="px-3.5 py-2 rounded-xl bg-[#075C84] text-white text-xs font-bold"
            >
              + Add
            </button>
          </div>
        </div>
      </div>

      {/* 3. الفلاتر السريعة (Yes/No) + أهم 3 ميزات */}
      <div className="bg-white p-6 rounded-[20px] border border-[#E2E8DF] space-y-6">
        <div>
          <h3 className="font-bold text-base text-[#082F3D] mb-3">
            3. Quick Attributes (Yes / No)
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Scenic View', state: hasView, setter: setHasView },
              { label: 'Outdoor Seating', state: hasOutdoor, setter: setHasOutdoor },
              { label: 'Rooftop', state: hasRooftop, setter: setHasRooftop },
              {
                label: 'Couples & Mixed Groups Only',
                state: couplesMixedOnly,
                setter: setCouplesMixedOnly,
              },
            ].map((attr) => (
              <div
                key={attr.label}
                className="p-3.5 rounded-2xl border border-[#E2E8DF] flex flex-col justify-between gap-2"
              >
                <span className="text-xs font-bold text-[#082F3D]">{attr.label}</span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => attr.setter(true)}
                    className={`flex-1 py-1 rounded-lg text-xs font-bold ${
                      attr.state ? 'bg-[#15803D] text-white' : 'bg-[#F1F7EC] text-[#4A606A]'
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => attr.setter(false)}
                    className={`flex-1 py-1 rounded-lg text-xs font-bold ${
                      !attr.state ? 'bg-[#082F3D] text-white' : 'bg-[#F1F7EC] text-[#4A606A]'
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* اختيار أهم 3 معلومات للعرض على البطاقة */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-base text-[#082F3D]">
              Top 3 Card Highlights (تظهر مباشرة على بطاقة المطعم)
            </h3>
            <span className="text-xs font-bold text-[#075C84]">
              Selected: {topThreeHighlights.length} / 3
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {HIGHLIGHT_OPTIONS.map((item) => {
              const selected = topThreeHighlights.includes(item);
              return (
                <button
                  type="button"
                  key={item}
                  onClick={() => toggleHighlight(item)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    selected
                      ? 'bg-[#075C84] text-white border-[#075C84]'
                      : 'bg-white text-[#4A606A] border-[#E2E8DF]'
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5 text-[#BDFF00]" />}
                  <span>{item}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. إدارة المناطق (Zones) والسعة الكلية */}
      <div className="bg-white p-6 rounded-[20px] border border-[#E2E8DF] space-y-5">
        <div>
          <h3 className="font-bold text-base text-[#082F3D]">
            4. Dining Zones & Total Capacity (Onboarding Core)
          </h3>
          <p className="text-xs text-[#4A606A]">
            حدّد لكل منطقة عدد الطاولات الكلي وعدد الأشخاص الكلي، الاسم، الوصف، والصورة.
          </p>
        </div>

        {/* المناطق الحالية */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {zones.map((zone) => (
            <div
              key={zone.id}
              className="border border-[#E2E8DF] rounded-2xl overflow-hidden flex flex-col sm:flex-row"
            >
              <img
                src={zone.imageUrl}
                alt={zone.name}
                className="w-full sm:w-32 h-32 object-cover shrink-0"
              />
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-[#082F3D]">{zone.name}</h4>
                    <button
                      onClick={() => setZones((prev) => prev.filter((z) => z.id !== zone.id))}
                      className="text-[#B91C1C] hover:opacity-75"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#4A606A] mt-1">{zone.description}</p>
                </div>
                <div className="flex items-center gap-3 mt-3 text-xs font-bold text-[#075C84]">
                  <span>{zone.totalTables} Tables</span>
                  <span>·</span>
                  <span>{zone.totalSeats} Total Guests</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* نموذج إضافة منطقة جديدة */}
        <form
          onSubmit={handleAddZone}
          className="p-4 rounded-2xl bg-[#F9FFF0] border border-[#E2E8DF] grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block text-[11px] font-bold mb-1">Zone Name *</label>
            <input
              type="text"
              required
              placeholder="مثال: Rooftop VIP"
              value={newZoneName}
              onChange={(e) => setNewZoneName(e.target.value)}
              className="w-full bg-white border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">Description</label>
            <input
              type="text"
              placeholder="وصف قصير للمنطقة"
              value={newZoneDesc}
              onChange={(e) => setNewZoneDesc(e.target.value)}
              className="w-full bg-white border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">Total Tables *</label>
            <input
              type="number"
              min={1}
              required
              value={newZoneTables}
              onChange={(e) => setNewZoneTables(Number(e.target.value))}
              className="w-full bg-white border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold mb-1">Total Seats (Guests) *</label>
            <input
              type="number"
              min={1}
              required
              value={newZoneSeats}
              onChange={(e) => setNewZoneSeats(Number(e.target.value))}
              className="w-full bg-white border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs font-bold"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#BDFF00] text-[#082F3D] text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>Add Zone</span>
          </button>
        </form>
      </div>

      {/* Modal: Preview Listing as User (معاينة حية لتطبيق المستخدمين) */}
      {showUserPreview && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-[#F9FFF0] rounded-[32px] max-w-sm w-full border-4 border-[#082F3D] overflow-hidden shadow-2xl">
            <div className="bg-[#082F3D] text-white px-5 py-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                <Smartphone className="w-4 h-4 text-[#BDFF00]" />
                Tawelti User App Card Preview
              </span>
              <button onClick={() => setShowUserPreview(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              {/* بطاقة المطعم كما تظهر للمستخدم في قائمة التصنيف */}
              <div className="bg-white rounded-[20px] border border-[#E2E8DF] overflow-hidden shadow-sm">
                <div className="relative h-40">
                  <img
                    src={zones[0]?.imageUrl}
                    alt={venueName}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 right-3 bg-white/95 px-2.5 py-1 rounded-lg text-xs font-extrabold text-[#082F3D]">
                    ★ 4.9
                  </span>
                </div>

                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-base text-[#082F3D]">{venueName}</h4>
                    <span className="text-xs font-bold text-[#075C84]">
                      {'$'.repeat(priceRange)}
                    </span>
                  </div>

                  <p className="text-xs text-[#4A606A] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#00AAFF]" />
                    {neighborhood} · {cuisine}
                  </p>

                  {/* أهم 3 ميزات */}
                  <div className="flex flex-wrap gap-1.5">
                    {topThreeHighlights.map((h) => (
                      <span
                        key={h}
                        className="px-2 py-0.5 rounded-md bg-[#F1F7EC] text-[#082F3D] text-[11px] font-semibold"
                      >
                        {h}
                      </span>
                    ))}
                  </div>

                  <p className="text-[11px] text-[#4A606A]">
                    <strong>Vibe:</strong> {selectedVibes.join(' · ')}
                  </p>

                  {/* الشارات التحذيرية التلقائية قبل دخول الصفحة */}
                  <div className="pt-2 border-t border-[#E2E8DF] flex flex-wrap gap-1.5">
                    {!instantBookingEnabled && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FEF3C7] text-[#B45309] text-[10px] font-bold">
                        <AlertTriangle className="w-3 h-3" /> Requires Approval
                      </span>
                    )}
                    {minOrderPerGuest > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-[#FEE2E2] text-[#B91C1C] text-[10px] font-bold">
                        Min Order: {minOrderPerGuest} JOD/guest
                      </span>
                    )}
                    {couplesMixedOnly && (
                      <span className="px-2 py-0.5 rounded-md bg-[#E0F2FE] text-[#075C84] text-[10px] font-bold">
                        Couples & Mixed Groups Only
                      </span>
                    )}
                    {!preorderEnabled && (
                      <span className="px-2 py-0.5 rounded-md bg-[#F1F7EC] text-[#4A606A] text-[10px] font-bold">
                        Menu Browse Only
                      </span>
                    )}
                    {blockedTimeWindow && (
                      <span className="px-2 py-0.5 rounded-md bg-[#F1F7EC] text-[#4A606A] text-[10px] font-bold">
                        {blockedTimeWindow}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}