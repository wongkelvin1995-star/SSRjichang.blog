import { type PlanRow, cycleLabel, yuan, escapeHtml as e } from './calc.ts';

/** 按品牌分组的套餐下拉选项。 */
export function optionsHtml(rows: PlanRow[], emptyLabel: string): string {
  const groups = new Map<string, PlanRow[]>();
  for (const r of rows) {
    const g = r.mine ? '你录入的套餐' : r.brand;
    (groups.get(g) ?? groups.set(g, []).get(g)!).push(r);
  }
  return `<option value="">${emptyLabel}</option>` + [...groups].map(([g, list]) => `<optgroup label="${e(g)}">${list.map((r) => `<option value="${e(r.key)}">${e(r.brand)} · ${e(r.plan)} · ${cycleLabel[r.cycle]} ${yuan(r.price)}</option>`).join('')}</optgroup>`).join('');
}
