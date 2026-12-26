/** `2024-02-23` → `2024 年 2 月 23 日`。直接拆字串，避免時區把日期往前推一天。 */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  return `${year} 年 ${month} 月 ${day} 日`
}
