import { PhoneIcon } from "@/components/SocialIcons";

const mapQuery = encodeURIComponent("Britline центр, Колодищанский сельсовет, 40/4");
const mapCoordinates = encodeURIComponent("53.923747,27.761715");
const mapLinks = [
  {
    name: "Google Maps",
    href: `https://www.google.com/maps/search/?api=1&query=${mapCoordinates}`,
  },
  {
    name: "Яндекс Карты",
    englishName: "Yandex Maps",
    href: "https://yandex.by/maps/org/britlayn_tsentr/4562861874/",
  },
  {
    name: "Apple Maps",
    href: `https://maps.apple.com/place?coordinate=${mapCoordinates}&name=Britline%20Centr`,
  },
];

const phoneNumbers = ["+375 44 523-37-77"];

const optionClassName = "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-zinc-200/70 px-4 text-sm font-medium text-zinc-900 transition-colors hover:border-[var(--accent-gold)] hover:bg-[var(--accent-gold)]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-gold)] dark:border-zinc-700 dark:text-white";

export function ContactMap({ isRu, height }: { isRu: boolean; height: number }) {
  return (
    <>
      <div className="overflow-hidden rounded-xl border border-zinc-200/70 bg-zinc-100 dark:border-zinc-800/70 dark:bg-zinc-900">
        <iframe
          title={isRu ? "Britline на Google Картах" : "Britline on Google Maps"}
          src={`https://www.google.com/maps?q=${mapQuery}&z=17&output=embed`}
          width="100%"
          height={height}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block w-full grayscale-[15%] contrast-[1.04]"
        />
      </div>
      <ul aria-label={isRu ? "Открыть адрес на карте" : "Open address on a map"} className="mt-3 flex flex-wrap gap-2">
        {mapLinks.map(({ name, englishName, href }) => (
          <li key={name}>
            <a href={href} target="_blank" rel="noopener noreferrer" className={optionClassName}>
              {isRu ? name : englishName ?? name}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

export function ContactPhones({ isRu }: { isRu: boolean }) {
  return (
    <ul aria-label={isRu ? "Телефоны" : "Phone numbers"} className="flex flex-wrap gap-2">
      {phoneNumbers.map((phone) => (
        <li key={phone}>
          <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className={optionClassName}>
            <PhoneIcon size={18} />
            {phone}
          </a>
        </li>
      ))}
    </ul>
  );
}
