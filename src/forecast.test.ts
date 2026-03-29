import { client, SP_PAULO, LONDON, TOKYO, INVALID, HOURLY_TEMP, DAILY_PRECIP, CURRENT_WIND } from "./helpers/client";

describe("Open-Meteo API — /forecast", () => {

  // ─── Status & availability ─────────────────────────────────────────────────
  describe("Status & availability", () => {
    it("should return 200 for a valid request", async () => {
      const res = await client.get("/forecast", {
        params: { ...SP_PAULO, current: CURRENT_WIND },
      });
      expect(res.status).toBe(200);
    });

    it("should respond within 5 seconds", async () => {
      const start = Date.now();
      await client.get("/forecast", {
        params: { ...SP_PAULO, current: CURRENT_WIND },
      });
      expect(Date.now() - start).toBeLessThan(5000);
    });

    it("should return JSON content-type", async () => {
      const res = await client.get("/forecast", {
        params: { ...SP_PAULO, current: CURRENT_WIND },
      });
      expect(res.headers["content-type"]).toMatch(/application\/json/);
    });
  });

  // ─── Schema validation ─────────────────────────────────────────────────────
  describe("Schema validation", () => {
    it("response should contain latitude and longitude", async () => {
      const { data } = await client.get("/forecast", {
        params: { ...SP_PAULO, current: CURRENT_WIND },
      });
      expect(data).toHaveProperty("latitude");
      expect(data).toHaveProperty("longitude");
      expect(typeof data.latitude).toBe("number");
      expect(typeof data.longitude).toBe("number");
    });

    it("response should contain timezone field", async () => {
      const { data } = await client.get("/forecast", {
        params: { ...SP_PAULO, current: CURRENT_WIND, timezone: "America/Sao_Paulo" },
      });
      expect(data).toHaveProperty("timezone");
      expect(typeof data.timezone).toBe("string");
    });

    it("hourly object should contain time array and temperature array", async () => {
      const { data } = await client.get("/forecast", {
        params: { ...SP_PAULO, hourly: HOURLY_TEMP },
      });
      expect(data.hourly).toHaveProperty("time");
      expect(data.hourly).toHaveProperty("temperature_2m");
      expect(Array.isArray(data.hourly.time)).toBe(true);
      expect(Array.isArray(data.hourly.temperature_2m)).toBe(true);
    });

    it("time and temperature arrays should have equal length", async () => {
      const { data } = await client.get("/forecast", {
        params: { ...SP_PAULO, hourly: HOURLY_TEMP },
      });
      expect(data.hourly.time.length).toBe(data.hourly.temperature_2m.length);
    });

    it("daily object should contain precipitation_sum", async () => {
      const { data } = await client.get("/forecast", {
        params: { ...SP_PAULO, daily: DAILY_PRECIP, timezone: "America/Sao_Paulo" },
      });
      expect(data.daily).toHaveProperty("precipitation_sum");
      expect(Array.isArray(data.daily.precipitation_sum)).toBe(true);
    });
  });

  // ─── Data integrity ────────────────────────────────────────────────────────
  describe("Data integrity", () => {
    it("returned latitude should be close to requested latitude", async () => {
      const { data } = await client.get("/forecast", {
        params: { ...SP_PAULO, current: CURRENT_WIND },
      });
      expect(Math.abs(data.latitude - SP_PAULO.latitude)).toBeLessThan(1);
    });

    it("temperature values should be realistic (−80 to 60°C)", async () => {
      const { data } = await client.get("/forecast", {
        params: { ...SP_PAULO, hourly: HOURLY_TEMP },
      });
      const temps: number[] = data.hourly.temperature_2m.filter((t: number | null) => t !== null);
      temps.forEach((t) => {
        expect(t).toBeGreaterThan(-80);
        expect(t).toBeLessThan(60);
      });
    });

    it("precipitation values should be non-negative", async () => {
      const { data } = await client.get("/forecast", {
        params: { ...SP_PAULO, daily: DAILY_PRECIP, timezone: "America/Sao_Paulo" },
      });
      const values: number[] = data.daily.precipitation_sum.filter((v: number | null) => v !== null);
      values.forEach((v) => expect(v).toBeGreaterThanOrEqual(0));
    });

    it("daily forecast should return 7 days by default", async () => {
      const { data } = await client.get("/forecast", {
        params: { ...SP_PAULO, daily: DAILY_PRECIP, timezone: "America/Sao_Paulo" },
      });
      expect(data.daily.time).toHaveLength(7);
    });
  });

  // ─── Multi-location ────────────────────────────────────────────────────────
  describe("Multi-location support", () => {
    it.each([
      ["São Paulo", SP_PAULO],
      ["London",   LONDON  ],
      ["Tokyo",    TOKYO   ],
    ])("should return valid data for %s", async (_, coords) => {
      const res = await client.get("/forecast", {
        params: { ...coords, current: CURRENT_WIND },
      });
      expect(res.status).toBe(200);
      expect(res.data).toHaveProperty("current");
    });
  });

  // ─── Error handling ────────────────────────────────────────────────────────
  describe("Error handling", () => {
    it("should return 400 for invalid coordinates", async () => {
      try {
        await client.get("/forecast", { params: INVALID });
        fail("Expected request to fail");
      } catch (err: any) {
        expect(err.response.status).toBe(400);
      }
    });

    it("should return error body with 'reason' field for bad request", async () => {
      try {
        await client.get("/forecast", { params: INVALID });
      } catch (err: any) {
        expect(err.response.data).toHaveProperty("reason");
      }
    });

    it("should return 200 even with no parameters (API uses defaults)", async () => {   // Open-Meteo does not require params — it returns 200 with default coordinates.
      const res = await client.get("/forecast", {
        validateStatus: () => true,
      });
      expect(res.status).toBe(200);
    });
  });
});