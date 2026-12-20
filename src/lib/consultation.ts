export const inquiryReasons = [
  { value: "maintenance", ru: "Сделать ТО", en: "Scheduled maintenance" },
  { value: "engine", ru: "Ремонт двигателя", en: "Engine repair" },
  { value: "suspension", ru: "Ремонт подвески", en: "Suspension repair" },
  { value: "electrical", ru: "Ремонт электрики", en: "Electrical repair" },
  { value: "software", ru: "Обновление ПО", en: "Software update" },
  { value: "other", ru: "Другое", en: "Other" },
] as const;

export function normalizeVin(value: string) {
  return value.replace(/\s+/g, "").toUpperCase();
}

export function validVehicleId(value: string, chassis: boolean) {
  const clean = normalizeVin(value);
  return chassis
    ? /^(?=.{5,24}$)(?=.*[0-9])[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(clean)
    : /^[A-HJ-NPR-Z0-9]{17}$/.test(clean);
}

export function vehicleIdHint(ru: boolean, chassis: boolean) {
  if (chassis) return ru ? "Введите от 5 до 24 знаков, включая хотя бы одну цифру. Можно использовать латинские буквы и дефис."
    : "Enter 5–24 characters, including a digit. Use Latin letters, digits and hyphens.";
  return ru ? "VIN должен содержать 17 цифр и латинских букв без I, O и Q."
    : "Enter 17 letters and digits, excluding I, O and Q.";
}
