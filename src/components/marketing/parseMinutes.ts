/** "11:59am" / "11:59 AM" / "23:59" -> minutes since midnight, or null. */
export default function parseMinutes(value: string | null | undefined): number | null {
  const match = value?.trim().match(/^(\d{1,2}):(\d{2})\s*([ap]m)?$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3]?.toLowerCase();
  if (meridiem === "pm" && hours < 12) hours += 12;
  if (meridiem === "am" && hours === 12) hours = 0;
  return hours <= 23 ? hours * 60 + minutes : null;
}
