import axios, { AxiosInstance } from "axios";

export const client: AxiosInstance = axios.create({
  baseURL: "https://api.open-meteo.com/v1",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// ─── Shared parameter sets ────────────────────────────────────────────────────
export const SP_PAULO   = { latitude: -23.55, longitude: -46.63 };
export const LONDON     = { latitude: 51.51,  longitude: -0.13  };
export const TOKYO      = { latitude: 35.68,  longitude: 139.69 };
export const INVALID    = { latitude: 999,    longitude: 999    };

export const HOURLY_TEMP   = "temperature_2m";
export const DAILY_PRECIP  = "precipitation_sum";
export const CURRENT_WIND  = "wind_speed_10m";
