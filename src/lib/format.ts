export const formatNaira = (n: number | string | null | undefined) => {
  const v = Number(n ?? 0);
  return `₦${v.toLocaleString("en-NG")}`;
};
