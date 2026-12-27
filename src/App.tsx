// @ts-nocheck
import React, { useState, useEffect, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from 'recharts';
import {
  Leaf,
  Globe,
  Building2,
  User,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FileText,
  Download,
  Upload,
  Plus,
  Trash2,
  Sparkles,
  Activity,
  Menu,
  X,
  RefreshCw,
  Info,
  FlaskConical,
  Printer,
  Search,
  Sun,
  Wind,
  Droplets,
  Thermometer,
  Satellite,
  Loader2,
  ArrowRight,
  ChevronRight,
  Layers,
  Calculator,
  MapPin,
  TrendingDown,
  Check,
  Zap,
  BarChart3,
  BookOpen,
  Mail,
  Sliders,
} from 'lucide-react';

// ===========================================================================
// 1. GEOGRAPHY HIERARCHY & GLOBAL LOCATION PRESETS
// ===========================================================================
const GEOGRAPHY_TREE = {
  'United States': {
    currency: 'USD',
    regions: {
      California: { grid: 'CAMX (WECC California)' },
      'New York': { grid: 'NYUP / NYCW (NPCC)' },
      Texas: { grid: 'ERCT (ERCOT All)' },
      'National Average': { grid: 'US National Grid' },
    },
  },
  'United Kingdom': {
    currency: 'GBP',
    regions: {
      England: { grid: 'UK National Grid' },
      Scotland: { grid: 'UK National Grid (North)' },
      'National Average': { grid: 'UK National Grid' },
    },
  },
  Germany: {
    currency: 'EUR',
    regions: {
      Berlin: { grid: 'DE National Grid' },
      Bavaria: { grid: 'DE National Grid' },
      'National Average': { grid: 'DE National Grid' },
    },
  },
  Australia: {
    currency: 'AUD',
    regions: {
      'New South Wales': { grid: 'NEM NSW & ACT' },
      Victoria: { grid: 'NEM Victoria' },
      'National Average': { grid: 'Australia National' },
    },
  },
  Canada: {
    currency: 'CAD',
    regions: {
      Ontario: { grid: 'IESO Ontario Grid' },
      'British Columbia': { grid: 'BC Hydro Grid' },
      'National Average': { grid: 'Canada National' },
    },
  },
  Bangladesh: {
    currency: 'BDT',
    regions: {
      'Dhaka Division': { grid: 'Bangladesh National Grid' },
      'Chattogram Division': { grid: 'Bangladesh National Grid' },
      'National Average': { grid: 'Bangladesh National Grid' },
    },
  },
  India: {
    currency: 'INR',
    regions: {
      Maharashtra: { grid: 'CEA Western Grid' },
      Delhi: { grid: 'CEA Northern Grid' },
      'National Average': { grid: 'CEA All-India Grid' },
    },
  },
  'Other / Global': {
    currency: 'USD',
    regions: {
      International: { grid: 'Global Average Fallback' },
    },
  },
};

const GLOBAL_PRESETS = [
  {
    label: 'Dhaka / Gazipur',
    country: 'Bangladesh',
    region: 'Dhaka Division',
    lat: 23.9999,
    lon: 90.4203,
  },
  {
    label: 'London',
    country: 'United Kingdom',
    region: 'England',
    lat: 51.5074,
    lon: -0.1278,
  },
  {
    label: 'San Francisco (CA)',
    country: 'United States',
    region: 'California',
    lat: 37.7749,
    lon: -122.4194,
  },
  {
    label: 'New York (NY)',
    country: 'United States',
    region: 'New York',
    lat: 40.7128,
    lon: -74.006,
  },
  {
    label: 'Berlin',
    country: 'Germany',
    region: 'Berlin',
    lat: 52.52,
    lon: 13.405,
  },
  {
    label: 'Sydney',
    country: 'Australia',
    region: 'New South Wales',
    lat: -33.8688,
    lon: 151.2093,
  },
  {
    label: 'Toronto',
    country: 'Canada',
    region: 'Ontario',
    lat: 43.6532,
    lon: -79.3832,
  },
  {
    label: 'Tokyo',
    country: 'Other / Global',
    region: 'International',
    lat: 35.6762,
    lon: 139.6503,
  },
  {
    label: 'Mumbai',
    country: 'India',
    region: 'Maharashtra',
    lat: 19.076,
    lon: 72.8777,
  },
];

const NASA_MONTH_KEYS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

function mapCountryToSupported(rawCountry) {
  if (!rawCountry) return 'Other / Global';
  const lower = rawCountry.toLowerCase();
  if (lower.includes('united states') || lower === 'usa')
    return 'United States';
  if (lower.includes('united kingdom') || lower === 'uk')
    return 'United Kingdom';
  if (lower.includes('germany') || lower.includes('deutschland'))
    return 'Germany';
  if (lower.includes('australia')) return 'Australia';
  if (lower.includes('canada')) return 'Canada';
  if (lower.includes('bangladesh')) return 'Bangladesh';
  if (lower.includes('india')) return 'India';
  return 'Other / Global';
}

function mapRegionToSupported(country, rawState) {
  const tree = GEOGRAPHY_TREE[country]?.regions;
  if (!tree) return 'International';
  const keys = Object.keys(tree);
  if (!rawState) return keys[0];
  const lower = rawState.toLowerCase();
  const match = keys.find(
    (k) => lower.includes(k.toLowerCase()) || k.toLowerCase().includes(lower)
  );
  return match || keys[0];
}

// ===========================================================================
// 2. DOCUMENTED EMISSION FACTOR REGISTRY (GHG PROTOCOL / GOV / IPCC)
// ===========================================================================
const ACTIVITY_CATEGORIES = [
  {
    id: 'electricity',
    label: 'Purchased Electricity',
    scope: 'Scope 2',
    defaultUnit: 'kWh',
    units: ['kWh', 'MWh'],
  },
  {
    id: 'natural_gas',
    label: 'Natural Gas (Stationary)',
    scope: 'Scope 1',
    defaultUnit: 'm3',
    units: ['m3', 'therms', 'kWh'],
  },
  {
    id: 'diesel',
    label: 'Diesel Fuel (Generators/Fleet)',
    scope: 'Scope 1',
    defaultUnit: 'L',
    units: ['L', 'gal'],
  },
  {
    id: 'petrol',
    label: 'Petrol / Gasoline (Vehicles)',
    scope: 'Scope 1',
    defaultUnit: 'L',
    units: ['L', 'gal'],
  },
  {
    id: 'lpg',
    label: 'LPG (Stationary/Heating)',
    scope: 'Scope 1',
    defaultUnit: 'L',
    units: ['L', 'kg'],
  },
  {
    id: 'refrigerant',
    label: 'Refrigerant Leakage (R-410A)',
    scope: 'Scope 1',
    defaultUnit: 'kg',
    units: ['kg', 'lb'],
  },
  {
    id: 'business_air_travel',
    label: 'Business Air Travel (Short/Med)',
    scope: 'Scope 3',
    defaultUnit: 'km',
    units: ['km', 'mi'],
  },
  {
    id: 'employee_commuting',
    label: 'Employee Commuting (Car Avg)',
    scope: 'Scope 3',
    defaultUnit: 'km',
    units: ['km', 'mi'],
  },
  {
    id: 'waste_landfill',
    label: 'Waste to Landfill (Mixed)',
    scope: 'Scope 3',
    defaultUnit: 'kg',
    units: ['kg', 'tonne'],
  },
  {
    id: 'purchased_materials',
    label: 'Purchased Goods (Paper/Office)',
    scope: 'Scope 3',
    defaultUnit: 'kg',
    units: ['kg', 'tonne'],
  },
];

const EMISSION_FACTORS = [
  // Electricity — Regional (Level A)
  {
    id: 'US-EPA-EGRID-CAMX-2023',
    category: 'electricity',
    scope: 'Scope 2',
    country: 'United States',
    region: 'California',
    year: 2023,
    value: 0.225,
    unit: 'kWh',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level A',
    sourceOrg: 'US EPA eGRID',
    sourceTitle: 'eGRID2022/2023 Subregion CAMX',
    sourceUrl: 'https://www.epa.gov/egrid',
    datasetVersion: 'v2023.1',
  },
  {
    id: 'US-EPA-EGRID-NYUP-2023',
    category: 'electricity',
    scope: 'Scope 2',
    country: 'United States',
    region: 'New York',
    year: 2023,
    value: 0.125,
    unit: 'kWh',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level A',
    sourceOrg: 'US EPA eGRID',
    sourceTitle: 'eGRID2022/2023 Subregion NYUP',
    sourceUrl: 'https://www.epa.gov/egrid',
    datasetVersion: 'v2023.1',
  },
  {
    id: 'US-EPA-EGRID-ERCT-2023',
    category: 'electricity',
    scope: 'Scope 2',
    country: 'United States',
    region: 'Texas',
    year: 2023,
    value: 0.373,
    unit: 'kWh',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level A',
    sourceOrg: 'US EPA eGRID',
    sourceTitle: 'eGRID2022/2023 Subregion ERCT',
    sourceUrl: 'https://www.epa.gov/egrid',
    datasetVersion: 'v2023.1',
  },
  {
    id: 'AU-NGA-NSW-2023',
    category: 'electricity',
    scope: 'Scope 2',
    country: 'Australia',
    region: 'New South Wales',
    year: 2023,
    value: 0.68,
    unit: 'kWh',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level A',
    sourceOrg: 'Australian DCCEEW',
    sourceTitle: 'National Greenhouse Accounts Factors (NSW)',
    sourceUrl: 'https://www.dcceew.gov.au/',
    datasetVersion: 'NGA-2023',
  },
  {
    id: 'AU-NGA-VIC-2023',
    category: 'electricity',
    scope: 'Scope 2',
    country: 'Australia',
    region: 'Victoria',
    year: 2023,
    value: 0.79,
    unit: 'kWh',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level A',
    sourceOrg: 'Australian DCCEEW',
    sourceTitle: 'National Greenhouse Accounts Factors (VIC)',
    sourceUrl: 'https://www.dcceew.gov.au/',
    datasetVersion: 'NGA-2023',
  },
  {
    id: 'CA-NIR-ON-2023',
    category: 'electricity',
    scope: 'Scope 2',
    country: 'Canada',
    region: 'Ontario',
    year: 2023,
    value: 0.03,
    unit: 'kWh',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level A',
    sourceOrg: 'Environment Canada',
    sourceTitle: 'National Inventory Report (Ontario)',
    sourceUrl: 'https://www.canada.ca/',
    datasetVersion: 'NIR-2023',
  },
  {
    id: 'CA-NIR-BC-2023',
    category: 'electricity',
    scope: 'Scope 2',
    country: 'Canada',
    region: 'British Columbia',
    year: 2023,
    value: 0.015,
    unit: 'kWh',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level A',
    sourceOrg: 'Environment Canada',
    sourceTitle: 'National Inventory Report (BC)',
    sourceUrl: 'https://www.canada.ca/',
    datasetVersion: 'NIR-2023',
  },

  // Electricity — National (Level B)
  {
    id: 'US-EPA-NAT-2023',
    category: 'electricity',
    scope: 'Scope 2',
    country: 'United States',
    region: 'National Average',
    year: 2023,
    value: 0.386,
    unit: 'kWh',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level B',
    sourceOrg: 'US EPA',
    sourceTitle: 'US National Grid Average',
    sourceUrl: 'https://www.epa.gov/egrid',
    datasetVersion: 'v2023.1',
  },
  {
    id: 'UK-DESNZ-ELEC-2024',
    category: 'electricity',
    scope: 'Scope 2',
    country: 'United Kingdom',
    region: 'National Average',
    year: 2024,
    value: 0.207,
    unit: 'kWh',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level B',
    sourceOrg: 'UK DESNZ',
    sourceTitle: 'UK Gov GHG Conversion Factors (Electricity)',
    sourceUrl:
      'https://www.gov.uk/government/collections/government-conversion-factors-for-company-reporting',
    datasetVersion: 'DESNZ-2024',
  },
  {
    id: 'DE-UBA-ELEC-2023',
    category: 'electricity',
    scope: 'Scope 2',
    country: 'Germany',
    region: 'National Average',
    year: 2023,
    value: 0.38,
    unit: 'kWh',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level B',
    sourceOrg: 'Umweltbundesamt (UBA)',
    sourceTitle: 'German Electricity Mix CO2 Factor',
    sourceUrl: 'https://www.umweltbundesamt.de/',
    datasetVersion: 'UBA-2023',
  },
  {
    id: 'BD-DOE-GRID-2023',
    category: 'electricity',
    scope: 'Scope 2',
    country: 'Bangladesh',
    region: 'National Average',
    year: 2023,
    value: 0.62,
    unit: 'kWh',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level B',
    sourceOrg: 'Bangladesh Grid / IGES',
    sourceTitle: 'Bangladesh National Grid Emission Factor',
    sourceUrl: 'https://www.iges.or.jp/',
    datasetVersion: 'IGES-2023',
  },
  {
    id: 'IN-CEA-GRID-2023',
    category: 'electricity',
    scope: 'Scope 2',
    country: 'India',
    region: 'National Average',
    year: 2023,
    value: 0.716,
    unit: 'kWh',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level B',
    sourceOrg: 'CEA India',
    sourceTitle: 'CO2 Baseline Database for Indian Power Sector',
    sourceUrl: 'https://cea.nic.in/',
    datasetVersion: 'CEA-v19',
  },
  {
    id: 'AU-NGA-NAT-2023',
    category: 'electricity',
    scope: 'Scope 2',
    country: 'Australia',
    region: 'National Average',
    year: 2023,
    value: 0.65,
    unit: 'kWh',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level B',
    sourceOrg: 'Australian DCCEEW',
    sourceTitle: 'National Average Grid Factor',
    sourceUrl: 'https://www.dcceew.gov.au/',
    datasetVersion: 'NGA-2023',
  },
  {
    id: 'CA-NIR-NAT-2023',
    category: 'electricity',
    scope: 'Scope 2',
    country: 'Canada',
    region: 'National Average',
    year: 2023,
    value: 0.11,
    unit: 'kWh',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level B',
    sourceOrg: 'Environment Canada',
    sourceTitle: 'Canada National Grid Average',
    sourceUrl: 'https://www.canada.ca/',
    datasetVersion: 'NIR-2023',
  },

  // Electricity — Global Fallback (Level C)
  {
    id: 'GLOBAL-IEA-ELEC-2023',
    category: 'electricity',
    scope: 'Scope 2',
    country: 'Other / Global',
    region: 'International',
    year: 2023,
    value: 0.436,
    unit: 'kWh',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level C',
    sourceOrg: 'IEA / IPCC Estimate',
    sourceTitle: 'Global Average Electricity Grid Intensity',
    sourceUrl: 'https://www.iea.org/',
    datasetVersion: 'GLOBAL-2023',
  },

  // Fuels & Scope 1
  {
    id: 'UK-DESNZ-DIESEL-2024',
    category: 'diesel',
    scope: 'Scope 1',
    country: 'United Kingdom',
    region: 'National Average',
    year: 2024,
    value: 2.512,
    unit: 'L',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level B',
    sourceOrg: 'UK DESNZ',
    sourceTitle: 'Diesel (Average Biofuel Blend)',
    sourceUrl: 'https://www.gov.uk/',
    datasetVersion: 'DESNZ-2024',
  },
  {
    id: 'IPCC-DIESEL-2006',
    category: 'diesel',
    scope: 'Scope 1',
    country: 'Other / Global',
    region: 'International',
    year: 2023,
    value: 2.68,
    unit: 'L',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level C',
    sourceOrg: 'IPCC Guidelines',
    sourceTitle: 'Stationary/Mobile Diesel Default',
    sourceUrl: 'https://www.ipcc-nggip.iges.or.jp/',
    datasetVersion: 'IPCC-Default',
  },
  {
    id: 'US-EPA-GASOLINE-2024',
    category: 'petrol',
    scope: 'Scope 1',
    country: 'United States',
    region: 'National Average',
    year: 2024,
    value: 2.315,
    unit: 'L',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level B',
    sourceOrg: 'US EPA',
    sourceTitle: 'Motor Gasoline Combustion',
    sourceUrl: 'https://www.epa.gov/climateleadership',
    datasetVersion: 'EPA-2024',
  },
  {
    id: 'IPCC-PETROL-2006',
    category: 'petrol',
    scope: 'Scope 1',
    country: 'Other / Global',
    region: 'International',
    year: 2023,
    value: 2.31,
    unit: 'L',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level C',
    sourceOrg: 'IPCC Guidelines',
    sourceTitle: 'Motor Gasoline Default',
    sourceUrl: 'https://www.ipcc-nggip.iges.or.jp/',
    datasetVersion: 'IPCC-Default',
  },
  {
    id: 'IPCC-NATGAS-2006',
    category: 'natural_gas',
    scope: 'Scope 1',
    country: 'Other / Global',
    region: 'International',
    year: 2023,
    value: 2.02,
    unit: 'm3',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level C',
    sourceOrg: 'IPCC / EPA',
    sourceTitle: 'Natural Gas Stationary Combustion',
    sourceUrl: 'https://www.ipcc-nggip.iges.or.jp/',
    datasetVersion: 'IPCC-Default',
  },
  {
    id: 'IPCC-LPG-2006',
    category: 'lpg',
    scope: 'Scope 1',
    country: 'Other / Global',
    region: 'International',
    year: 2023,
    value: 1.557,
    unit: 'L',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level C',
    sourceOrg: 'IPCC Guidelines',
    sourceTitle: 'Liquefied Petroleum Gas (LPG)',
    sourceUrl: 'https://www.ipcc-nggip.iges.or.jp/',
    datasetVersion: 'IPCC-Default',
  },
  {
    id: 'IPCC-AR5-R410A',
    category: 'refrigerant',
    scope: 'Scope 1',
    country: 'Other / Global',
    region: 'International',
    year: 2023,
    value: 2088.0,
    unit: 'kg',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level C',
    sourceOrg: 'IPCC AR5',
    sourceTitle: 'R-410A Global Warming Potential (100-yr)',
    sourceUrl: 'https://www.ipcc.ch/',
    datasetVersion: 'AR5-GWP100',
  },

  // Scope 3 Selected Categories
  {
    id: 'UK-DESNZ-AIR-2024',
    category: 'business_air_travel',
    scope: 'Scope 3',
    country: 'Other / Global',
    region: 'International',
    year: 2024,
    value: 0.156,
    unit: 'km',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level C',
    sourceOrg: 'UK DESNZ / DEFRA',
    sourceTitle: 'Short/Medium-haul Economy Flight (excl. RF)',
    sourceUrl: 'https://www.gov.uk/',
    datasetVersion: 'DESNZ-2024',
  },
  {
    id: 'US-EPA-COMMUTE-2024',
    category: 'employee_commuting',
    scope: 'Scope 3',
    country: 'Other / Global',
    region: 'International',
    year: 2024,
    value: 0.171,
    unit: 'km',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level C',
    sourceOrg: 'US EPA / DESNZ',
    sourceTitle: 'Average Passenger Car Commute',
    sourceUrl: 'https://www.epa.gov/',
    datasetVersion: 'EPA-2024',
  },
  {
    id: 'UK-DESNZ-WASTE-2024',
    category: 'waste_landfill',
    scope: 'Scope 3',
    country: 'Other / Global',
    region: 'International',
    year: 2024,
    value: 0.467,
    unit: 'kg',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level C',
    sourceOrg: 'UK DESNZ',
    sourceTitle: 'Commercial & Industrial Waste to Landfill',
    sourceUrl: 'https://www.gov.uk/',
    datasetVersion: 'DESNZ-2024',
  },
  {
    id: 'DEFRA-PAPER-2024',
    category: 'purchased_materials',
    scope: 'Scope 3',
    country: 'Other / Global',
    region: 'International',
    year: 2024,
    value: 0.919,
    unit: 'kg',
    gwpBasis: 'IPCC AR5',
    coverageLevel: 'Level C',
    sourceOrg: 'UK DESNZ',
    sourceTitle: 'Primary Paper & Cardboard Material Use',
    sourceUrl: 'https://www.gov.uk/',
    datasetVersion: 'DESNZ-2024',
  },
];

// ===========================================================================
// 3. DETERMINISTIC CALCULATION ENGINE (PURE MATH, ZERO AI)
// ===========================================================================
const UNIT_CONVERSIONS = {
  kWh: { kWh: 1, MWh: 0.001 },
  MWh: { kWh: 1000, MWh: 1 },
  L: { L: 1, gal: 1 / 3.785411784 },
  gal: { L: 3.785411784, gal: 1 },
  m3: { m3: 1, therms: 0.353147, kWh: 10.55 },
  therms: { m3: 2.83168, therms: 1, kWh: 29.3071 },
  km: { km: 1, mi: 0.621371 },
  mi: { km: 1.609344, mi: 1 },
  kg: { kg: 1, tonne: 0.001, lb: 2.20462 },
  tonne: { kg: 1000, tonne: 1, lb: 2204.62 },
  lb: { kg: 0.45359237, tonne: 0.00045359237, lb: 1 },
};

function convertUnit(value, fromUnit, toUnit) {
  if (fromUnit === toUnit) return value;
  const table = UNIT_CONVERSIONS[fromUnit];
  if (!table || table[toUnit] === undefined) {
    throw new Error(
      `Incompatible units: cannot convert "${fromUnit}" to "${toUnit}".`
    );
  }
  return value * table[toUnit];
}

function selectBestEmissionFactor(category, country, region) {
  // 1. Level A: Exact Regional Match
  const regional = EMISSION_FACTORS.find(
    (f) =>
      f.category === category &&
      f.country === country &&
      f.region === region &&
      f.coverageLevel === 'Level A'
  );
  if (regional) {
    return { factor: regional, fallbackUsed: false, fallbackReason: null };
  }

  // 2. Level B: National Match
  const national = EMISSION_FACTORS.find(
    (f) =>
      f.category === category &&
      f.country === country &&
      f.coverageLevel === 'Level B'
  );
  if (national) {
    return {
      factor: national,
      fallbackUsed: region !== 'National Average',
      fallbackReason:
        region !== 'National Average'
          ? `No sub-national factor for ${region}; applied Level B National factor for ${country}.`
          : null,
    };
  }

  // 3. Level C: International / IPCC Default Fallback
  const globalFallback = EMISSION_FACTORS.find(
    (f) => f.category === category && f.coverageLevel === 'Level C'
  );
  if (globalFallback) {
    return {
      factor: globalFallback,
      fallbackUsed: true,
      fallbackReason: `No regional/national factor available for ${country}; transparently applied Level C International/IPCC default.`,
    };
  }

  throw new Error(
    `No verified emission factor found for category "${category}".`
  );
}

function calculateEmission({
  category,
  quantity,
  unit,
  country,
  region,
  marketBasedCustomFactor = null,
  facility = 'Primary Site',
  date = new Date().toISOString().slice(0, 10),
  dataQuality = 'Measured',
  locationSnapshot = null,
}) {
  const numQty = Number(quantity);
  if (isNaN(numQty) || numQty < 0) {
    throw new Error('Activity quantity must be a valid non-negative number.');
  }

  const { factor, fallbackUsed, fallbackReason } = selectBestEmissionFactor(
    category,
    country,
    region
  );
  const normalizedQty = convertUnit(numQty, unit, factor.unit);

  // Location-based kgCO2e & tCO2e
  const kgCO2e = normalizedQty * factor.value;
  const tCO2e = kgCO2e / 1000;

  // Scope 2 Market-Based separation (never silently merged)
  let marketBasedTco2e = tCO2e;
  let marketBasedNote =
    'Uses location-based grid factor (no supplier-specific instrument entered).';
  if (
    factor.scope === 'Scope 2' &&
    marketBasedCustomFactor !== null &&
    marketBasedCustomFactor !== ''
  ) {
    const customVal = Number(marketBasedCustomFactor);
    if (isNaN(customVal) || customVal < 0) {
      throw new Error(
        'Market-based custom factor must be a non-negative number.'
      );
    }
    marketBasedTco2e = (normalizedQty * customVal) / 1000;
    marketBasedNote = `Supplier-specific / renewable instrument applied (${customVal} kgCO2e/${factor.unit}).`;
  }

  return {
    id: `REC-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`,
    date,
    facility,
    category,
    scope: factor.scope,
    country,
    region,
    originalInput: numQty,
    inputUnit: unit,
    normalizedQuantity: Number(normalizedQty.toFixed(4)),
    factorUnit: factor.unit,
    factorId: factor.id,
    factorValue: factor.value,
    factorSource: `${factor.sourceOrg} — ${factor.sourceTitle}`,
    factorSourceUrl: factor.sourceUrl,
    datasetVersion: factor.datasetVersion,
    coverageLevel: factor.coverageLevel,
    gwpBasis: factor.gwpBasis,
    fallbackUsed,
    fallbackReason,
    dataQuality,
    kgCO2e: Number(kgCO2e.toFixed(3)),
    tCO2e: Number(tCO2e.toFixed(5)),
    marketBasedTco2e: Number(marketBasedTco2e.toFixed(5)),
    marketBasedNote,
    formula: `${normalizedQty.toFixed(2)} ${factor.unit} × ${
      factor.value
    } kgCO2e/${factor.unit} ÷ 1000`,
    calculatedAt: new Date().toISOString(),
    locationSnapshot,
  };
}

// ===========================================================================
// 4. INITIAL SEED DATA (STRICTLY SEPARATED BUSINESS VS PERSONAL)
// ===========================================================================
const INITIAL_BUSINESS_RECORDS = [
  calculateEmission({
    category: 'electricity',
    quantity: 14500,
    unit: 'kWh',
    country: 'Bangladesh',
    region: 'Dhaka Division',
    facility: 'Gazipur Manufacturing Plant',
    date: '2026-10-15',
    dataQuality: 'Measured',
  }),
  calculateEmission({
    category: 'diesel',
    quantity: 1200,
    unit: 'L',
    country: 'Bangladesh',
    region: 'Dhaka Division',
    facility: 'Gazipur Backup Generators',
    date: '2026-10-20',
    dataQuality: 'Measured',
  }),
  calculateEmission({
    category: 'electricity',
    quantity: 8200,
    unit: 'kWh',
    country: 'United States',
    region: 'California',
    marketBasedCustomFactor: 0.05,
    facility: 'San Francisco HQ',
    date: '2026-11-05',
    dataQuality: 'Supplier-Specific',
  }),
  calculateEmission({
    category: 'business_air_travel',
    quantity: 9400,
    unit: 'km',
    country: 'United Kingdom',
    region: 'England',
    facility: 'London Commercial Office',
    date: '2026-11-18',
    dataQuality: 'User-Entered',
  }),
  calculateEmission({
    category: 'waste_landfill',
    quantity: 1850,
    unit: 'kg',
    country: 'Germany',
    region: 'Berlin',
    facility: 'Berlin Logistics Hub',
    date: '2026-12-01',
    dataQuality: 'Estimated',
  }),
];

const INITIAL_PERSONAL_RECORDS = [
  calculateEmission({
    category: 'electricity',
    quantity: 340,
    unit: 'kWh',
    country: 'Bangladesh',
    region: 'Dhaka Division',
    facility: 'Home Apartment',
    date: '2026-11-10',
    dataQuality: 'Measured',
  }),
  calculateEmission({
    category: 'employee_commuting',
    quantity: 420,
    unit: 'km',
    country: 'Bangladesh',
    region: 'Dhaka Division',
    facility: 'Daily Commute',
    date: '2026-11-28',
    dataQuality: 'Estimated',
  }),
  calculateEmission({
    category: 'business_air_travel',
    quantity: 2600,
    unit: 'km',
    country: 'Other / Global',
    region: 'International',
    facility: 'Personal Regional Flight',
    date: '2026-12-04',
    dataQuality: 'User-Entered',
  }),
];

// ===========================================================================
// 5. REUSABLE UI COMPONENTS
// ===========================================================================
const EcoMetricLogo = ({ compact = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#064E3B] to-[#0D9488] flex items-center justify-center shadow-sm">
      <svg viewBox="0 0 32 32" className="w-5 h-5 text-white" fill="none">
        <path
          d="M7 22C7 13 14 7 24 6C24 16 19 23 10 24"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7 25L17 15"
          stroke="#99F6E4"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="21" cy="11" r="2" fill="#CCFBF1" />
      </svg>
    </div>
    {!compact && (
      <div>
        <div className="text-base font-extrabold tracking-tight text-slate-900 leading-none">
          EcoMetric <span className="text-[#0D9488]">AI</span>
        </div>
        <div className="text-[10px] font-medium text-slate-500 tracking-wide mt-0.5">
          Measure. Analyze. Reduce.
        </div>
      </div>
    )}
  </div>
);

const CoverageBadge = ({ level }) => {
  const styles = {
    'Level A': 'bg-emerald-50 text-emerald-800 border-emerald-200',
    'Level B': 'bg-teal-50 text-teal-800 border-teal-200',
    'Level C': 'bg-amber-50 text-amber-800 border-amber-200',
  };
  const labels = {
    'Level A': 'Level A · Regional Grid',
    'Level B': 'Level B · National',
    'Level C': "Level C · Int'l Estimate",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
        styles[level] || styles['Level C']
      }`}
    >
      {labels[level] || level}
    </span>
  );
};

// ===========================================================================
// 6. MAIN APPLICATION COMPONENT
// ===========================================================================
export default function App() {
  // Navigation & App View
  const [view, setView] = useState('landing'); // 'landing' | 'onboarding' | 'app'
  const [workspace, setWorkspace] = useState('business'); // 'business' | 'personal'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scope2Method, setScope2Method] = useState('location'); // 'location' | 'market'
  const [solarShiftPct, setSolarShiftPct] = useState(40);
  // Organization & Personal Profiles (Strictly separated)
  const [orgProfile, setOrgProfile] = useState({
    name: 'Global Sustainable Manufacturing Ltd.',
    industry: 'Manufacturing & Operations',
    reportingPeriod: 'FY 2026',
    boundary: 'Operational Control',
  });
  const [personalProfile, setPersonalProfile] = useState({
    name: 'Individual Sustainability Tracker',
    householdSize: 2,
    preferredUnits: 'Metric',
  });

  // Records State (Strictly separated)
  const [businessRecords, setBusinessRecords] = useState(
    INITIAL_BUSINESS_RECORDS
  );
  const [personalRecords, setPersonalRecords] = useState(
    INITIAL_PERSONAL_RECORDS
  );

  // Global Location & Live NASA POWER State
  const [selectedLocation, setSelectedLocation] = useState(GLOBAL_PRESETS[0]);
  const [locationQuery, setLocationQuery] = useState('');
  const [geocodeResults, setGeocodeResults] = useState([]);
  const [geocodeLoading, setGeocodeLoading] = useState(false);
  const [geocodeError, setGeocodeError] = useState(null);
  const [manualLat, setManualLat] = useState(String(GLOBAL_PRESETS[0].lat));
  const [manualLon, setManualLon] = useState(String(GLOBAL_PRESETS[0].lon));

  const [nasaData, setNasaData] = useState(null);
  const [nasaLoading, setNasaLoading] = useState(false);
  const [nasaError, setNasaError] = useState(null);

  // Toast Notification
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3800);
  };

  // Activity Form State
  const [formState, setFormState] = useState({
    category: 'electricity',
    quantity: '1500',
    unit: 'kWh',
    country: 'Bangladesh',
    region: 'Dhaka Division',
    facility: 'Primary Facility',
    date: new Date().toISOString().slice(0, 10),
    dataQuality: 'Measured',
    marketBasedCustomFactor: '',
  });

  // CSV Import State
  const [csvText, setCsvText] = useState('');
  const [csvPreview, setCsvPreview] = useState([]);
  const [csvErrors, setCsvErrors] = useState([]);

  // Factor Registry Filter State
  const [factorSearch, setFactorSearch] = useState('');
  const [factorTierFilter, setFactorTierFilter] = useState('ALL');

  // Automated Test Suite State
  const [testResults, setTestResults] = useState([]);

  // -------------------------------------------------------------------------
  // LIVE NASA POWER CLIMATOLOGY FETCH (OPEN ACCESS, NO API KEY)
  // -------------------------------------------------------------------------
  const fetchNasaPowerData = async (lat, lon) => {
    const numLat = Number(lat);
    const numLon = Number(lon);
    if (
      isNaN(numLat) ||
      isNaN(numLon) ||
      numLat < -90 ||
      numLat > 90 ||
      numLon < -180 ||
      numLon > 180
    ) {
      setNasaError(
        'Invalid coordinates. Latitude must be -90 to 90 and Longitude -180 to 180.'
      );
      setNasaData(null);
      return;
    }

    setNasaLoading(true);
    setNasaError(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    const url = `https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=T2M,ALLSKY_SFC_SW_DWN,RH2M,WS10M,PRECTOTCORR&community=RE&longitude=${numLon.toFixed(
      4
    )}&latitude=${numLat.toFixed(4)}&format=JSON`;

    try {
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (!response.ok) {
        throw new Error(`NASA POWER API returned HTTP ${response.status}`);
      }
      const json = await response.json();
      const params = json?.properties?.parameter;
      if (!params || !params.T2M || !params.ALLSKY_SFC_SW_DWN) {
        throw new Error('Unexpected response structure from NASA POWER API.');
      }

      const cleanVal = (v) => (typeof v === 'number' && v > -900 ? v : 0);

      const monthly = NASA_MONTH_KEYS.map((m) => ({
        month: m,
        solar: Number(cleanVal(params.ALLSKY_SFC_SW_DWN[m]).toFixed(2)),
        temp: Number(cleanVal(params.T2M[m]).toFixed(1)),
        humidity: Number(cleanVal(params.RH2M?.[m]).toFixed(1)),
        wind: Number(cleanVal(params.WS10M?.[m]).toFixed(2)),
        precip: Number(cleanVal(params.PRECTOTCORR?.[m]).toFixed(2)),
      }));

      setNasaData({
        annualSolar: Number(cleanVal(params.ALLSKY_SFC_SW_DWN.ANN).toFixed(2)),
        annualTemp: Number(cleanVal(params.T2M.ANN).toFixed(1)),
        annualHumidity: Number(cleanVal(params.RH2M?.ANN).toFixed(1)),
        annualWind: Number(cleanVal(params.WS10M?.ANN).toFixed(2)),
        annualPrecip: Number(cleanVal(params.PRECTOTCORR?.ANN).toFixed(2)),
        monthly,
        fetchedAt: new Date().toISOString(),
        coords: { lat: numLat, lon: numLon },
        source: json?.header?.title || 'NASA POWER Climatology (RE Community)',
      });
    } catch (err) {
      clearTimeout(timeoutId);
      setNasaData(null);
      if (err.name === 'AbortError') {
        setNasaError(
          'Request to NASA POWER API timed out (12s). Please retry.'
        );
      } else {
        setNasaError(
          err.message || 'Unable to reach NASA POWER API from this browser.'
        );
      }
    } finally {
      setNasaLoading(false);
    }
  };

  useEffect(() => {
    fetchNasaPowerData(selectedLocation.lat, selectedLocation.lon);
    const mappedCountry = mapCountryToSupported(selectedLocation.country);
    const mappedRegion = mapRegionToSupported(
      mappedCountry,
      selectedLocation.region
    );
    setFormState((prev) => ({
      ...prev,
      country: mappedCountry,
      region: mappedRegion,
    }));
  }, [selectedLocation.lat, selectedLocation.lon]);

  // -------------------------------------------------------------------------
  // OPENSTREETMAP NOMINATIM GLOBAL GEOCODING
  // -------------------------------------------------------------------------
  const handleGeocodeSearch = async (e) => {
    if (e) e.preventDefault();
    if (!locationQuery.trim()) return;
    setGeocodeLoading(true);
    setGeocodeError(null);
    setGeocodeResults([]);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(
        locationQuery.trim()
      )}`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (!res.ok)
        throw new Error(`Geocoding service returned HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        setGeocodeError(
          'No matching global locations found. Try another city or enter coordinates manually.'
        );
      } else {
        setGeocodeResults(data);
      }
    } catch (err) {
      clearTimeout(timeoutId);
      setGeocodeError(
        err.name === 'AbortError' ? 'Location search timed out.' : err.message
      );
    } finally {
      setGeocodeLoading(false);
    }
  };

  const applyGeocodedLocation = (item) => {
    const rawCountry = item.address?.country || 'Other / Global';
    const rawState =
      item.address?.state ||
      item.address?.province ||
      item.address?.region ||
      '';
    const mappedCountry = mapCountryToSupported(rawCountry);
    const mappedRegion = mapRegionToSupported(mappedCountry, rawState);
    const lat = Number(parseFloat(item.lat).toFixed(4));
    const lon = Number(parseFloat(item.lon).toFixed(4));
    const loc = {
      label: item.display_name.split(',').slice(0, 2).join(', '),
      country: mappedCountry,
      region: mappedRegion,
      lat,
      lon,
    };
    setSelectedLocation(loc);
    setManualLat(String(lat));
    setManualLon(String(lon));
    setGeocodeResults([]);
    showToast(`Selected ${loc.label} (${lat}, ${lon}) — fetching NASA data...`);
  };

  const applyManualCoordinates = () => {
    const lat = parseFloat(manualLat);
    const lon = parseFloat(manualLon);
    if (
      isNaN(lat) ||
      isNaN(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      showToast('Enter valid Lat (-90 to 90) and Lon (-180 to 180).', 'error');
      return;
    }
    const loc = {
      label: `Custom (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
      country: selectedLocation.country,
      region: selectedLocation.region,
      lat,
      lon,
    };
    setSelectedLocation(loc);
    showToast(`Updated coordinates to ${lat.toFixed(3)}, ${lon.toFixed(3)}`);
  };

  // Contextual Climate Intelligence (Separate from deterministic GHG factors)
  const climateIntelligence = useMemo(() => {
    if (!nasaData) return null;
    const solar = nasaData.annualSolar;
    const temp = nasaData.annualTemp;
    let solarRating = 'Moderate';
    const estKwhPerKwYear = Math.round(solar * 365 * 0.78);
    if (solar >= 5.0) solarRating = 'Very High';
    else if (solar >= 4.2) solarRating = 'High';
    else if (solar < 3.2) solarRating = 'Low-Moderate';

    let hvacLoad = 'Balanced Climate';
    if (temp >= 25) hvacLoad = 'High Cooling Demand';
    else if (temp >= 19) hvacLoad = 'Moderate Cooling Demand';
    else if (temp <= 10) hvacLoad = 'High Heating Demand';
    else if (temp <= 15) hvacLoad = 'Moderate Heating Demand';

    return { solarRating, estKwhPerKwYear, hvacLoad };
  }, [nasaData]);

  // Active Workspace Records & Metrics (Strict Isolation)
  const activeRecords =
    workspace === 'business' ? businessRecords : personalRecords;
  const setActiveRecords =
    workspace === 'business' ? setBusinessRecords : setPersonalRecords;

  const metrics = useMemo(() => {
    let scope1 = 0;
    let scope2Loc = 0;
    let scope2Mkt = 0;
    let scope3 = 0;
    let fallbackCount = 0;
    const byCategory = {};
    const byMonth = {};
    const byFacility = {};

    activeRecords.forEach((r) => {
      if (r.fallbackUsed) fallbackCount += 1;
      const val =
        r.scope === 'Scope 2' && scope2Method === 'market'
          ? r.marketBasedTco2e
          : r.tCO2e;
      if (r.scope === 'Scope 1') scope1 += r.tCO2e;
      if (r.scope === 'Scope 2') {
        scope2Loc += r.tCO2e;
        scope2Mkt += r.marketBasedTco2e;
      }
      if (r.scope === 'Scope 3') scope3 += r.tCO2e;
      byCategory[r.category] = (byCategory[r.category] || 0) + val;
      const monthKey = (r.date || '2026-01').slice(0, 7);
      byMonth[monthKey] = (byMonth[monthKey] || 0) + val;
      byFacility[r.facility] = (byFacility[r.facility] || 0) + val;
    });

    const activeScope2 = scope2Method === 'market' ? scope2Mkt : scope2Loc;
    const total = scope1 + activeScope2 + scope3;

    const scopeChartData = [
      { name: 'Scope 1', value: Number(scope1.toFixed(3)), color: '#064E3B' },
      {
        name: 'Scope 2',
        value: Number(activeScope2.toFixed(3)),
        color: '#0D9488',
      },
      { name: 'Scope 3', value: Number(scope3.toFixed(3)), color: '#64748B' },
    ].filter((d) => d.value > 0);

    const categoryChartData = Object.entries(byCategory)
      .map(([cat, val]) => {
        const meta = ACTIVITY_CATEGORIES.find((c) => c.id === cat);
        return {
          name: meta ? meta.label.split(' (')[0] : cat,
          tCO2e: Number(val.toFixed(3)),
        };
      })
      .sort((a, b) => b.tCO2e - a.tCO2e);

    const monthlyTrendData = Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, val]) => ({ month, tCO2e: Number(val.toFixed(3)) }));

    const facilityChartData = Object.entries(byFacility)
      .map(([facility, val]) => ({ facility, tCO2e: Number(val.toFixed(3)) }))
      .sort((a, b) => b.tCO2e - a.tCO2e);

    return {
      total,
      scope1,
      scope2: activeScope2,
      scope2Loc,
      scope2Mkt,
      scope3,
      fallbackCount,
      scopeChartData,
      categoryChartData,
      monthlyTrendData,
      facilityChartData,
    };
  }, [activeRecords, scope2Method]);

  // Pre-calculation matched emission factor preview
  const matchedFactorPreview = useMemo(() => {
    try {
      return selectBestEmissionFactor(
        formState.category,
        formState.country,
        formState.region
      );
    } catch {
      return null;
    }
  }, [formState.category, formState.country, formState.region]);

  // -------------------------------------------------------------------------
  // RECORD ACTIONS (ADD / DELETE)
  // -------------------------------------------------------------------------
  const handleAddRecord = (e) => {
    e.preventDefault();
    try {
      const record = calculateEmission({
        category: formState.category,
        quantity: formState.quantity,
        unit: formState.unit,
        country: formState.country,
        region: formState.region,
        facility:
          formState.facility ||
          (workspace === 'business' ? 'Primary Facility' : 'Home'),
        date: formState.date,
        dataQuality: formState.dataQuality,
        marketBasedCustomFactor:
          formState.category === 'electricity'
            ? formState.marketBasedCustomFactor
            : null,
        locationSnapshot: {
          label: selectedLocation.label,
          lat: selectedLocation.lat,
          lon: selectedLocation.lon,
          nasaSolar: nasaData?.annualSolar ?? null,
          nasaTemp: nasaData?.annualTemp ?? null,
        },
      });
      setActiveRecords((prev) => [record, ...prev]);
      showToast(
        `Saved: ${record.tCO2e.toFixed(3)} tCO2e (${record.coverageLevel})`
      );
      setActiveTab('dashboard');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteRecord = (id) => {
    setActiveRecords((prev) => prev.filter((r) => r.id !== id));
    showToast('Record removed.');
  };

  // -------------------------------------------------------------------------
  // CSV IMPORT & EXPORT HANDLERS
  // -------------------------------------------------------------------------
  const downloadCsvTemplate = () => {
    const header =
      'date,facility,category,quantity,unit,country,region,dataQuality\n';
    const sample =
      '2026-12-10,Dhaka Office,electricity,5000,kWh,Bangladesh,Dhaka Division,Measured\n2026-12-12,Fleet Van,diesel,300,L,United Kingdom,England,Measured\n';
    const blob = new Blob([header + sample], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ecometric_import_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const parseCsvPreview = () => {
    const lines = csvText.trim().split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) {
      setCsvErrors([
        'CSV must include a header row and at least one data row.',
      ]);
      setCsvPreview([]);
      return;
    }
    const headers = lines[0].split(',').map((h) => h.trim());
    const required = [
      'date',
      'facility',
      'category',
      'quantity',
      'unit',
      'country',
      'region',
    ];
    const missing = required.filter((r) => !headers.includes(r));
    if (missing.length > 0) {
      setCsvErrors([`Missing required columns: ${missing.join(', ')}`]);
      setCsvPreview([]);
      return;
    }

    const preview = [];
    const errors = [];
    const seenKeys = new Set(
      activeRecords.map(
        (r) => `${r.date}|${r.facility}|${r.category}|${r.originalInput}`
      )
    );

    lines.slice(1).forEach((line, idx) => {
      const cols = line.split(',').map((c) => c.trim());
      const row = {};
      headers.forEach((h, i) => {
        row[h] = cols[i] || '';
      });
      const dupKey = `${row.date}|${row.facility}|${row.category}|${Number(
        row.quantity
      )}`;
      if (seenKeys.has(dupKey)) {
        errors.push(
          `Row ${idx + 2}: Duplicate record detected (${row.facility} · ${
            row.category
          } · ${row.date}).`
        );
        return;
      }
      try {
        const calc = calculateEmission({
          category: row.category,
          quantity: row.quantity,
          unit: row.unit,
          country: row.country,
          region: row.region,
          facility: row.facility,
          date: row.date,
          dataQuality: row.dataQuality || 'User-Entered',
        });
        seenKeys.add(dupKey);
        preview.push(calc);
      } catch (err) {
        errors.push(`Row ${idx + 2}: ${err.message}`);
      }
    });

    setCsvPreview(preview);
    setCsvErrors(errors);
  };

  const commitCsvImport = () => {
    if (csvPreview.length === 0) return;
    setActiveRecords((prev) => [...csvPreview, ...prev]);
    showToast(`Imported ${csvPreview.length} validated record(s).`);
    setCsvText('');
    setCsvPreview([]);
    setCsvErrors([]);
    setActiveTab('dashboard');
  };

  const exportReportCsv = () => {
    const headers = [
      'ID',
      'Date',
      'Workspace',
      'Facility',
      'Scope',
      'Category',
      'Input_Qty',
      'Input_Unit',
      'Normalized_Qty',
      'Factor_Unit',
      'Factor_ID',
      'Factor_Value',
      'Coverage_Level',
      'Location_tCO2e',
      'Market_tCO2e',
      'Data_Quality',
      'Factor_Source',
      'Dataset_Version',
    ];
    const rows = activeRecords.map((r) =>
      [
        r.id,
        r.date,
        workspace,
        `"${r.facility}"`,
        r.scope,
        r.category,
        r.originalInput,
        r.inputUnit,
        r.normalizedQuantity,
        r.factorUnit,
        r.factorId,
        r.factorValue,
        r.coverageLevel,
        r.tCO2e,
        r.marketBasedTco2e,
        r.dataQuality,
        `"${r.factorSource}"`,
        r.datasetVersion,
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecometric_${workspace}_report_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported full provenance CSV report.');
  };

  // -------------------------------------------------------------------------
  // AUTOMATED DETERMINISTIC ENGINE TEST SUITE (9 TESTS)
  // -------------------------------------------------------------------------
  const runAutomatedTests = () => {
    const results = [];
    const assertTest = (name, fn) => {
      try {
        const detail = fn();
        results.push({ name, passed: true, detail });
      } catch (err) {
        results.push({ name, passed: false, detail: err.message });
      }
    };

    assertTest('1. Known Electricity Calculation (California CAMX)', () => {
      const r = calculateEmission({
        category: 'electricity',
        quantity: 1000,
        unit: 'kWh',
        country: 'United States',
        region: 'California',
      });
      if (Math.abs(r.tCO2e - 0.225) > 0.0001)
        throw new Error(`Expected 0.225 tCO2e, got ${r.tCO2e}`);
      return `1000 kWh × 0.225 = ${r.tCO2e} tCO2e (Level A)`;
    });

    assertTest('2. Known Fuel Combustion (UK Diesel)', () => {
      const r = calculateEmission({
        category: 'diesel',
        quantity: 100,
        unit: 'L',
        country: 'United Kingdom',
        region: 'England',
      });
      if (Math.abs(r.tCO2e - 0.2512) > 0.0001)
        throw new Error(`Expected 0.2512 tCO2e, got ${r.tCO2e}`);
      return `100 L × 2.512 = ${r.tCO2e} tCO2e (Level B)`;
    });

    assertTest('3. Distance-Based Transport (Air Travel)', () => {
      const r = calculateEmission({
        category: 'business_air_travel',
        quantity: 1000,
        unit: 'km',
        country: 'Germany',
        region: 'Berlin',
      });
      if (Math.abs(r.tCO2e - 0.156) > 0.0001)
        throw new Error(`Expected 0.156 tCO2e, got ${r.tCO2e}`);
      return `1000 km × 0.156 = ${r.tCO2e} tCO2e`;
    });

    assertTest('4. Unit Conversion Equivalence (1 MWh === 1000 kWh)', () => {
      const r1 = calculateEmission({
        category: 'electricity',
        quantity: 1,
        unit: 'MWh',
        country: 'United States',
        region: 'New York',
      });
      const r2 = calculateEmission({
        category: 'electricity',
        quantity: 1000,
        unit: 'kWh',
        country: 'United States',
        region: 'New York',
      });
      if (r1.tCO2e !== r2.tCO2e)
        throw new Error(`Mismatch: ${r1.tCO2e} vs ${r2.tCO2e}`);
      return `1 MWh (${r1.tCO2e} tCO2e) === 1000 kWh (${r2.tCO2e} tCO2e)`;
    });

    assertTest('5. Missing Regional Factor Transparent Fallback', () => {
      const r = calculateEmission({
        category: 'electricity',
        quantity: 500,
        unit: 'kWh',
        country: 'Other / Global',
        region: 'International',
      });
      if (!r.fallbackUsed || r.coverageLevel !== 'Level C')
        throw new Error('Expected Level C fallback flag.');
      return `Flagged fallbackUsed=true, coverage=${r.coverageLevel}`;
    });

    assertTest('6. Mismatched Unit Rejection (kWh for Diesel)', () => {
      let threw = false;
      try {
        calculateEmission({
          category: 'diesel',
          quantity: 100,
          unit: 'kWh',
          country: 'United Kingdom',
          region: 'England',
        });
      } catch {
        threw = true;
      }
      if (!threw) throw new Error('Engine failed to reject incompatible unit.');
      return 'Properly rejected incompatible unit conversion (kWh -> L).';
    });

    assertTest('7. Scope 2 Location-Based vs Market-Based Separation', () => {
      const r = calculateEmission({
        category: 'electricity',
        quantity: 1000,
        unit: 'kWh',
        country: 'Australia',
        region: 'New South Wales',
        marketBasedCustomFactor: 0.0,
      });
      if (r.tCO2e !== 0.68 || r.marketBasedTco2e !== 0)
        throw new Error('Location and market totals were not kept separate.');
      return `Location=${r.tCO2e} tCO2e, Market=${r.marketBasedTco2e} tCO2e`;
    });

    assertTest('8. Historical Factor Provenance Preservation', () => {
      const r = calculateEmission({
        category: 'electricity',
        quantity: 100,
        unit: 'kWh',
        country: 'Bangladesh',
        region: 'Dhaka Division',
      });
      if (!r.factorId || !r.datasetVersion || !r.calculatedAt)
        throw new Error('Missing provenance fields.');
      return `Preserved ${r.factorId} (${
        r.datasetVersion
      }) at ${r.calculatedAt.slice(0, 19)}`;
    });

    assertTest('9. Personal vs Business Inventory Isolation', () => {
      const bizIds = new Set(businessRecords.map((r) => r.id));
      const overlap = personalRecords.some((r) => bizIds.has(r.id));
      if (overlap)
        throw new Error(
          'Detected shared record ID across Business and Personal stores.'
        );
      return `Strictly isolated (${businessRecords.length} Business vs ${personalRecords.length} Personal records).`;
    });

    setTestResults(results);
    showToast(
      `Executed ${results.length} tests: ${
        results.filter((r) => r.passed).length
      } passed.`
    );
  };

  // -------------------------------------------------------------------------
  // RULE-BASED GROUNDED ADVISOR (ECOMÉTRIC INTELLIGENCE)
  // -------------------------------------------------------------------------
  const advisorInsights = useMemo(() => {
    const insights = [];
    if (metrics.categoryChartData.length > 0) {
      const top = metrics.categoryChartData[0];
      const pct =
        metrics.total > 0
          ? ((top.tCO2e / metrics.total) * 100).toFixed(1)
          : '0';
      insights.push({
        title: `Primary Emission Hotspot: ${top.name}`,
        severity: 'high',
        body: `${top.name} accounts for ${top.tCO2e.toFixed(
          3
        )} tCO2e (${pct}% of your current ${workspace} inventory). Prioritizing efficiency or clean-energy substitution here yields the highest abatement impact.`,
      });
    }

    if (nasaData && climateIntelligence) {
      insights.push({
        title: `NASA Regional Solar & Climate Insight (${selectedLocation.label})`,
        severity: 'info',
        body: `Live NASA POWER climatology reports ${
          nasaData.annualSolar
        } kWh/m²/day annual solar irradiance (${
          climateIntelligence.solarRating
        } potential, ~${climateIntelligence.estKwhPerKwYear.toLocaleString()} kWh/kWp/yr est. PV yield) and ${
          nasaData.annualTemp
        }°C mean temperature (${climateIntelligence.hvacLoad}).`,
      });
    }

    if (metrics.fallbackCount > 0) {
      insights.push({
        title: `Data Quality Opportunity (${
          metrics.fallbackCount
        } Fallback Factor${metrics.fallbackCount > 1 ? 's' : ''})`,
        severity: 'warning',
        body: `${metrics.fallbackCount} record(s) currently rely on Level B/C fallback emission factors. Collecting supplier-specific utility invoices or regional grid factors will improve inventory precision.`,
      });
    }

    if (workspace === 'business' && metrics.scope2Loc !== metrics.scope2Mkt) {
      insights.push({
        title: 'Scope 2 Dual Reporting Active',
        severity: 'info',
        body: `Location-based Scope 2 is ${metrics.scope2Loc.toFixed(
          3
        )} tCO2e vs. Market-based Scope 2 of ${metrics.scope2Mkt.toFixed(
          3
        )} tCO2e. Per GHG Protocol Scope 2 Guidance, report both figures side-by-side without merging.`,
      });
    }

    return insights;
  }, [metrics, nasaData, climateIntelligence, selectedLocation, workspace]);

  // Filtered Factors for Registry Tab
  const filteredFactors = useMemo(() => {
    return EMISSION_FACTORS.filter((f) => {
      const matchesTier =
        factorTierFilter === 'ALL' || f.coverageLevel === factorTierFilter;
      const q = factorSearch.toLowerCase();
      const matchesText =
        !q ||
        f.id.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q) ||
        f.country.toLowerCase().includes(q) ||
        f.region.toLowerCase().includes(q) ||
        f.sourceOrg.toLowerCase().includes(q);
      return matchesTier && matchesText;
    });
  }, [factorSearch, factorTierFilter]);

  // -------------------------------------------------------------------------
  // RENDER: PUBLIC LANDING PAGE
  // -------------------------------------------------------------------------
  if (view === 'landing') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans">
        {/* Public Navbar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <EcoMetricLogo />
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
              <a href="#features" className="hover:text-[#064E3B] transition">
                Solutions
              </a>
              <a
                href="#how-it-works"
                className="hover:text-[#064E3B] transition"
              >
                How It Works
              </a>
              <a
                href="#methodology"
                className="hover:text-[#064E3B] transition"
              >
                Methodology
              </a>
              <a
                href="#free-access"
                className="text-[#064E3B] font-semibold hover:text-[#047857] transition flex items-center gap-1.5"
              >
                Free Access{' '}
                <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded-full bg-emerald-100 text-emerald-800">
                  Free
                </span>
              </a>
            </nav>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setView('onboarding')}
                className="text-sm font-semibold text-slate-700 hover:text-[#064E3B] px-3 py-2 transition"
              >
                Sign Up
              </button>
              <button
                onClick={() => setView('app')}
                className="px-4 py-2 bg-[#064E3B] hover:bg-[#047857] text-white text-sm font-semibold rounded-xl shadow-sm transition"
              >
                Launch Platform
              </button>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative overflow-hidden bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold mb-6">
                <Satellite className="w-3.5 h-3.5 text-[#0D9488]" />
                GHG Protocol Engine · Live NASA POWER Satellite Intelligence
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                Understand Your Carbon Footprint. Build a More Sustainable
                Future.
              </h1>
              <p className="text-lg text-slate-600 mt-5 leading-relaxed max-w-2xl">
                Measure emissions, discover environmental hotspots, and make
                smarter sustainability decisions with transparent, data-driven
                carbon intelligence tailored to any country or city worldwide.
              </p>
              <div className="flex flex-wrap gap-3 mt-8">
                <button
                  onClick={() => setView('onboarding')}
                  className="px-6 py-3.5 bg-[#064E3B] hover:bg-[#047857] text-white font-semibold rounded-xl shadow-sm flex items-center gap-2 transition"
                >
                  Start Measuring <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setView('app')}
                  className="px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-semibold rounded-xl border border-slate-300 transition"
                >
                  Explore the Platform
                </button>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 font-medium">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />{' '}
                  Deterministic Math (No AI Guessing)
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Level
                  A/B/C Factor Disclosure
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Isolated
                  Business & Personal Accounts
                </span>
              </div>
            </div>

            {/* Right Visual Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-teal-300 font-semibold">
                      Live Carbon Intelligence Preview
                    </div>
                    <div className="text-sm font-bold mt-0.5">
                      {orgProfile.name}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold border border-emerald-500/30">
                    FY 2026
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700/60">
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">
                      Scope 1
                    </div>
                    <div className="text-lg font-extrabold text-white mt-1">
                      {metrics.scope1.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-slate-400">tCO2e</div>
                  </div>
                  <div className="bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700/60">
                    <div className="text-[10px] text-teal-300 uppercase font-semibold">
                      Scope 2
                    </div>
                    <div className="text-lg font-extrabold text-teal-300 mt-1">
                      {metrics.scope2Loc.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      tCO2e (Loc)
                    </div>
                  </div>
                  <div className="bg-slate-800/80 p-3.5 rounded-2xl border border-slate-700/60">
                    <div className="text-[10px] text-slate-400 uppercase font-semibold">
                      Scope 3
                    </div>
                    <div className="text-lg font-extrabold text-white mt-1">
                      {metrics.scope3.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-slate-400">tCO2e</div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-[#064E3B]/80 to-[#0D9488]/60 p-4 rounded-2xl border border-teal-500/30">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold flex items-center gap-1.5 text-teal-100">
                      <Satellite className="w-4 h-4" /> NASA POWER (
                      {selectedLocation.label})
                    </span>
                    <span className="font-mono text-[11px] text-teal-200">
                      {selectedLocation.lat.toFixed(2)},{' '}
                      {selectedLocation.lon.toFixed(2)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-3 text-xs">
                    <div>
                      <div className="text-[10px] text-teal-200">
                        Annual Solar Irradiance
                      </div>
                      <div className="font-bold text-white">
                        {nasaData
                          ? `${nasaData.annualSolar} kWh/m²/day`
                          : 'Syncing...'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-teal-200">
                        Mean Surface Temp
                      </div>
                      <div className="font-bold text-white">
                        {nasaData ? `${nasaData.annualTemp} °C` : 'Syncing...'}
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setView('app')}
                  className="w-full py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  Open Interactive Workspace{' '}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Solutions: Business vs Personal */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900">
              Two Dedicated Experiences. One Global Platform.
            </h2>
            <p className="text-sm text-slate-600 mt-3">
              Personal footprints and official organizational GHG inventories
              remain strictly isolated so corporate reporting stays audit-ready.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-300 transition">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#064E3B] flex items-center justify-center mb-4">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                EcoMetric Business
              </h3>
              <p className="text-sm text-slate-600 mt-2">
                Built for factories, corporate offices, universities, NGOs, and
                logistics teams tracking organizational inventories.
              </p>
              <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" /> Scope 1
                  stationary fuels, fleet, generators & refrigerants
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" /> Separate
                  Location-Based & Market-Based Scope 2 reporting
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" /> Selected Scope
                  3 categories, bulk CSV import & PDF/CSV reports
                </li>
              </ul>
              <button
                onClick={() => {
                  setWorkspace('business');
                  setView('app');
                }}
                className="mt-6 text-xs font-bold text-[#064E3B] hover:underline flex items-center gap-1"
              >
                Explore Business Dashboard{' '}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-sm hover:border-teal-300 transition">
              <div className="w-11 h-11 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center mb-4">
                <User className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                EcoMetric Personal
              </h3>
              <p className="text-sm text-slate-600 mt-2">
                Designed for professionals, students, and households estimating
                their personal climate footprint and local solar potential.
              </p>
              <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-teal-600" /> Home electricity,
                  daily commuting, air travel & lifestyle
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-teal-600" /> Live NASA regional
                  solar irradiance & climate context
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-teal-600" /> Clearly labeled
                  estimates, never merged into employer inventories
                </li>
              </ul>
              <button
                onClick={() => {
                  setWorkspace('personal');
                  setView('app');
                }}
                className="mt-6 text-xs font-bold text-[#0D9488] hover:underline flex items-center gap-1"
              >
                Explore Personal Tracker <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="bg-white border-y border-slate-200 py-16"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-extrabold text-slate-900">
                How EcoMetric AI Works
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                From raw utility bills to verifiable, geographically grounded
                sustainability insights.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  step: '01',
                  icon: MapPin,
                  title: 'Select Any Global Site',
                  desc: 'Choose your country, region, or search any city worldwide to load live NASA POWER climatology and match the best regional grid factor.',
                },
                {
                  step: '02',
                  icon: Calculator,
                  title: 'Deterministic Calculation',
                  desc: 'Log activities manually or via validated CSV import. Pure mathematical formulas convert units and preserve full factor provenance.',
                },
                {
                  step: '03',
                  icon: TrendingDown,
                  title: 'Analyze & Reduce',
                  desc: 'Identify emission hotspots, simulate renewable solar shifts using NASA irradiance data, and export transparent management reports.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#064E3B] shadow-sm">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-xs font-bold text-slate-400">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Transparent Methodology */}
        <section
          id="methodology"
          className="max-w-7xl mx-auto px-4 sm:px-6 py-16"
        >
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl font-extrabold text-slate-900">
              Scientific Transparency & Coverage Tiers
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Grounded in the GHG Protocol Corporate Standard, Scope 2 Guidance,
              and IPCC Guidelines. Every fallback is explicitly disclosed.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-emerald-200 shadow-sm">
              <CoverageBadge level="Level A" />
              <h3 className="font-bold text-slate-900 mt-3">
                Regional / Grid-Specific
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Sub-national electricity grid subregions (e.g., US EPA eGRID
                CAMX/NYUP, Australian NGA NSW/VIC, Canada NIR Ontario/BC).
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-teal-200 shadow-sm">
              <CoverageBadge level="Level B" />
              <h3 className="font-bold text-slate-900 mt-3">
                National-Level Factors
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Official national conversion factors including UK DESNZ, German
                UBA, Bangladesh Grid/IGES, and CEA India power baseline data.
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-amber-200 shadow-sm">
              <CoverageBadge level="Level C" />
              <h3 className="font-bold text-slate-900 mt-3">
                International Estimate
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                IPCC/IEA global defaults applied transparently whenever local or
                national datasets are unavailable—never disguised as local
                factors.
              </p>
            </div>
          </div>
        </section>

        {/* Free Open Access Banner */}
        <section
          id="free-access"
          className="bg-white border-t border-slate-200 py-16"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#0D9488] text-white p-8 sm:p-12 shadow-xl">
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-teal-100 text-xs font-bold uppercase tracking-wider mb-4">
                    <Sparkles className="w-3.5 h-3.5" /> Open Access · 100% Free
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                    100% Free Full Access — Start Measuring Today.
                  </h2>
                  <p className="text-sm sm:text-base text-emerald-50/90 mt-3 leading-relaxed">
                    Unlock every Business &amp; Personal feature completely
                    free—no credit card required. Experience live NASA POWER
                    satellite intelligence, Scope 1/2/3 GHG accounting, CSV
                    imports, and transparent reports at zero cost.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-teal-100 font-medium">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-teal-300" /> Full
                      Business &amp; Personal Workspaces
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-teal-300" /> Live
                      NASA Regional Hub
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-teal-300" />{' '}
                      Unlimited CSV &amp; PDF Exports
                    </span>
                  </div>
                </div>

                <div className="bg-white text-slate-900 rounded-2xl p-6 shadow-lg min-w-[260px] text-center shrink-0">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Open Access
                  </div>
                  <div className="mt-2 flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-extrabold text-slate-900">
                      FREE
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-emerald-700 mt-1">
                    No credit card required
                  </div>
                  <button
                    onClick={() => setView('onboarding')}
                    className="mt-5 w-full py-3 px-4 rounded-xl bg-[#064E3B] hover:bg-[#047857] text-white text-sm font-bold shadow-sm transition flex items-center justify-center gap-1.5"
                  >
                    Start Free Now <ArrowRight className="w-4 h-4" />
                  </button>
                  <p className="text-[11px] text-slate-500 mt-3 leading-snug">
                    Instant access for individuals &amp; organizations
                    worldwide.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-slate-900 text-slate-400 py-10 text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-white font-bold">
              <Leaf className="w-4 h-4 text-teal-400" /> EcoMetric AI — Measure.
              Analyze. Reduce. Sustain.
            </div>
            <div className="flex items-center gap-5">
              <span>Privacy Policy (Draft Placeholder)</span>
              <span>Terms of Service (Draft Placeholder)</span>
              <a
                href="mailto:fardousbappy23@gmail.com"
                className="flex items-center gap-1 text-slate-300 hover:text-teal-300 transition"
              >
                <Mail className="w-3.5 h-3.5" /> fardousbappy23@gmail.com
              </a>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // RENDER: QUICK ONBOARDING
  // -------------------------------------------------------------------------
  if (view === 'onboarding') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="max-w-xl w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <EcoMetricLogo />
          <h2 className="text-2xl font-extrabold text-slate-900 mt-6">
            Choose Your Workspace
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Personal footprints and organizational GHG inventories are strictly
            separated.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            <button
              onClick={() => setWorkspace('business')}
              className={`p-4 rounded-xl border-2 text-left transition ${
                workspace === 'business'
                  ? 'border-[#064E3B] bg-emerald-50/60'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <Building2 className="w-6 h-6 text-[#064E3B] mb-2" />
              <div className="font-bold text-slate-900">Business / Org</div>
              <div className="text-xs text-slate-600 mt-1">
                Factories, offices, universities & institutions.
              </div>
            </button>
            <button
              onClick={() => setWorkspace('personal')}
              className={`p-4 rounded-xl border-2 text-left transition ${
                workspace === 'personal'
                  ? 'border-[#0D9488] bg-teal-50/60'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <User className="w-6 h-6 text-[#0D9488] mb-2" />
              <div className="font-bold text-slate-900">Personal Account</div>
              <div className="text-xs text-slate-600 mt-1">
                Home energy, commuting, air travel & lifestyle.
              </div>
            </button>
          </div>

          <div className="mt-6 space-y-4">
            {workspace === 'business' ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Organization Name
                </label>
                <input
                  value={orgProfile.name}
                  onChange={(e) =>
                    setOrgProfile((p) => ({ ...p, name: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Personal Profile Name
                </label>
                <input
                  value={personalProfile.name}
                  onChange={(e) =>
                    setPersonalProfile((p) => ({ ...p, name: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                />
              </div>
            )}

            <div className="flex items-center justify-between pt-4">
              <button
                onClick={() => setView('landing')}
                className="text-sm text-slate-500 hover:text-slate-800"
              >
                ← Back
              </button>
              <button
                onClick={() => setView('app')}
                className="px-6 py-2.5 bg-[#064E3B] hover:bg-[#047857] text-white text-sm font-semibold rounded-xl shadow-sm"
              >
                Enter Workspace →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // RENDER: MAIN APPLICATION WORKSPACE
  // -------------------------------------------------------------------------
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'nasa', label: 'NASA Regional Hub', icon: Satellite },
    { id: 'entry', label: 'Data Entry', icon: Plus },
    { id: 'import', label: 'CSV Import', icon: Upload },
    { id: 'factors', label: 'Factor Registry', icon: Globe },
    { id: 'ai', label: 'EcoMetric Intelligence', icon: Sparkles },
    { id: 'reports', label: 'Reports & Export', icon: FileText },
    { id: 'tests', label: 'Engine Tests', icon: FlaskConical },
  ];

  const selectedCategoryMeta =
    ACTIVITY_CATEGORIES.find((c) => c.id === formState.category) ||
    ACTIVITY_CATEGORIES[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col lg:flex-row font-sans">
      {/* Toast Banner */}
      {toast && (
        <div
          className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 border ${
            toast.type === 'error'
              ? 'bg-red-50 text-red-800 border-red-200'
              : 'bg-emerald-900 text-white border-emerald-700'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertTriangle className="w-4 h-4" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-teal-300" />
          )}
          {toast.message}
        </div>
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transform transition-transform lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
          <button onClick={() => setView('landing')} className="text-left">
            <EcoMetricLogo />
          </button>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Workspace Switcher */}
        <div className="p-4 border-b border-slate-100">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Isolated Workspace
          </div>
          <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setWorkspace('business')}
              className={`py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                workspace === 'business'
                  ? 'bg-white text-[#064E3B] shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" /> Business
            </button>
            <button
              onClick={() => setWorkspace('personal')}
              className={`py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                workspace === 'personal'
                  ? 'bg-white text-[#0D9488] shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              <User className="w-3.5 h-3.5" /> Personal
            </button>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'bg-[#064E3B] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-[11px] text-slate-500">
          <div className="font-semibold text-slate-700 truncate">
            {workspace === 'business' ? orgProfile.name : personalProfile.name}
          </div>
          <div className="mt-0.5">GHG Protocol · Deterministic v1.2</div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 capitalize">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
              <div className="text-[11px] text-slate-500 hidden sm:block">
                {workspace === 'business'
                  ? `Business Inventory · ${orgProfile.reportingPeriod}`
                  : 'Personal Footprint Estimate (Isolated)'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('nasa')}
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-emerald-50 text-xs font-medium text-slate-700 transition"
              title="Open NASA Regional Data Hub"
            >
              <Satellite
                className={`w-3.5 h-3.5 ${
                  nasaData
                    ? 'text-emerald-600'
                    : nasaLoading
                    ? 'text-teal-500 animate-pulse'
                    : 'text-amber-500'
                }`}
              />
              <span className="max-w-[140px] truncate">
                {selectedLocation.label}
              </span>
              {nasaData && (
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                  {nasaData.annualSolar} kWh/m²
                </span>
              )}
            </button>

            {workspace === 'business' && (
              <div className="hidden sm:flex items-center bg-slate-100 p-1 rounded-lg text-xs">
                <button
                  onClick={() => setScope2Method('location')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition ${
                    scope2Method === 'location'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  Location S2
                </button>
                <button
                  onClick={() => setScope2Method('market')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition ${
                    scope2Method === 'market'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500'
                  }`}
                >
                  Market S2
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {/* ---------------- DASHBOARD TAB ---------------- */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-semibold text-slate-500 uppercase">
                      Total Emissions
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#064E3B] flex items-center justify-center">
                      <Activity className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-2">
                    {metrics.total.toFixed(3)}{' '}
                    <span className="text-sm font-medium text-slate-500">
                      tCO2e
                    </span>
                  </div>
                  <div className="text-xs text-emerald-700 mt-2 font-medium">
                    {activeRecords.length} calculated activity record(s)
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-semibold text-slate-500 uppercase">
                      Scope 1 (Direct)
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#064E3B] flex items-center justify-center">
                      <Layers className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-extrabold text-[#064E3B] mt-2">
                    {metrics.scope1.toFixed(3)}{' '}
                    <span className="text-sm font-medium text-slate-500">
                      tCO2e
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-2">
                    Fuels, generators, fleet & refrigerants
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-semibold text-slate-500 uppercase">
                      Scope 2 (
                      {scope2Method === 'market' ? 'Market' : 'Location'})
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-teal-50 text-[#0D9488] flex items-center justify-center">
                      <Zap className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-extrabold text-[#0D9488] mt-2">
                    {metrics.scope2.toFixed(3)}{' '}
                    <span className="text-sm font-medium text-slate-500">
                      tCO2e
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-2">
                    Loc: {metrics.scope2Loc.toFixed(2)} · Mkt:{' '}
                    {metrics.scope2Mkt.toFixed(2)} tCO2e
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-semibold text-slate-500 uppercase">
                      Scope 3 (Value Chain)
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                      <Globe className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-extrabold text-slate-700 mt-2">
                    {metrics.scope3.toFixed(3)}{' '}
                    <span className="text-sm font-medium text-slate-500">
                      tCO2e
                    </span>
                  </div>
                  <div className="text-xs text-amber-700 mt-2 font-medium">
                    {metrics.fallbackCount > 0
                      ? `${metrics.fallbackCount} fallback factor(s) disclosed`
                      : 'Regional/National factors applied'}
                  </div>
                </div>
              </div>

              {/* Compact NASA Live Context Strip */}
              <div className="bg-gradient-to-r from-[#064E3B] to-[#0D9488] text-white rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-white/15">
                    <Satellite className="w-5 h-5 text-teal-200" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-teal-200">
                      {nasaLoading
                        ? 'Fetching Live NASA POWER Data...'
                        : nasaData
                        ? 'Live NASA Satellite Climatology'
                        : 'NASA Data Unavailable'}
                    </div>
                    <div className="text-sm font-semibold">
                      {selectedLocation.label} (
                      {selectedLocation.lat.toFixed(2)},{' '}
                      {selectedLocation.lon.toFixed(2)})
                      {nasaData &&
                        ` · Solar: ${nasaData.annualSolar} kWh/m²/day · Temp: ${nasaData.annualTemp}°C · Wind: ${nasaData.annualWind} m/s`}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('nasa')}
                  className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold whitespace-nowrap transition"
                >
                  Open NASA Hub →
                </button>
              </div>

              {/* Charts Row 1: Scope & Monthly Trend */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 mb-4">
                    Emissions by GHG Scope (tCO2e)
                  </h3>
                  <div className="h-64">
                    {metrics.scopeChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={metrics.scopeChartData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={85}
                            paddingAngle={3}
                          >
                            {metrics.scopeChartData.map((entry, idx) => (
                              <Cell key={idx} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(v) => `${v} tCO2e`} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400">
                        No records yet.
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 mb-4">
                    Monthly Emissions Trend (tCO2e)
                  </h3>
                  <div className="h-64">
                    {metrics.monthlyTrendData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={metrics.monthlyTrendData}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#E2E8F0"
                          />
                          <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} />
                          <Tooltip formatter={(v) => `${v} tCO2e`} />
                          <Area
                            type="monotone"
                            dataKey="tCO2e"
                            stroke="#064E3B"
                            fill="#CCFBF1"
                            strokeWidth={2.5}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400">
                        No monthly data yet.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Charts Row 2: Activity Category & Facility Comparison */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 mb-4">
                    Emissions by Activity Category (tCO2e)
                  </h3>
                  <div className="h-60">
                    {metrics.categoryChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={metrics.categoryChartData}
                          layout="vertical"
                          margin={{ left: 20 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#E2E8F0"
                          />
                          <XAxis type="number" tick={{ fontSize: 11 }} />
                          <YAxis
                            type="category"
                            dataKey="name"
                            width={120}
                            tick={{ fontSize: 11 }}
                          />
                          <Tooltip formatter={(v) => `${v} tCO2e`} />
                          <Bar
                            dataKey="tCO2e"
                            fill="#064E3B"
                            radius={[0, 6, 6, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400">
                        No records yet.
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 mb-4">
                    {workspace === 'business'
                      ? 'Facility Emissions Comparison (tCO2e)'
                      : 'Personal Source Comparison (tCO2e)'}
                  </h3>
                  <div className="h-60">
                    {metrics.facilityChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={metrics.facilityChartData}
                          layout="vertical"
                          margin={{ left: 20 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#E2E8F0"
                          />
                          <XAxis type="number" tick={{ fontSize: 11 }} />
                          <YAxis
                            type="category"
                            dataKey="facility"
                            width={130}
                            tick={{ fontSize: 11 }}
                          />
                          <Tooltip formatter={(v) => `${v} tCO2e`} />
                          <Bar
                            dataKey="tCO2e"
                            fill="#0D9488"
                            radius={[0, 6, 6, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400">
                        No facility data yet.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Activity Records Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-200 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Calculated Activity Ledger
                    </h3>
                    <p className="text-xs text-slate-500">
                      Full factor provenance preserved per record.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('entry')}
                    className="px-3.5 py-2 bg-[#064E3B] hover:bg-[#047857] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Activity
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[11px] border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">Date & Facility</th>
                        <th className="px-4 py-3">Activity</th>
                        <th className="px-4 py-3">Input</th>
                        <th className="px-4 py-3">Factor & Coverage</th>
                        <th className="px-4 py-3 text-right">tCO2e</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activeRecords.map((r) => (
                        <tr key={r.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-900">
                              {r.facility}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {r.date} · {r.country}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-semibold text-slate-800">
                              {r.category.replace(/_/g, ' ')}
                            </span>
                            <div className="text-[11px] text-slate-500">
                              {r.scope} · {r.dataQuality}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-700">
                            {r.originalInput.toLocaleString()} {r.inputUnit}
                          </td>
                          <td className="px-4 py-3">
                            <CoverageBadge level={r.coverageLevel} />
                            <div className="text-[10px] font-mono text-slate-500 mt-1">
                              {r.factorId}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                            {(r.scope === 'Scope 2' && scope2Method === 'market'
                              ? r.marketBasedTco2e
                              : r.tCO2e
                            ).toFixed(3)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => handleDeleteRecord(r.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {activeRecords.length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-4 py-8 text-center text-slate-400"
                          >
                            No activity records in this workspace yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- NASA REGIONAL DATA HUB TAB ---------------- */}
          {activeTab === 'nasa' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Satellite className="w-5 h-5 text-[#047857]" /> Global
                      Location & NASA POWER Data Hub
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Search any country or city worldwide via OpenStreetMap
                      Nominatim, or enter coordinates directly to retrieve live
                      NASA POWER satellite climatology.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {nasaLoading ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Syncing
                        NASA POWER...
                      </span>
                    ) : nasaData ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Live NASA
                        Satellite Data
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
                        <AlertTriangle className="w-3.5 h-3.5" /> Offline /
                        Error
                      </span>
                    )}
                    <button
                      onClick={() =>
                        fetchNasaPowerData(
                          selectedLocation.lat,
                          selectedLocation.lon
                        )
                      }
                      className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600"
                      title="Retry NASA fetch"
                    >
                      <RefreshCw
                        className={`w-4 h-4 ${
                          nasaLoading ? 'animate-spin' : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Preset Quick-Selects */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {GLOBAL_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => {
                        setSelectedLocation(p);
                        setManualLat(String(p.lat));
                        setManualLon(String(p.lon));
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                        selectedLocation.label === p.label
                          ? 'bg-[#064E3B] text-white border-[#064E3B]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-teal-400'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                {/* Search Form */}
                <form
                  onSubmit={handleGeocodeSearch}
                  className="flex flex-col sm:flex-row gap-2 mb-4"
                >
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      value={locationQuery}
                      onChange={(e) => setLocationQuery(e.target.value)}
                      placeholder="Search any city, region, or country (e.g., Tokyo, Paris, Chattogram, Austin)..."
                      className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={geocodeLoading}
                    className="px-5 py-2 bg-[#064E3B] hover:bg-[#047857] text-white text-sm font-semibold rounded-xl disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {geocodeLoading && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}{' '}
                    Search Location
                  </button>
                </form>

                {geocodeError && (
                  <div className="p-3 mb-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                    {geocodeError}
                  </div>
                )}

                {geocodeResults.length > 0 && (
                  <div className="mb-4 border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
                    {geocodeResults.map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => applyGeocodedLocation(item)}
                        className="w-full text-left px-4 py-2.5 hover:bg-emerald-50 text-xs flex items-center justify-between gap-2 transition"
                      >
                        <span className="text-slate-800 font-medium truncate">
                          {item.display_name}
                        </span>
                        <span className="font-mono text-slate-500 shrink-0">
                          {Number(item.lat).toFixed(3)},{' '}
                          {Number(item.lon).toFixed(3)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Manual Coordinates */}
                <div className="flex flex-wrap items-end gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Latitude
                    </label>
                    <input
                      value={manualLat}
                      onChange={(e) => setManualLat(e.target.value)}
                      className="w-32 px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Longitude
                    </label>
                    <input
                      value={manualLon}
                      onChange={(e) => setManualLon(e.target.value)}
                      className="w-32 px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-mono"
                    />
                  </div>
                  <button
                    onClick={applyManualCoordinates}
                    className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg border border-slate-300"
                  >
                    Load Coordinates
                  </button>
                </div>
              </div>

              {nasaError && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-2.5">
                    <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-red-900">
                        NASA POWER API Fetch Error
                      </h4>
                      <p className="text-xs text-red-700 mt-1">
                        {nasaError} — No fabricated satellite data is shown.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      fetchNasaPowerData(
                        selectedLocation.lat,
                        selectedLocation.lon
                      )
                    }
                    className="px-3 py-1.5 bg-red-600 text-white text-xs font-semibold rounded-lg shrink-0"
                  >
                    Retry
                  </button>
                </div>
              )}

              {nasaData && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600">
                        <Sun className="w-4 h-4" /> Solar Irradiance
                      </div>
                      <div className="text-2xl font-extrabold text-slate-900 mt-1">
                        {nasaData.annualSolar}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        kWh/m²/day (ANN)
                      </div>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-600">
                        <Thermometer className="w-4 h-4" /> Mean Temp (2m)
                      </div>
                      <div className="text-2xl font-extrabold text-slate-900 mt-1">
                        {nasaData.annualTemp}°C
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {climateIntelligence?.hvacLoad}
                      </div>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-600">
                        <Droplets className="w-4 h-4" /> Humidity (2m)
                      </div>
                      <div className="text-2xl font-extrabold text-slate-900 mt-1">
                        {nasaData.annualHumidity}%
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Relative annual avg
                      </div>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-600">
                        <Wind className="w-4 h-4" /> Wind Speed
                      </div>
                      <div className="text-2xl font-extrabold text-slate-900 mt-1">
                        {nasaData.annualWind}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        m/s at 10m height
                      </div>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600">
                        <Droplets className="w-4 h-4" /> Precipitation
                      </div>
                      <div className="text-2xl font-extrabold text-slate-900 mt-1">
                        {nasaData.annualPrecip}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        mm/day annual avg
                      </div>
                    </div>
                  </div>

                  {climateIntelligence && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-emerald-900">
                        <span className="font-bold">
                          Contextual Climate Intelligence:
                        </span>{' '}
                        Solar potential is{' '}
                        <span className="font-semibold">
                          {climateIntelligence.solarRating}
                        </span>{' '}
                        (~{climateIntelligence.estKwhPerKwYear.toLocaleString()}{' '}
                        kWh/kWp/yr est. PV yield at 78% PR). HVAC Profile:{' '}
                        <span className="font-semibold">
                          {climateIntelligence.hvacLoad}
                        </span>
                        .
                        <div className="text-[11px] text-emerald-700 mt-0.5">
                          Note: Climate intelligence provides regional context
                          and does not replace GHG Protocol emission factors.
                        </div>
                      </div>
                      <button
                        onClick={() => setActiveTab('entry')}
                        className="px-4 py-2 bg-[#064E3B] text-white text-xs font-semibold rounded-lg whitespace-nowrap"
                      >
                        Use in Data Entry →
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                      <h3 className="text-sm font-bold text-slate-900 mb-3">
                        Monthly Solar Irradiance (kWh/m²/day)
                      </h3>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={nasaData.monthly}>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="#E2E8F0"
                            />
                            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                            <YAxis tick={{ fontSize: 11 }} />
                            <Tooltip />
                            <Bar
                              dataKey="solar"
                              name="Solar (kWh/m²/day)"
                              fill="#0D9488"
                              radius={[6, 6, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                      <h3 className="text-sm font-bold text-slate-900 mb-3">
                        Monthly Mean Temperature (°C)
                      </h3>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={nasaData.monthly}>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="#E2E8F0"
                            />
                            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                            <YAxis tick={{ fontSize: 11 }} />
                            <Tooltip />
                            <Line
                              type="monotone"
                              dataKey="temp"
                              name="Temp (°C)"
                              stroke="#064E3B"
                              strokeWidth={2.5}
                              dot={{ r: 3 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ---------------- DATA ENTRY TAB ---------------- */}
          {activeTab === 'entry' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-1">
                  Log Emission Activity
                </h2>
                <p className="text-xs text-slate-500 mb-6">
                  Deterministic calculation engine applies the most specific
                  verified emission factor for your geography.
                </p>

                <form onSubmit={handleAddRecord} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Activity Category
                      </label>
                      <select
                        value={formState.category}
                        onChange={(e) => {
                          const meta = ACTIVITY_CATEGORIES.find(
                            (c) => c.id === e.target.value
                          );
                          setFormState((p) => ({
                            ...p,
                            category: e.target.value,
                            unit: meta ? meta.defaultUnit : 'kWh',
                          }));
                        }}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                      >
                        {ACTIVITY_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label} ({c.scope})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Facility / Source Label
                      </label>
                      <input
                        value={formState.facility}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            facility: e.target.value,
                          }))
                        }
                        placeholder="e.g., Main Factory / Home"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Quantity
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={formState.quantity}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            quantity: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Unit
                      </label>
                      <select
                        value={formState.unit}
                        onChange={(e) =>
                          setFormState((p) => ({ ...p, unit: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                      >
                        {selectedCategoryMeta.units.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Activity Date
                      </label>
                      <input
                        type="date"
                        value={formState.date}
                        onChange={(e) =>
                          setFormState((p) => ({ ...p, date: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Country
                      </label>
                      <select
                        value={formState.country}
                        onChange={(e) => {
                          const newCountry = e.target.value;
                          const firstRegion = Object.keys(
                            GEOGRAPHY_TREE[newCountry].regions
                          )[0];
                          setFormState((p) => ({
                            ...p,
                            country: newCountry,
                            region: firstRegion,
                          }));
                        }}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                      >
                        {Object.keys(GEOGRAPHY_TREE).map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Region / Grid
                      </label>
                      <select
                        value={formState.region}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            region: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                      >
                        {Object.keys(
                          GEOGRAPHY_TREE[formState.country]?.regions || {}
                        ).map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Data Quality
                      </label>
                      <select
                        value={formState.dataQuality}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            dataQuality: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                      >
                        <option value="Measured">
                          Measured (Invoice/Meter)
                        </option>
                        <option value="Supplier-Specific">
                          Supplier-Specific
                        </option>
                        <option value="User-Entered">User-Entered</option>
                        <option value="Estimated">Estimated</option>
                      </select>
                    </div>
                  </div>

                  {formState.category === 'electricity' && (
                    <div className="p-3.5 rounded-xl bg-teal-50/60 border border-teal-200">
                      <label className="block text-xs font-semibold text-teal-900 mb-1">
                        Optional: Scope 2 Market-Based Supplier Factor
                        (kgCO2e/kWh)
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={formState.marketBasedCustomFactor}
                        onChange={(e) =>
                          setFormState((p) => ({
                            ...p,
                            marketBasedCustomFactor: e.target.value,
                          }))
                        }
                        placeholder="Leave blank to default to location-based grid factor (enter 0 for 100% RECs)"
                        className="w-full px-3 py-2 border border-teal-300 rounded-lg text-xs bg-white"
                      />
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-[#064E3B] hover:bg-[#047857] text-white text-sm font-semibold rounded-xl shadow-sm transition"
                    >
                      Calculate & Save Record
                    </button>
                  </div>
                </form>
              </div>

              {/* Pre-Calculation Regional Environmental Context Panel */}
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <Satellite className="w-4 h-4 text-[#047857]" /> Regional
                      Context
                    </h3>
                    <button
                      onClick={() => setActiveTab('nasa')}
                      className="text-[11px] font-semibold text-teal-700 hover:underline"
                    >
                      Change
                    </button>
                  </div>
                  <div className="text-xs space-y-2">
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                      <div className="font-bold text-slate-900">
                        {selectedLocation.label}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        Lat {selectedLocation.lat.toFixed(3)}, Lon{' '}
                        {selectedLocation.lon.toFixed(3)}
                      </div>
                    </div>

                    {nasaData ? (
                      <div className="grid grid-cols-2 gap-2">
                        <div className="p-2 rounded-lg bg-amber-50 border border-amber-100">
                          <div className="text-[10px] text-amber-700 font-semibold">
                            NASA Solar
                          </div>
                          <div className="font-bold text-slate-900">
                            {nasaData.annualSolar} kWh/m²/d
                          </div>
                        </div>
                        <div className="p-2 rounded-lg bg-rose-50 border border-rose-100">
                          <div className="text-[10px] text-rose-700 font-semibold">
                            NASA Temp
                          </div>
                          <div className="font-bold text-slate-900">
                            {nasaData.annualTemp}°C
                          </div>
                        </div>
                        <div className="p-2 rounded-lg bg-sky-50 border border-sky-100">
                          <div className="text-[10px] text-sky-700 font-semibold">
                            Humidity
                          </div>
                          <div className="font-bold text-slate-900">
                            {nasaData.annualHumidity}%
                          </div>
                        </div>
                        <div className="p-2 rounded-lg bg-teal-50 border border-teal-100">
                          <div className="text-[10px] text-teal-700 font-semibold">
                            Wind Speed
                          </div>
                          <div className="font-bold text-slate-900">
                            {nasaData.annualWind} m/s
                          </div>
                        </div>
                      </div>
                    ) : nasaLoading ? (
                      <div className="text-xs text-slate-500 flex items-center gap-1.5 py-2">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading
                        NASA climatology...
                      </div>
                    ) : (
                      <div className="text-xs text-amber-700 bg-amber-50 p-2 rounded-lg border border-amber-200">
                        NASA data unavailable. Calculation remains valid.
                      </div>
                    )}
                  </div>
                </div>

                {matchedFactorPreview && (
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                    <h3 className="text-sm font-bold text-slate-900 mb-2">
                      Matched Emission Factor
                    </h3>
                    <div className="space-y-1.5 text-xs">
                      <div className="font-mono font-bold text-[#064E3B]">
                        {matchedFactorPreview.factor.id}
                      </div>
                      <div className="text-slate-700 font-semibold">
                        {matchedFactorPreview.factor.value} kg CO2e /{' '}
                        {matchedFactorPreview.factor.unit}
                      </div>
                      <div className="text-slate-500">
                        {matchedFactorPreview.factor.sourceOrg} (
                        {matchedFactorPreview.factor.datasetVersion})
                      </div>
                      <div className="pt-1">
                        <CoverageBadge
                          level={matchedFactorPreview.factor.coverageLevel}
                        />
                      </div>
                      {matchedFactorPreview.fallbackUsed && (
                        <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 p-2 rounded-lg mt-2">
                          {matchedFactorPreview.fallbackReason}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ---------------- CSV IMPORT TAB ---------------- */}
          {activeTab === 'import' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Bulk CSV Activity Import
                  </h2>
                  <p className="text-xs text-slate-500">
                    Validates columns, units, and duplicates before saving.
                    Invalid rows are never silently discarded.
                  </p>
                </div>
                <button
                  onClick={downloadCsvTemplate}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl flex items-center gap-1.5 border border-slate-300"
                >
                  <Download className="w-3.5 h-3.5" /> Download CSV Template
                </button>
              </div>

              <textarea
                rows={6}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={
                  'date,facility,category,quantity,unit,country,region,dataQuality\n2026-12-10,Dhaka Office,electricity,5000,kWh,Bangladesh,Dhaka Division,Measured'
                }
                className="w-full p-3 border border-slate-300 rounded-xl font-mono text-xs"
              />

              <div className="flex gap-3">
                <button
                  onClick={parseCsvPreview}
                  className="px-5 py-2 bg-[#064E3B] hover:bg-[#047857] text-white text-xs font-semibold rounded-xl"
                >
                  Validate & Preview Rows
                </button>
                {csvPreview.length > 0 && (
                  <button
                    onClick={commitCsvImport}
                    className="px-5 py-2 bg-[#0D9488] hover:bg-teal-700 text-white text-xs font-semibold rounded-xl"
                  >
                    Confirm & Import ({csvPreview.length} rows)
                  </button>
                )}
              </div>

              {csvErrors.length > 0 && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 space-y-1">
                  <div className="font-bold">
                    Validation Errors ({csvErrors.length}):
                  </div>
                  {csvErrors.map((err, i) => (
                    <div key={i}>• {err}</div>
                  ))}
                </div>
              )}

              {csvPreview.length > 0 && (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2">Date</th>
                        <th className="px-3 py-2">Facility</th>
                        <th className="px-3 py-2">Category</th>
                        <th className="px-3 py-2">Input</th>
                        <th className="px-3 py-2">Coverage</th>
                        <th className="px-3 py-2 text-right">tCO2e</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {csvPreview.map((r, i) => (
                        <tr key={i}>
                          <td className="px-3 py-2">{r.date}</td>
                          <td className="px-3 py-2 font-medium">
                            {r.facility}
                          </td>
                          <td className="px-3 py-2">{r.category}</td>
                          <td className="px-3 py-2 font-mono">
                            {r.originalInput} {r.inputUnit}
                          </td>
                          <td className="px-3 py-2">
                            <CoverageBadge level={r.coverageLevel} />
                          </td>
                          <td className="px-3 py-2 text-right font-mono font-bold">
                            {r.tCO2e.toFixed(3)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ---------------- FACTOR REGISTRY TAB ---------------- */}
          {activeTab === 'factors' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Verified Emission Factor Registry
                  </h2>
                  <p className="text-xs text-slate-500">
                    Defensible government and IPCC datasets with transparent
                    coverage classification.
                  </p>
                </div>
                <div className="flex gap-2">
                  <input
                    value={factorSearch}
                    onChange={(e) => setFactorSearch(e.target.value)}
                    placeholder="Filter country, category, ID..."
                    className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs"
                  />
                  <select
                    value={factorTierFilter}
                    onChange={(e) => setFactorTierFilter(e.target.value)}
                    className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white"
                  >
                    <option value="ALL">All Tiers</option>
                    <option value="Level A">Level A (Regional)</option>
                    <option value="Level B">Level B (National)</option>
                    <option value="Level C">Level C (Int'l)</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[11px] border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2.5">Factor ID</th>
                      <th className="px-3 py-2.5">Activity & Scope</th>
                      <th className="px-3 py-2.5">Geography</th>
                      <th className="px-3 py-2.5">Value</th>
                      <th className="px-3 py-2.5">Source & Version</th>
                      <th className="px-3 py-2.5">Coverage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredFactors.map((f) => (
                      <tr key={f.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2.5 font-mono font-bold text-[#064E3B]">
                          {f.id}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="font-semibold text-slate-800">
                            {f.category.replace(/_/g, ' ')}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {f.scope} · {f.gwpBasis}
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          {f.country} ({f.region})
                        </td>
                        <td className="px-3 py-2.5 font-mono font-semibold">
                          {f.value} kgCO2e/{f.unit}
                        </td>
                        <td className="px-3 py-2.5">
                          <div>{f.sourceOrg}</div>
                          <div className="text-[10px] text-slate-500">
                            {f.datasetVersion} · {f.year}
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <CoverageBadge level={f.coverageLevel} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ---------------- ECOMETRIC INTELLIGENCE TAB ---------------- */}
          {activeTab === 'ai' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-[#0D9488]" /> EcoMetric
                      Intelligence
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Grounded environmental analysis referencing your actual
                      calculated records and live NASA POWER climatology.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold border border-slate-200">
                    Deterministic Rule-Based Mode (No Fabricated AI Claims)
                  </span>
                </div>

                <div className="space-y-3">
                  {advisorInsights.map((ins, i) => (
                    <div
                      key={i}
                      className={`p-4 rounded-xl border text-xs ${
                        ins.severity === 'high'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : ins.severity === 'warning'
                          ? 'bg-amber-50 border-amber-200 text-amber-950'
                          : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="font-bold text-sm mb-1">{ins.title}</div>
                      <p className="leading-relaxed">{ins.body}</p>
                    </div>
                  ))}
                  {advisorInsights.length === 0 && (
                    <div className="text-xs text-slate-500">
                      Add activity records to generate grounded sustainability
                      insights.
                    </div>
                  )}
                </div>
              </div>

              {/* Interactive Solar Decarbonization Scenario Simulator */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center gap-2 mb-1">
                  <Sliders className="w-4 h-4 text-[#064E3B]" />
                  <h3 className="text-base font-bold text-slate-900">
                    Clean-Energy Reduction Scenario Simulator
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mb-4">
                  Estimate Scope 2 reduction by shifting a percentage of grid
                  electricity to on-site solar PV or verified renewables (does
                  not modify official ledger records).
                </p>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
                      <span>Target Renewable Electricity Share</span>
                      <span className="text-[#064E3B] font-bold">
                        {solarShiftPct}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={solarShiftPct}
                      onChange={(e) => setSolarShiftPct(Number(e.target.value))}
                      className="w-full accent-[#064E3B]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-[11px] text-slate-500 font-semibold">
                        Current Scope 2 (Location)
                      </div>
                      <div className="text-xl font-extrabold text-slate-900 mt-1">
                        {metrics.scope2Loc.toFixed(3)} tCO2e
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                      <div className="text-[11px] text-emerald-700 font-semibold">
                        Projected Scope 2 Savings
                      </div>
                      <div className="text-xl font-extrabold text-[#064E3B] mt-1">
                        -
                        {(metrics.scope2Loc * (solarShiftPct / 100)).toFixed(3)}{' '}
                        tCO2e
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-teal-50 border border-teal-200">
                      <div className="text-[11px] text-teal-800 font-semibold">
                        NASA Site Solar Context
                      </div>
                      <div className="text-sm font-bold text-slate-900 mt-1.5">
                        {nasaData
                          ? `${nasaData.annualSolar} kWh/m²/day (${climateIntelligence?.solarRating})`
                          : 'Sync NASA Hub for solar yield'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- REPORTS & EXPORT TAB ---------------- */}
          {activeTab === 'reports' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    GHG Inventory Report (
                    {workspace === 'business'
                      ? orgProfile.name
                      : personalProfile.name}
                    )
                  </h2>
                  <p className="text-xs text-slate-500">
                    Generated {new Date().toISOString().slice(0, 10)} · GHG
                    Protocol Corporate Standard / Scope 2 Dual Reporting
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={exportReportCsv}
                    className="px-4 py-2 bg-[#064E3B] hover:bg-[#047857] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl flex items-center gap-1.5 border border-slate-300"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">
                    Total Inventory ({scope2Method})
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">
                    {metrics.total.toFixed(3)} tCO2e
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">
                    Scope 1 / Scope 2 / Scope 3
                  </div>
                  <div className="text-sm font-bold text-slate-800 mt-2">
                    {metrics.scope1.toFixed(2)} / {metrics.scope2.toFixed(2)} /{' '}
                    {metrics.scope3.toFixed(2)} tCO2e
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">
                    NASA Site Reference
                  </div>
                  <div className="text-sm font-bold text-slate-800 mt-2">
                    {selectedLocation.label}
                  </div>
                </div>
              </div>

              {/* Activity Breakdown in Report */}
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[11px] border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2.5">Date</th>
                      <th className="px-3 py-2.5">Facility</th>
                      <th className="px-3 py-2.5">Scope / Activity</th>
                      <th className="px-3 py-2.5">Factor Provenance</th>
                      <th className="px-3 py-2.5 text-right">tCO2e</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeRecords.map((r) => (
                      <tr key={r.id}>
                        <td className="px-3 py-2">{r.date}</td>
                        <td className="px-3 py-2 font-medium">{r.facility}</td>
                        <td className="px-3 py-2">
                          {r.scope} · {r.category.replace(/_/g, ' ')}
                        </td>
                        <td className="px-3 py-2 font-mono text-[11px] text-slate-600">
                          {r.factorId} ({r.coverageLevel})
                        </td>
                        <td className="px-3 py-2 text-right font-mono font-bold">
                          {(r.scope === 'Scope 2' && scope2Method === 'market'
                            ? r.marketBasedTco2e
                            : r.tCO2e
                          ).toFixed(3)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <span className="font-bold">
                  Transparency & Assurance Disclaimer:
                </span>{' '}
                This MVP report is designed for internal sustainability tracking
                and management review. It has not been independently audited,
                verified, or certified for statutory regulatory filing.
              </div>
            </div>
          )}

          {/* ---------------- AUTOMATED ENGINE TESTS TAB ---------------- */}
          {activeTab === 'tests' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <FlaskConical className="w-5 h-5 text-[#064E3B]" />{' '}
                    Deterministic Engine Test Suite
                  </h2>
                  <p className="text-xs text-slate-500">
                    Executes 9 live automated unit tests against the pure
                    calculation engine in your browser.
                  </p>
                </div>
                <button
                  onClick={runAutomatedTests}
                  className="px-5 py-2.5 bg-[#064E3B] hover:bg-[#047857] text-white text-xs font-semibold rounded-xl shadow-sm"
                >
                  Run All 9 Engine Tests
                </button>
              </div>

              {testResults.length > 0 ? (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {testResults.map((t, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 flex items-start justify-between gap-4 bg-white"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          {t.name}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                          {t.detail}
                        </div>
                      </div>
                      {t.passed ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" /> PASS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-50 text-red-800 border border-red-200 text-[11px] font-bold shrink-0">
                          <XCircle className="w-3.5 h-3.5" /> FAIL
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                  Click "Run All 9 Engine Tests" to execute and verify every
                  deterministic requirement live.
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
