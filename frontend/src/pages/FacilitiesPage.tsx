import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Compass,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { DISTRICTS } from '../data/verifiedData';
import { apiService } from '../services/api';
import { HealthcareFacility } from '../types';

const FACILITY_CATEGORIES = [
  'All',
  'Women & Children Specialty',
  'Government Medical College Hospital',
  'District Headquarters Hospital',
  'Primary Health Centre (PHC)',
];

export const FacilitiesPage: React.FC = () => {
  const [district, setDistrict] = useState('All');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [category, setCategory] = useState('All');
  const [facilities, setFacilities] = useState<HealthcareFacility[]>([]);
  const [loading, setLoading] = useState(true);
  const [locationConsent, setLocationConsent] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    setLoading(true);
    apiService
      .getFacilities({ district, city, pincode, category })
      .then(({ data }) => {
        setFacilities(data);
        setLoading(false);
      });
  }, [district, city, pincode, category]);

  const requestLocationPermission = () => {
    if (!navigator.geolocation) {
      setLocationConsent('denied');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocationConsent('granted');
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        setLocationConsent('denied');
      }
    );
  };

  const sortedFacilities = useMemo(() => {
    if (!userCoords) return facilities;
    const dist = (f: HealthcareFacility) =>
      Math.hypot(f.lat - userCoords.lat, f.lng - userCoords.lng);
    return [...facilities].sort((a, b) => dist(a) - dist(b));
  }, [facilities, userCoords]);

  return (
    <Layout>
      <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#073B45]" />
              <h2 className="text-xl font-extrabold text-[#172554]">
                Find Healthcare Facilities in Tamil Nadu
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Search verified government hospitals, maternal centres, and screening clinics by district, city, PIN code, or category.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9DDFC] px-3 py-1 text-[11px] font-semibold text-[#073B45]">
              <ShieldCheck className="h-3.5 w-3.5" />
              MCP Tool: tn_facility_lookup
            </span>
            {locationConsent !== 'granted' ? (
              <button
                type="button"
                onClick={requestLocationPermission}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#073B45] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0C5260]"
              >
                <Compass className="h-3.5 w-3.5" />
                {locationConsent === 'denied' ? 'Location Blocked – Retry' : 'Use My Location (Optional)'}
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#DDF3EA] px-3 py-1.5 text-xs font-semibold text-emerald-800">
                <Navigation className="h-3.5 w-3.5" />
                Sorted Near You
              </span>
            )}
          </div>
        </div>

        {/* Search Filters */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
            aria-label="Filter by district"
          >
            <option value="All">All Districts</option>
            {DISTRICTS.map((d) => (
              <option key={d.id} value={d.name}>{d.name}</option>
            ))}
          </select>

          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City or Hospital name..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-2 text-xs"
            />
          </div>

          <input
            type="text"
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            placeholder="PIN Code (e.g., 600008)"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
            aria-label="Filter by facility category"
          >
            {FACILITY_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="mt-3 rounded-xl bg-amber-50/80 px-3 py-2 text-[11px] text-amber-900 ring-1 ring-amber-200/70">
          <strong>DEMO DIRECTORY NOTICE:</strong> Representative Tamil Nadu public hospitals are pre-loaded for prototype testing; live nationwide/statewide PHC sync connects via the Python MCP facility lookup tool and ABDM Health Facility Registry (HFR).
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-white p-5 shadow-card animate-pulse" />
          ))}
        </div>
      ) : sortedFacilities.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-card">
          No matching facilities found for your filters. Try selecting &ldquo;All Districts&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedFacilities.map((fac) => (
            <div
              key={fac.id}
              className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DDF3EA] px-2.5 py-0.5 text-[11px] font-bold text-[#073B45]">
                    <Building2 className="h-3 w-3" />
                    {fac.category}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {fac.district} • PIN {fac.pincode}
                  </span>
                </div>

                <h3 className="mt-2 text-base font-bold text-[#172554]">{fac.name}</h3>
                <p className="mt-1 text-xs text-slate-600">{fac.address}</p>

                <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-[#073B45]">
                  <Phone className="h-3.5 w-3.5" />
                  <span>{fac.phone}</span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {fac.verifiedServices.map((srv) => (
                    <span
                      key={srv}
                      className="rounded-lg bg-[#F5F0FE] px-2.5 py-1 text-[11px] font-medium text-[#172554]"
                    >
                      {srv}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10.5px] text-slate-500">{fac.verifiedSource}</span>
                <div className="flex items-center gap-2">
                  {fac.officialWebsite && (
                    <a
                      href={fac.officialWebsite}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#073B45] hover:bg-slate-200"
                    >
                      Website
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${fac.lat}&mlon=${fac.lng}#map=15/${fac.lat}/${fac.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl bg-[#073B45] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0C5260]"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    View on Map
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
};
