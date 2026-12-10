export const inquiryReasons = [
  { value: "maintenance", ru: "Сделать ТО", en: "Scheduled maintenance" },
  { value: "engine", ru: "Ремонт двигателя", en: "Engine repair" },
  { value: "suspension", ru: "Ремонт подвески", en: "Suspension repair" },
  { value: "electrical", ru: "Ремонт электрики", en: "Electrical repair" },
  { value: "software", ru: "Обновление ПО", en: "Software update" },
  { value: "other", ru: "Другое", en: "Other" },
] as const;
