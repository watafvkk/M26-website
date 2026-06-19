import citiesData from "./cities.json";
import provincesData from "./provinces.json";

export interface Province {
  code: string;
  name: string;
}

export interface City {
  code: string;
  province_code: string;
  name: string;
}

export const indonesianProvinces: Province[] = provincesData as Province[];
export const indonesianCities: City[] = citiesData as City[];

export function getProvinceByCode(code: string): Province | undefined {
  return indonesianProvinces.find((p) => p.code === code);
}

export function getCityByCode(code: string): City | undefined {
  return indonesianCities.find((c) => c.code === code);
}

export function getCitiesByProvince(provinceCode: string): City[] {
  return indonesianCities.filter((c) => c.province_code === provinceCode);
}

export function searchProvinces(query: string, limit = 40): Province[] {
  const q = query.trim().toLowerCase();
  if (!q) return indonesianProvinces;
  return indonesianProvinces
    .filter((p) => p.name.toLowerCase().includes(q))
    .slice(0, limit);
}

export function searchCities(
  provinceCode: string,
  query: string,
  limit = 50,
): City[] {
  const pool = getCitiesByProvince(provinceCode);
  const q = query.trim().toLowerCase();
  if (!q) return pool.slice(0, limit);
  return pool.filter((c) => c.name.toLowerCase().includes(q)).slice(0, limit);
}

export function getFirstCityInProvince(provinceCode: string): City | undefined {
  return getCitiesByProvince(provinceCode)[0];
}
