export const INITIAL_HUBS = [
  {
    _id: 'hub-amd-01',
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    _id: 'hub-srt-02',
    name: 'Surat Ring Road Hub',
    city: 'Surat',
    pincode: '395002',
    isOperational: true,
  },
  {
    _id: 'hub-vad-03',
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    _id: 'hub-raj-04',
    name: 'Rajkot West Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: false,
  },
];

export const INITIAL_PARCELS = [
  {
    trackingId: 'SP-2026-1001',
    originHubId: 'hub-amd-01',
    destinationCity: 'Mumbai',
    weightKg: 2,
    serviceType: 'express',
    charge: 135,
    status: 'booked',
  },
  {
    trackingId: 'SP-2026-1002',
    originHubId: 'hub-srt-02',
    destinationCity: 'Pune',
    weightKg: 3.5,
    serviceType: 'standard',
    charge: 120,
    status: 'in-transit',
  },
  {
    trackingId: 'SP-2026-1003',
    originHubId: 'hub-vad-03',
    destinationCity: 'Bengaluru',
    weightKg: 1.5,
    serviceType: 'express',
    charge: 120,
    status: 'out-for-delivery',
  },
  {
    trackingId: 'SP-2026-1004',
    originHubId: 'hub-amd-01',
    destinationCity: 'Jaipur',
    weightKg: 5,
    serviceType: 'standard',
    charge: 150,
    status: 'delivered',
  },
  {
    trackingId: 'SP-2026-1005',
    originHubId: 'hub-srt-02',
    destinationCity: 'Indore',
    weightKg: 1,
    serviceType: 'standard',
    charge: 70,
    status: 'cancelled',
  },
];

const PARCELS_STORAGE_KEY = 'swiftparcel_parcels';

export function loadParcels() {
  try {
    const raw = localStorage.getItem(PARCELS_STORAGE_KEY);
    if (!raw) return INITIAL_PARCELS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_PARCELS;
  } catch {
    return INITIAL_PARCELS;
  }
}

export function saveParcels(parcels) {
  try {
    localStorage.setItem(PARCELS_STORAGE_KEY, JSON.stringify(parcels));
  } catch {
    // Ignore storage errors
  }
}
