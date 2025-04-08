const days: number[] = Array.from({ length: 31 }, (_, i) => i + 1);

const months: number[] = Array.from({ length: 12 }, (_, i) => i + 1);

const years: number[] = Array.from({ length: 100 }, (_, i) => 2011 - i);

function formatDateToDDMMYYYY(isoDateString: string): string {
  const date = new Date(isoDateString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export { days, months, years, formatDateToDDMMYYYY };
