/** Text shown across course content: who is viewing, and the date in Manila. */
export function watermarkLabel(email: string) {
  return `${email} · ${new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date())}`;
}
