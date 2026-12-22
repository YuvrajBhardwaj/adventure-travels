/** Number and date wording shared by the guides and the trek answers. */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const inr = (n: number) => `Rs.${n.toLocaleString("en-IN")}`;
/** 3815 → "3,815 m (12,516 ft)" */
export const metres = (n: number) => `${n.toLocaleString("en-IN")} m (${Math.round(n * 3.28084).toLocaleString("en-IN")} ft)`;
/** "09-15" → "15 September" */
export const dayMonth = (mmdd: string) => `${Number(mmdd.slice(3))} ${MONTHS[Number(mmdd.slice(0, 2)) - 1]}`;
