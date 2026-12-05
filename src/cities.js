// --- City-level locations ------------------------------------------------
// The beta stores only a city label, never exact coordinates. The globe still
// needs a point to place a pin, so coordinates are derived locally from this
// table (or a deterministic fallback) and never written to Firestore.

export const CITIES = [
  { name: 'Cairo, Egypt', lat: 30.0444, lng: 31.2357 },
  { name: 'Alexandria, Egypt', lat: 31.2001, lng: 29.9187 },
  { name: 'Riyadh, Saudi Arabia', lat: 24.7136, lng: 46.6753 },
  { name: 'Jeddah, Saudi Arabia', lat: 21.4858, lng: 39.1925 },
  { name: 'Mecca, Saudi Arabia', lat: 21.4225, lng: 39.8262 },
  { name: 'Medina, Saudi Arabia', lat: 24.4672, lng: 39.6151 },
  { name: 'Dammam, Saudi Arabia', lat: 26.4333, lng: 50.1053 },
  { name: 'Khobar, Saudi Arabia', lat: 26.3608, lng: 50.2102 },
  { name: 'Makkah Al-Mukarramah', lat: 21.4225, lng: 39.8262 },
  { name: 'Al-Madinah Al-Munawwarah', lat: 24.4672, lng: 39.6151 },
  { name: 'Dubai, UAE', lat: 25.2048, lng: 55.2708 },
  { name: 'Abu Dhabi, UAE', lat: 24.4539, lng: 54.3773 },
  { name: 'Doha, Qatar', lat: 25.2854, lng: 51.5310 },
  { name: 'Kuwait City, Kuwait', lat: 29.3759, lng: 47.9774 },
  { name: 'Manama, Bahrain', lat: 26.2285, lng: 50.5860 },
  { name: 'Muscat, Oman', lat: 23.5880, lng: 58.3829 },
  { name: 'Amman, Jordan', lat: 31.9454, lng: 35.9284 },
  { name: 'Beirut, Lebanon', lat: 33.8938, lng: 35.5018 },
  { name: 'Baghdad, Iraq', lat: 33.3152, lng: 44.3661 },
  { name: 'Istanbul, Turkey', lat: 41.0082, lng: 28.9784 },
  { name: 'Tehran, Iran', lat: 35.6892, lng: 51.3890 },
  { name: 'Karachi, Pakistan', lat: 24.8607, lng: 67.0011 },
  { name: 'Lahore, Pakistan', lat: 31.5204, lng: 74.3587 },
  { name: 'Delhi, India', lat: 28.6139, lng: 77.2090 },
  { name: 'Mumbai, India', lat: 19.0760, lng: 72.8777 },
  { name: 'Bengaluru, India', lat: 12.9716, lng: 77.5946 },
  { name: 'Dhaka, Bangladesh', lat: 23.8103, lng: 90.4125 },
  { name: 'Kathmandu, Nepal', lat: 27.7172, lng: 85.3240 },
  { name: 'Colombo, Sri Lanka', lat: 6.9271, lng: 79.8612 },
  { name: 'Bangkok, Thailand', lat: 13.7563, lng: 100.5018 },
  { name: 'Singapore', lat: 1.3521, lng: 103.8198 },
  { name: 'Kuala Lumpur, Malaysia', lat: 3.1390, lng: 101.6869 },
  { name: 'Jakarta, Indonesia', lat: -6.2088, lng: 106.8456 },
  { name: 'Manila, Philippines', lat: 14.5995, lng: 120.9842 },
  { name: 'Hanoi, Vietnam', lat: 21.0278, lng: 105.8342 },
  { name: 'Hong Kong', lat: 22.3193, lng: 114.1694 },
  { name: 'Shanghai, China', lat: 31.2304, lng: 121.4737 },
  { name: 'Beijing, China', lat: 39.9042, lng: 116.4074 },
  { name: 'Seoul, South Korea', lat: 37.5665, lng: 126.9780 },
  { name: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503 },
  { name: 'Osaka, Japan', lat: 34.6937, lng: 135.5023 },
  { name: 'Sydney, Australia', lat: -33.8688, lng: 151.2093 },
  { name: 'Melbourne, Australia', lat: -37.8136, lng: 144.9631 },
  { name: 'Auckland, New Zealand', lat: -36.8509, lng: 174.7645 },
  { name: 'Honolulu, USA', lat: 21.3069, lng: -157.8583 },
  { name: 'Los Angeles, USA', lat: 34.0522, lng: -118.2437 },
  { name: 'San Francisco, USA', lat: 37.7749, lng: -122.4194 },
  { name: 'Seattle, USA', lat: 47.6062, lng: -122.3321 },
  { name: 'Chicago, USA', lat: 41.8781, lng: -87.6298 },
  { name: 'New York, USA', lat: 40.7128, lng: -74.0060 },
  { name: 'Toronto, Canada', lat: 43.6532, lng: -79.3832 },
  { name: 'Vancouver, Canada', lat: 49.2827, lng: -123.1207 },
  { name: 'Mexico City, Mexico', lat: 19.4326, lng: -99.1332 },
  { name: 'São Paulo, Brazil', lat: -23.5505, lng: -46.6333 },
  { name: 'Rio de Janeiro, Brazil', lat: -22.9068, lng: -43.1729 },
  { name: 'Buenos Aires, Argentina', lat: -34.6037, lng: -58.3816 },
  { name: 'Santiago, Chile', lat: -33.4489, lng: -70.6693 },
  { name: 'Bogotá, Colombia', lat: 4.7110, lng: -74.0721 },
  { name: 'Lima, Peru', lat: -12.0464, lng: -77.0428 },
  { name: 'London, UK', lat: 51.5074, lng: -0.1278 },
  { name: 'Manchester, UK', lat: 53.4808, lng: -2.2426 },
  { name: 'Dublin, Ireland', lat: 53.3498, lng: -6.2603 },
  { name: 'Paris, France', lat: 48.8566, lng: 2.3522 },
  { name: 'Berlin, Germany', lat: 52.5200, lng: 13.4050 },
  { name: 'Munich, Germany', lat: 48.1351, lng: 11.5820 },
  { name: 'Amsterdam, Netherlands', lat: 52.3676, lng: 4.9041 },
  { name: 'Brussels, Belgium', lat: 50.8503, lng: 4.3517 },
  { name: 'Madrid, Spain', lat: 40.4168, lng: -3.7038 },
  { name: 'Barcelona, Spain', lat: 41.3874, lng: 2.1686 },
  { name: 'Lisbon, Portugal', lat: 38.7223, lng: -9.1393 },
  { name: 'Rome, Italy', lat: 41.9028, lng: 12.4964 },
  { name: 'Milan, Italy', lat: 45.4642, lng: 9.1900 },
  { name: 'Athens, Greece', lat: 37.9838, lng: 23.7275 },
  { name: 'Vienna, Austria', lat: 48.2082, lng: 16.3738 },
  { name: 'Zurich, Switzerland', lat: 47.3769, lng: 8.5417 },
  { name: 'Stockholm, Sweden', lat: 59.3293, lng: 18.0686 },
  { name: 'Oslo, Norway', lat: 59.9139, lng: 10.7522 },
  { name: 'Copenhagen, Denmark', lat: 55.6761, lng: 12.5683 },
  { name: 'Helsinki, Finland', lat: 60.1699, lng: 24.9384 },
  { name: 'Warsaw, Poland', lat: 52.2297, lng: 21.0122 },
  { name: 'Prague, Czechia', lat: 50.0755, lng: 14.4378 },
  { name: 'Budapest, Hungary', lat: 47.4979, lng: 19.0402 },
  { name: 'Bucharest, Romania', lat: 44.4268, lng: 26.1025 },
  { name: 'Kyiv, Ukraine', lat: 50.4501, lng: 30.5234 },
  { name: 'Moscow, Russia', lat: 55.7558, lng: 37.6173 },
  { name: 'Cape Town, South Africa', lat: -33.9249, lng: 18.4241 },
  { name: 'Johannesburg, South Africa', lat: -26.2041, lng: 28.0473 },
  { name: 'Nairobi, Kenya', lat: -1.2921, lng: 36.8219 },
  { name: 'Lagos, Nigeria', lat: 6.5244, lng: 3.3792 },
  { name: 'Accra, Ghana', lat: 5.6037, lng: -0.1870 },
  { name: 'Casablanca, Morocco', lat: 33.5731, lng: -7.5898 },
  { name: 'Tunis, Tunisia', lat: 36.8065, lng: 10.1815 },
  { name: 'Algiers, Algeria', lat: 36.7538, lng: 3.0588 },

  /* --- Additional major cities (order: Africa, Americas, Europe, Asia, Oceania) --- */
  /* Saudi Arabia (expanded) */
  { name: 'Riyadh, Saudi Arabia', lat: 24.7136, lng: 46.6753 },
  { name: 'Jeddah, Saudi Arabia', lat: 21.4858, lng: 39.1925 },
  { name: 'Mecca, Saudi Arabia', lat: 21.4225, lng: 39.8262 },
  { name: 'Medina, Saudi Arabia', lat: 24.4672, lng: 39.6151 },
  { name: 'Dammam, Saudi Arabia', lat: 26.4333, lng: 50.1053 },
  { name: 'Khobar, Saudi Arabia', lat: 26.3608, lng: 50.2102 },
  { name: 'Makkah Al-Mukarramah', lat: 21.4225, lng: 39.8262 },
  { name: 'Al-Madinah Al-Munawwarah', lat: 24.4672, lng: 39.6151 },

  /* Other Gulf states */
  { name: 'Dubai, UAE', lat: 25.2048, lng: 55.2708 },
  { name: 'Abu Dhabi, UAE', lat: 24.4539, lng: 54.3773 },
  { name: 'Doha, Qatar', lat: 25.2854, lng: 51.5310 },
  { name: 'Kuwait City, Kuwait', lat: 29.3759, lng: 47.9774 },
  { name: 'Manama, Bahrain', lat: 26.2285, lng: 50.5860 },
  { name: 'Muscat, Oman', lat: 23.5880, lng: 58.3829 },

  /* Africa (expanded) */
  { name: 'Lagos, Nigeria', lat: 6.4500, lng: 3.4000 },
  { name: 'Kano, Nigeria', lat: 12.0000, lng: 8.5000 },
  { name: 'Ibadan, Nigeria', lat: 7.3700, lng: 3.9300 },
  { name: 'Nairobi, Kenya', lat: -1.2921, lng: 36.8219 },
  { name: 'Mombasa, Kenya', lat: -4.0500, lng: 39.6700 },
  { name: 'Cairo, Egypt', lat: 30.0444, lng: 31.2357 },
  { name: 'Alexandria, Egypt', lat: 31.2001, lng: 29.9187 },
  { name: 'Casablanca, Morocco', lat: 33.5731, lng: -7.5898 },
  { name: 'Tunis, Tunisia', lat: 36.8065, lng: 10.1815 },
  { name: 'Algiers, Algeria', lat: 36.7538, lng: 3.0588 },
  { name: 'Casablanca', lat: 33.5731, lng: -7.5898 },

  /* Americas (expanded) */
  { name: 'Mexico City, Mexico', lat: 19.4326, lng: -99.1332 },
  { name: 'Guadalajara, Mexico', lat: 20.6597, lng: -103.3496 },
  { name: 'Monterrey, Mexico', lat: 25.6866, lng: -100.3199 },
  { name: 'Lima, Peru', lat: -12.0464, lng: -77.0428 },
  { name: 'Rio de Janeiro, Brazil', lat: -22.9068, lng: -43.1729 },
  { name: 'São Paulo, Brazil', lat: -23.5505, lng: -46.6333 },
  { name: 'Buenos Aires, Argentina', lat: -34.6037, lng: -58.3816 },
  { name: 'Santiago, Chile', lat: -33.4489, lng: -70.6693 },
  { name: 'Bogotá, Colombia', lat: 4.7110, lng: -74.0721 },

  /* Europe (expanded) */
  { name: 'London, UK', lat: 51.5074, lng: -0.1278 },
  { name: 'Birmingham, UK', lat: 52.4800, lng: -1.8998 },
  { name: 'Manchester, UK', lat: 53.4808, lng: -2.2426 },
  { name: 'Glasgow, UK', lat: 55.8642, lng: -4.2512 },
  { name: 'Paris, France', lat: 48.8566, lng: 2.3522 },
  { name: 'Lyon, France', lat: 45.7578, lng: 4.8350 },
  { name: 'Marseille, France', lat: 43.2965, lng: 5.3698 },
  { name: 'Berlin, Germany', lat: 52.5200, lng: 13.4050 },
  { name: 'Munich, Germany', lat: 48.1351, lng: 11.5820 },
  { name: 'Hamburg, Germany', lat: 53.5511, lng: 9.9937 },
  { name: 'Rome, Italy', lat: 41.9028, lng: 12.4964 },
  { name: 'Milan, Italy', lat: 45.4642, lng: 9.1900 },
  { name: 'Naples, Italy', lat: 40.8522, lng: 14.2556 },
  { name: 'Barcelona, Spain', lat: 41.3874, lng: 2.1686 },
  { name: 'Madrid, Spain', lat: 40.4168, lng: -3.7038 },
  { name: 'Valencia, Spain', lat: 39.4698, lng: -0.3774 },
  { name: 'Lisbon, Portugal', lat: 38.7223, lng: -9.1393 },
  { name: 'Porto, Portugal', lat: 41.1496, lng: -8.6109 },

  /* Asia (expanded) */
  { name: 'Delhi, India', lat: 28.7041, lng: 77.1025 },
  { name: 'Mumbai, India', lat: 19.0760, lng: 72.8777 },
  { name: 'Bengaluru, India', lat: 12.9716, lng: 77.5946 },
  { name: 'Kolkata, India', lat: 22.5726, lng: 88.3639 },
  { name: 'Chennai, India', lat: 13.0827, lng: 80.2700 },
  { name: 'Hyderabad, India', lat: 17.3850, lng: 78.4867 },
  { name: 'Jakarta, Indonesia', lat: -6.2088, lng: 106.8456 },
  { name: 'Bandung, Indonesia', lat: -6.9175, lng: 107.6191 },
  { name: 'Bangkok, Thailand', lat: 13.7563, lng: 100.5018 },
  { name: 'Chiang Mai, Thailand', lat: 18.7882, lng: 98.9855 },
  { name: 'Hanoi, Vietnam', lat: 21.0278, lng: 105.8342 },
  { name: 'Ho Chi Minh City, Vietnam', lat: 10.8226, lng: 106.6729 },
  { name: 'Singapore', lat: 1.3521, lng: 103.8198 },
  { name: 'Kuala Lumpur, Malaysia', lat: 3.1390, lng: 101.6869 },
  { name: 'George Town, Malaysia', lat: 5.4125, lng: 100.3322 },
  { name: 'Manila, Philippines', lat: 14.5995, lng: 120.9842 },
  { name: 'Cebu City, Philippines', lat: 10.3157, lng: 123.8855 },
  { name: 'Sydney, Australia', lat: -33.8688, lng: 151.2093 },
  { name: 'Melbourne, Australia', lat: -37.8136, lng: 144.9631 },
  { name: 'Brisbane, Australia', lat: -27.4706, lng: 153.0211 },
  { name: 'Auckland, New Zealand', lat: -36.8509, lng: 174.7645 },
  { name: 'Wellington, New Zealand', lat: -41.2865, lng: 174.7762 },

  /* Canada (expanded) */
  { name: 'Toronto, Canada', lat: 43.6532, lng: -79.3832 },
  { name: 'Montreal, Canada', lat: 45.5017, lng: -73.5673 },
  { name: 'Vancouver, Canada', lat: 49.2827, lng: -123.1207 },
  { name: 'Calgary, Canada', lat: 51.0447, lng: -114.0719 },
];

/** Stable 32-bit hash so an unknown city always lands in the same place. */
const hashString = (value) => {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const normalizeLabel = (value) => String(value || '').trim().toLowerCase();

const exact = (label) => CITIES.find((city) => normalizeLabel(city.name) === label);

const partial = (label) => {
  if (!label) return null;
  return CITIES.find((city) => {
    const name = normalizeLabel(city.name);
    return name.startsWith(label) || name.includes(label) || label.includes(name.split(',')[0]);
  }) || null;
};

/**
 * Resolve a city label to approximate coordinates.
 * Unknown labels get a deterministic point (never stored), so pins stay stable
 * across reloads without leaking anything more precise than the label itself.
 */
export function coordsForCity(city) {
  const label = normalizeLabel(city);
  const match = exact(label) || partial(label);
  if (match) return { lat: match.lat, lng: match.lng };

  const hash = hashString(label || 'unknown');
  // Keep the fallback inside the inhabited band, away from the poles.
  const lat = ((hash % 12000) / 12000) * 120 - 60;
  const lng = (((hash >>> 12) % 36000) / 36000) * 360 - 180;
  return { lat, lng };
}

/** The canonical label for a city, or the trimmed input when unknown. */
export function cityLabel(city) {
  const label = normalizeLabel(city);
  const match = exact(label) || partial(label);
  return match ? match.name : String(city || '').trim();
}
