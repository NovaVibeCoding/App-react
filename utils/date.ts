import dayjs from "dayjs";

export const fmtTime = (iso: string) => dayjs(iso).format("HH:mm");
export const fmtDate = (iso: string) => dayjs(iso).format("dddd D MMM");
