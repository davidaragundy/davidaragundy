export const formatDate = (date: string) =>
  new Date(date.includes("T") ? date : `${date}T00:00:00`).toLocaleString(
    "en-us",
    { month: "long", day: "numeric", year: "numeric" },
  );
