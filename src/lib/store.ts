/** 浏览器端：合并本站资料与读者在本机录入的套餐。读者数据只保存在 localStorage。 */
import type { PlanRow } from './calc.ts';

const KEY = 'ssrj:plans:v1';
export const CHANGED = 'ssrj:plans-changed';

export function dbRows(): PlanRow[] {
  const el = document.getElementById('plan-data');
  return el ? (JSON.parse(el.textContent || '[]') as PlanRow[]) : [];
}

export function myRows(): PlanRow[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((r) => r && typeof r.price === 'number' && typeof r.brand === 'string') : [];
  } catch {
    return [];
  }
}

export function saveMyRows(rows: PlanRow[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(rows));
  } catch {
    return false;
  }
  document.dispatchEvent(new CustomEvent(CHANGED));
  return true;
}

export const allRows = () => [...dbRows(), ...myRows()];

export const numberOrNull = (v: FormDataEntryValue | null) => {
  const s = String(v ?? '').trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : null;
};
