"use client";
import { useId, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { normalizeVin, validVehicleId, vehicleIdHint } from "@/lib/consultation";

export function VehicleIdField({ className }: { className: string }) {
  const { language } = useLanguage();
  const ru = language === "ru";
  const hint = useId();
  const [chassis, setChassis] = useState(false);
  const [invalid, setInvalid] = useState(false);

  return (
    <div className="min-w-0">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-x-2">
        <label htmlFor={hint + "-field"} className="text-sm font-medium">{chassis ? (ru ? "Кузов" : "Chassis") : "VIN"}</label>
        <label className="-my-2 flex min-h-9 cursor-pointer items-center gap-1.5 text-xs">
          <input type="checkbox" name="chassis" checked={chassis}
            className="size-4 accent-emerald-900"
            onChange={event => {
              const input = event.target.form?.elements.namedItem("vin") as HTMLInputElement;
              setChassis(event.target.checked);
              input.setCustomValidity("");
              setInvalid(false);
            }} />
          {ru ? "Без VIN" : "No VIN"}
        </label>
      </div>
      <input id={hint + "-field"} type="text" name="vin" autoCapitalize="characters" maxLength={40}
        spellCheck={false} required className={className + " w-full min-w-0 uppercase"}
        aria-invalid={invalid} aria-describedby={hint}
        placeholder={chassis ? (ru ? "Номер кузова" : "Chassis number") : undefined}
        onInput={event => {
          event.currentTarget.setCustomValidity("");
          setInvalid(false);
        }}
        onBlur={event => {
          const field = event.currentTarget;
          field.value = normalizeVin(field.value);
          setInvalid(!!field.value && !validVehicleId(field.value, chassis));
        }}
        onInvalid={() => setInvalid(true)} />
      <p id={hint} role="alert" className="text-sm text-red-700 dark:text-red-300">
        {invalid && vehicleIdHint(ru, chassis)}
      </p>
    </div>
  );
}

export function checkVehicleId(form: HTMLFormElement, ru: boolean) {
  const field = form.elements.namedItem("vin") as HTMLInputElement;
  const chassis = (form.elements.namedItem("chassis") as HTMLInputElement).checked;
  field.value = normalizeVin(field.value);
  field.setCustomValidity(validVehicleId(field.value, chassis) ? "" : vehicleIdHint(ru, chassis));
  return field.reportValidity();
}
