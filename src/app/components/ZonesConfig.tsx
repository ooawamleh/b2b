import { useState } from "react";
import { SlidersHorizontal, Clock, Users, Info, Check, AlertCircle } from "lucide-react";

interface ZoneConfig {
  id: string;
  name: string;
  totalCapacity: number;
  taweltiPct: number;
  closeHourThreshold: number;
  openPctWithin: number;
  openPctBeyond: number;
  description: string;
}

const initialZones: ZoneConfig[] = [
  {
    id: "terrace", name: "Terrace", totalCapacity: 40,
    taweltiPct: 40, closeHourThreshold: 3, openPctWithin: 40, openPctBeyond: 100,
    description: "Outdoor terrace area with garden ambiance"
  },
  {
    id: "quiet", name: "Quiet Zone", totalCapacity: 30,
    taweltiPct: 50, closeHourThreshold: 3, openPctWithin: 50, openPctBeyond: 100,
    description: "Indoor quiet dining for couples and business"
  },
  {
    id: "view", name: "View Zone", totalCapacity: 24,
    taweltiPct: 60, closeHourThreshold: 2, openPctWithin: 60, openPctBeyond: 100,
    description: "Premium window seating with city view"
  }
];

function ZoneCard({ zone, onUpdate }: { zone: ZoneConfig; onUpdate: (updated: ZoneConfig) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(zone);
  const [saved, setSaved] = useState(false);

  const walkInPct = 100 - draft.taweltiPct;
  const taweltiSeats = Math.floor(draft.totalCapacity * draft.taweltiPct / 100);
  const walkInSeats = draft.totalCapacity - taweltiSeats;

  const handleSave = () => {
    onUpdate(draft);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleCancel = () => {
    setDraft(zone);
    setEditing(false);
  };

  return (
    <div className={`bg-white rounded-2xl shadow-sm border-2 p-5 transition-all ${editing ? "border-[#bdff00]" : "border-transparent"}`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-semibold">{zone.name}</h3>
          <p className="text-xs text-gray-400">{zone.description}</p>
        </div>
        <div className="flex items-center gap-2">
          {saved && (
            <span className="text-xs text-green-600 flex items-center gap-1 font-medium">
              <Check size={13} /> Saved
            </span>
          )}
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors"
            >
              <SlidersHorizontal size={13} /> Edit
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={handleCancel} className="px-3 py-1.5 bg-gray-100 rounded-lg text-xs font-medium">Cancel</button>
              <button onClick={handleSave} className="px-3 py-1.5 bg-[#bdff00] rounded-lg text-xs font-semibold">Save</button>
            </div>
          )}
        </div>
      </div>

      {/* Capacity Split Visual */}
      <div className="mb-5">
        <div className="flex justify-between text-xs text-gray-500 mb-1.5">
          <span className="font-medium">Capacity Split</span>
          <span>{draft.totalCapacity} total seats</span>
        </div>

        <div className="h-8 rounded-xl overflow-hidden flex relative">
          <div
            className="h-full bg-[#bdff00] flex items-center justify-center text-xs font-bold transition-all"
            style={{ width: `${draft.taweltiPct}%` }}
          >
            {draft.taweltiPct >= 20 && <span>Tawelti {draft.taweltiPct}%</span>}
          </div>
          <div
            className="h-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 transition-all"
            style={{ width: `${walkInPct}%` }}
          >
            {walkInPct >= 20 && <span>Walk-in {walkInPct}%</span>}
          </div>
        </div>

        <div className="flex justify-between mt-2">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm bg-[#bdff00]" />
            <span className="text-xs text-gray-600">Tawelti: <strong>{taweltiSeats} seats</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm bg-gray-200" />
            <span className="text-xs text-gray-600">Walk-in: <strong>{walkInSeats} seats</strong></span>
          </div>
        </div>
      </div>

      {/* Controls */}
      {editing ? (
        <div className="space-y-4 border-t border-gray-100 pt-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2 flex items-center gap-1">
              <Users size={12} /> Tawelti Allocation — {draft.taweltiPct}% ({taweltiSeats} seats)
            </label>
            <input
              type="range" min={10} max={90} step={5}
              value={draft.taweltiPct}
              onChange={e => setDraft(d => ({ ...d, taweltiPct: parseInt(e.target.value) }))}
              className="w-full accent-[#bdff00] h-2"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>10% (min)</span>
              <span>90% (max)</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5 flex items-center gap-1">
                <Clock size={12} /> Time threshold (hours)
              </label>
              <select
                value={draft.closeHourThreshold}
                onChange={e => setDraft(d => ({ ...d, closeHourThreshold: parseInt(e.target.value) }))}
                className="w-full px-2 py-1.5 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-[#bdff00]"
              >
                {[1, 2, 3].map(h => <option key={h} value={h}>{h} hour{h > 1 ? "s" : ""}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Total Capacity
              </label>
              <input
                type="number" min={1} max={200}
                value={draft.totalCapacity}
                onChange={e => setDraft(d => ({ ...d, totalCapacity: parseInt(e.target.value) || 1 }))}
                className="w-full px-2 py-1.5 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-[#bdff00]"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="border-t border-gray-100 pt-4 space-y-2.5">
          <div className="flex items-start gap-2 text-xs text-gray-500">
            <Clock size={13} className="text-orange-400 mt-0.5 flex-shrink-0" />
            <span>
              Within <strong>{zone.closeHourThreshold} hours</strong>: only <strong>{zone.taweltiPct}%</strong> Tawelti capacity exposed to prevent walk-in conflicts
            </span>
          </div>
          <div className="flex items-start gap-2 text-xs text-gray-500">
            <Users size={13} className="text-green-500 mt-0.5 flex-shrink-0" />
            <span>
              Beyond <strong>{zone.closeHourThreshold} hours</strong>: <strong>100%</strong> capacity open on Tawelti to maximize bookings
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export function ZonesConfig() {
  const [zones, setZones] = useState<ZoneConfig[]>(initialZones);
  const [globalThreshold, setGlobalThreshold] = useState(3);
  const [savedGlobal, setSavedGlobal] = useState(false);

  const updateZone = (updated: ZoneConfig) => {
    setZones(prev => prev.map(z => z.id === updated.id ? updated : z));
  };

  const totalTaweltiSeats = zones.reduce((a, z) => a + Math.floor(z.totalCapacity * z.taweltiPct / 100), 0);
  const totalSeats = zones.reduce((a, z) => a + z.totalCapacity, 0);
  const avgTaweltiPct = Math.round(totalTaweltiSeats / totalSeats * 100);

  const applyGlobalThreshold = () => {
    setZones(prev => prev.map(z => ({ ...z, closeHourThreshold: globalThreshold })));
    setSavedGlobal(true);
    setTimeout(() => setSavedGlobal(false), 2000);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold">Zone Capacity Configuration</h1>
        <p className="text-xs text-gray-400 mt-0.5">Control the Tawelti vs Walk-in allocation per zone and time-based rules</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Total Venue Capacity", value: `${totalSeats} seats`, icon: <Users size={16} />, color: "text-[#1a1a1a]", bg: "bg-[#bdff00]/20" },
          { label: "Tawelti Allocated", value: `${totalTaweltiSeats} seats (${avgTaweltiPct}%)`, icon: <SlidersHorizontal size={16} />, color: "text-[#00aaff]", bg: "bg-[#00aaff]/10" },
          { label: "Walk-in Reserve", value: `${totalSeats - totalTaweltiSeats} seats (${100 - avgTaweltiPct}%)`, icon: <Users size={16} />, color: "text-gray-700", bg: "bg-gray-100" },
        ].map(s => (
          <div key={s.label} className={`p-4 rounded-xl ${s.bg}`}>
            <div className={`${s.color} mb-1`}>{s.icon}</div>
            <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Explainer */}
      <div className="mb-6 p-4 bg-[#F9FFF0] rounded-xl border border-[#bdff00]/30 flex gap-3">
        <Info size={16} className="text-gray-500 mt-0.5 flex-shrink-0" />
        <div className="text-sm text-gray-600 space-y-1">
          <p className="font-semibold">How Time-Based Dynamic Allocation Works</p>
          <p className="text-xs">
            <strong>Within the time threshold</strong> (e.g. 3 hours before a slot): only the Tawelti-allocated percentage of seats is exposed to Tawelti customers.
            This protects your walk-in tables and prevents overbooking at peak times.
          </p>
          <p className="text-xs">
            <strong>Beyond the threshold</strong>: 100% of capacity is available on Tawelti, maximizing revenue by filling otherwise-empty seats.
          </p>
        </div>
      </div>

      {/* Global threshold control */}
      <div className="bg-white rounded-2xl shadow-sm p-5 mb-6 border-2 border-gray-100">
        <div className="flex flex-wrap justify-between items-end gap-4">
          <div className="flex-1">
            <label className="block text-sm font-semibold mb-1 flex items-center gap-1.5">
              <Clock size={14} className="text-orange-400" /> Global Time Threshold
            </label>
            <p className="text-xs text-gray-400 mb-3">Apply the same time threshold to all zones at once</p>
            <div className="flex items-center gap-4">
              <input
                type="range" min={1} max={3} step={0.5}
                value={globalThreshold}
                onChange={e => setGlobalThreshold(parseFloat(e.target.value))}
                className="flex-1 accent-orange-400 h-2"
              />
              <span className="text-sm font-bold w-20 text-center bg-orange-50 text-orange-700 py-1 rounded-lg">
                {globalThreshold}h
              </span>
            </div>
          </div>
          <button
            onClick={applyGlobalThreshold}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              savedGlobal ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700 hover:bg-orange-200"
            }`}
          >
            {savedGlobal ? <><Check size={14} /> Applied!</> : <><Clock size={14} /> Apply to All Zones</>}
          </button>
        </div>
      </div>

      {/* Zone cards */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="text-sm font-semibold text-gray-600">Per-Zone Configuration</h2>
          <div className="flex-1 h-px bg-gray-200" />
        </div>
        {zones.map(zone => (
          <ZoneCard key={zone.id} zone={zone} onUpdate={updateZone} />
        ))}
      </div>

      {/* Walk-in Overflow Pool note */}
      <div className="mt-6 p-4 bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-start gap-3">
          <AlertCircle size={16} className="text-[#00aaff] mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold mb-1">Walk-in Overflow Pool</p>
            <p className="text-xs text-gray-500">
              When a guest checks out via the Tawelti B2C app, their table is automatically released back to the available capacity pool in real time —
              preventing double bookings and instantly unlocking seats for both Tawelti reservations and walk-in guests.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
