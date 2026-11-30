// Shared (client + server): arrival project template, sections and calendar helpers.
export const SECTIONS = ["contract", "paperwork", "money", "utilities", "transport", "movein", "firstweek", "other"] as const;
export type Section = (typeof SECTIONS)[number];
export type Task = { id: string; section: string; title: string; due_date: string | null; done: boolean };

type Names = { supermarket?: string | null | undefined; gym?: string | null | undefined };
/** Days relative to arrival (negative = before). Dates already past are moved to today. */
export function templateTasks(lang: "en" | "es", n: Names) {
  const es = lang === "es";
  const sm = n.supermarket ? (es ? `Encuentra el supermercado más cercano: ${n.supermarket}` : `Find the nearest supermarket: ${n.supermarket}`) : es ? "Encuentra el supermercado más cercano" : "Find the nearest supermarket";
  const gym = n.gym ? (es ? `Visita el gimnasio más cercano: ${n.gym}` : `Check out the nearest gym: ${n.gym}`) : es ? "Busca el gimnasio más cercano" : "Find the nearest gym";
  const t: [Section, number, string, string][] = [
    ["contract", -21, "Review the contract (ask a professional if unsure)", "Revisa el contrato (consulta a un profesional si dudas)"],
    ["contract", -18, "Pay the deposit — only after reviewing the contract", "Paga la fianza — solo tras revisar el contrato"],
    ["contract", -14, "Get a signed copy of the contract", "Consigue una copia firmada del contrato"],
    ["paperwork", -30, "Book your NIE/TIE appointment", "Pide cita para el NIE/TIE"],
    ["paperwork", 7, "Register your address (empadronamiento)", "Empadrónate en tu dirección"],
    ["money", -14, "Open a Spanish bank account or set up an alternative", "Abre una cuenta bancaria española o prepara una alternativa"],
    ["utilities", -14, "Check which bills are included", "Comprueba qué gastos están incluidos"],
    ["utilities", -7, "Set up internet", "Contrata internet"],
    ["transport", 2, "Get your public transport card", "Saca tu Tarjeta Transporte Público"],
    ["movein", -2, "Confirm the key handover", "Confirma la entrega de llaves"],
    ["movein", 0, "Check the inventory and take photos", "Revisa el inventario y haz fotos"],
    ["firstweek", 3, "Explore the neighbourhood", "Explora el barrio"],
    ["firstweek", 1, sm, sm],
    ["firstweek", 5, gym, gym],
  ];
  return t.map(([section, offset, en, esT]) => ({ section, offset, title: es ? esT : en }));
}

export const addDaysISO = (iso: string, n: number) => {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
export const todayISO = () => new Date().toISOString().slice(0, 10);
export const isOverdue = (t: Task) => !t.done && !!t.due_date && t.due_date < todayISO();

const ymd = (iso: string) => iso.replace(/-/g, "");
export function googleLink(t: Task) {
  const s = ymd(t.due_date!);
  const e = ymd(addDaysISO(t.due_date!, 1));
  const p = new URLSearchParams({ action: "TEMPLATE", text: t.title, dates: `${s}/${e}`, details: "LookaHome arrival project" });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
export function icsOf(tasks: Task[]) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const ev = tasks
    .filter((t) => t.due_date)
    .map((t) =>
      [
        "BEGIN:VEVENT",
        `UID:${t.id}@lookahome`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${ymd(t.due_date!)}`,
        `DTEND;VALUE=DATE:${ymd(addDaysISO(t.due_date!, 1))}`,
        `SUMMARY:${esc(t.title)}`,
        "END:VEVENT",
      ].join("\r\n"),
    );
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LookaHome//Arrival//EN", "CALSCALE:GREGORIAN", ...ev, "END:VCALENDAR"].join("\r\n");
}
export function downloadIcs(tasks: Task[], name: string) {
  const url = URL.createObjectURL(new Blob([icsOf(tasks)], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
