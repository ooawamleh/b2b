import React, { useState } from 'react';
import { Download, Star, MessageSquareReply, Search, ShieldBan } from 'lucide-react';
import { detectNationalityFromPhone } from '../../lib/phoneNationality';

interface GuestCRMRecord {
  id: string;
  name: string;
  phone: string;
  visits: number;
  avgBill: number;
  favoriteZone: string;
  isVip: boolean;
  isBlacklisted: boolean;
}

interface ReviewRecord {
  id: string;
  guestName: string;
  rating: number;
  comment: string;
  reply?: string;
}

const SAMPLE_GUESTS: GuestCRMRecord[] = [
  { id: 'g1', name: 'Lina Haddad', phone: '+962 79 123 4567', visits: 6, avgBill: 42.5, favoriteZone: 'Terrace', isVip: true, isBlacklisted: false },
  { id: 'g2', name: 'Faisal Al-Qahtani', phone: '+966 50 987 6543', visits: 3, avgBill: 85.0, favoriteZone: 'View Zone', isVip: true, isBlacklisted: false },
  { id: 'g3', name: 'Tariq Mansour', phone: '+971 55 444 3322', visits: 2, avgBill: 64.0, favoriteZone: 'Terrace', isVip: false, isBlacklisted: false },
];

export function GuestsAndReviews() {
  const [tab, setTab] = useState<'crm' | 'reviews'>('crm');
  const [filterType, setFilterType] = useState<'all' | 'vip' | 'blacklisted'>('all');
  const [search, setSearch] = useState('');
  const [guests] = useState<GuestCRMRecord[]>(SAMPLE_GUESTS);

  const [reviews, setReviews] = useState<ReviewRecord[]>([
    {
      id: 'rev1',
      guestName: 'Lina Haddad',
      rating: 5,
      comment: 'أجواء التراس وقت الغروب خيالية والأكل وصل ساخن فور وصولنا!',
      reply: 'سعيدون جداً بزيارتك لينا، ننتظرك دائماً في لونا تيراس!',
    },
    {
      id: 'rev2',
      guestName: 'Faisal Al-Qahtani',
      rating: 4,
      comment: 'الخدمة ممتازة والستيك رائع، نتمنى زيادة خيارات الحلويات.',
    },
  ]);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const filteredGuests = guests.filter((g) => {
    if (filterType === 'vip' && !g.isVip) return false;
    if (filterType === 'blacklisted' && !g.isBlacklisted) return false;
    return g.name.toLowerCase().includes(search.toLowerCase());
  });

  // تصدير Excel / CSV حقيقي
  const handleExportCSV = () => {
    const headers = ['Guest Name', 'Phone', 'Nationality', 'Visits', 'Avg Bill (JOD)', 'Favorite Zone', 'VIP Status'];
    const rows = filteredGuests.map((g) => {
      const nat = detectNationalityFromPhone(g.phone).country;
      return [g.name, g.phone, nat, g.visits, g.avgBill, g.favoriteZone, g.isVip ? 'VIP' : 'Regular'];
    });
    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'tawelti_guests_crm.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-[20px] border border-[#E2E8DF]">
        <div>
          <h2 className="text-xl font-bold text-[#082F3D]">Guests CRM & Reviews</h2>
          <p className="text-sm text-[#4A606A]">
            قاعدة بيانات ضيوفك مع تحديد الجنسية تلقائياً، التصدير كـ Excel، والرد على التقييمات
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTab('crm')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              tab === 'crm' ? 'bg-[#BDFF00] text-[#082F3D]' : 'bg-[#F1F7EC] text-[#4A606A]'
            }`}
          >
            Guest Database ({guests.length})
          </button>
          <button
            onClick={() => setTab('reviews')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              tab === 'reviews' ? 'bg-[#075C84] text-white' : 'bg-[#F1F7EC] text-[#4A606A]'
            }`}
          >
            Guest Reviews ({reviews.length})
          </button>
        </div>
      </div>

      {tab === 'crm' && (
        <div className="bg-white rounded-[20px] border border-[#E2E8DF] overflow-hidden">
          <div className="p-4 border-b border-[#E2E8DF] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#7A8E96] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="بحث باسم الضيف..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 pr-3 py-2 border border-[#E2E8DF] rounded-xl text-xs"
                />
              </div>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as 'all' | 'vip' | 'blacklisted')}
                className="border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs font-semibold"
              >
                <option value="all">All Guests</option>
                <option value="vip">VIP Only</option>
                <option value="blacklisted">Blacklisted Only</option>
              </select>
            </div>

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#082F3D] text-white text-xs font-bold"
            >
              <Download className="w-3.5 h-3.5 text-[#BDFF00]" />
              <span>Export Excel / CSV</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#F1F7EC] text-[#4A606A] font-bold">
                <tr>
                  <th className="p-4">Guest Name</th>
                  <th className="p-4">Nationality (Auto)</th>
                  <th className="p-4">Visits</th>
                  <th className="p-4">Avg Bill</th>
                  <th className="p-4">Favorite Zone</th>
                  <th className="p-4">Tag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8DF]">
                {filteredGuests.map((g) => {
                  const nat = detectNationalityFromPhone(g.phone);
                  return (
                    <tr key={g.id} className="hover:bg-[#F9FFF0]/50">
                      <td className="p-4 font-bold text-[#082F3D]">{g.name}</td>
                      <td className="p-4">
                        {nat.flag} {nat.country}
                      </td>
                      <td className="p-4 font-bold">{g.visits}</td>
                      <td className="p-4 font-bold text-[#15803D]">{g.avgBill.toFixed(2)} JOD</td>
                      <td className="p-4">{g.favoriteZone}</td>
                      <td className="p-4">
                        {g.isVip && (
                          <span className="px-2 py-0.5 rounded-md bg-[#FEF3C7] text-[#B45309] font-bold">
                            VIP
                          </span>
                        )}
                        {g.isBlacklisted && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FEE2E2] text-[#B91C1C] font-bold">
                            <ShieldBan className="w-3 h-3" /> Blocked
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-white p-5 rounded-[20px] border border-[#E2E8DF] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#082F3D]">{rev.guestName}</span>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#B45309]">
                  <Star className="w-3.5 h-3.5 fill-current" /> {rev.rating}.0 / 5.0
                </span>
              </div>
              <p className="text-xs text-[#4A606A]">{rev.comment}</p>

              {rev.reply ? (
                <div className="p-3 rounded-xl bg-[#F1F7EC] text-xs text-[#075C84]">
                  <strong>Venue Reply:</strong> {rev.reply}
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="اكتب رداً رسمياً يظهر للمستخدمين..."
                    value={replyDrafts[rev.id] || ''}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({ ...prev, [rev.id]: e.target.value }))
                    }
                    className="flex-1 border border-[#E2E8DF] rounded-xl px-3 py-2 text-xs"
                  />
                  <button
                    onClick={() => {
                      const text = replyDrafts[rev.id];
                      if (!text?.trim()) return;
                      setReviews((prev) =>
                        prev.map((r) => (r.id === rev.id ? { ...r, reply: text } : r))
                      );
                    }}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#075C84] text-white text-xs font-bold"
                  >
                    <MessageSquareReply className="w-3.5 h-3.5" /> Reply
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}