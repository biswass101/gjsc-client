import { districts_en, divisions_en, upazilas_en } from "bangladesh-location-data";
import type { LocationItem, LocationMap } from "bangladesh-location-data";

export interface CheckoutLocationOption {
  value: string;
  title: string;
}

function toLocationOptions(locations: LocationItem[]): CheckoutLocationOption[] {
  return locations.map(({ value, title }) => ({ value: String(value), title }));
}

function toLocationMap(locations: LocationMap): Record<string, CheckoutLocationOption[]> {
  return Object.fromEntries(
    Object.entries(locations).map(([parentId, children]) => [
      parentId,
      toLocationOptions(children),
    ]),
  );
}

export const BD_DIVISIONS = toLocationOptions(divisions_en);

const districtsByDivision = toLocationMap(districts_en);
const areasByDistrict = toLocationMap(upazilas_en);

export function findLocationOption(
  options: CheckoutLocationOption[],
  title: string,
): CheckoutLocationOption | undefined {
  const normalizedTitle = title.trim().toLowerCase();
  return options.find((option) => option.title.toLowerCase() === normalizedTitle);
}

export function getDistrictsForDivision(divisionTitle: string): CheckoutLocationOption[] {
  const division = findLocationOption(BD_DIVISIONS, divisionTitle);
  return division ? (districtsByDivision[division.value] ?? []) : [];
}

export function getAreasForDistrict(
  divisionTitle: string,
  districtTitle: string,
): CheckoutLocationOption[] {
  const district = findLocationOption(getDistrictsForDivision(divisionTitle), districtTitle);
  return district ? (areasByDistrict[district.value] ?? []) : [];
}
