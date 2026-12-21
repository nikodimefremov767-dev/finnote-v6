import type { AccountId, Trade } from '@/types';

export interface AccountTotals {
  inflowRub: number;
  outflowRub: number;
  netRub: number;
  count: number;
}

export function totalsFor(trades: Trade[], accountId: AccountId): AccountTotals {
  let inflowRub = 0;
  let outflowRub = 0;
  let count = 0;
  for (const t of trades) {
    if (t.accountId !== accountId) continue;
    count += 1;
    if (t.direction === 'in') inflowRub += t.amountRub;
    else outflowRub += t.amountRub;
  }
  return { inflowRub, outflowRub, netRub: inflowRub - outflowRub, count };
}

export interface Analytics {
  hasTrades: boolean;
  turnoverRub: number;
  investedRub: number;
  returnedRub: number;
  profitRub: number;
  roi: number | null;
  bestProfitRub: number | null;
  worstProfitRub: number | null;
  winCount: number;
  loseCount: number;
  tradeCount: number;
}

export function computeAnalytics(trades: Trade[]): Analytics {
  const flow = trades
    .filter((t) => t.accountId === 'circulation')
    .slice()
    .sort((a, b) => a.createdAt - b.createdAt);

  const outs: Trade[] = [];
  const ins: Trade[] = [];
  for (const t of flow) (t.direction === 'out' ? outs : ins).push(t);

  const pairs: { investedRub: number; returnedRub: number }[] = [];
  const usedIn = new Set<string>();
  for (const o of outs) {
    const match = ins.find((i) => !usedIn.has(i.id) && i.createdAt >= o.createdAt);
    if (match) {
      usedIn.add(match.id);
      pairs.push({ investedRub: o.amountRub, returnedRub: match.amountRub });
    }
  }

  let investedRub = 0;
  let returnedRub = 0;
  let bestProfitRub: number | null = null;
  let worstProfitRub: number | null = null;
  let winCount = 0;
  let loseCount = 0;

  for (const p of pairs) {
    const profitRub = p.returnedRub - p.investedRub;
    investedRub += p.investedRub;
    returnedRub += p.returnedRub;
    if (profitRub > 0) winCount += 1;
    else if (profitRub < 0) loseCount += 1;
    if (bestProfitRub === null || profitRub > bestProfitRub) bestProfitRub = profitRub;
    if (worstProfitRub === null || profitRub < worstProfitRub) worstProfitRub = profitRub;
  }

  const totalInRub = ins.reduce((s, t) => s + t.amountRub, 0);
  const profitRub = returnedRub - investedRub;
  const roi = investedRub > 0 ? (profitRub / investedRub) * 100 : null;

  return {
    hasTrades: flow.length > 0,
    turnoverRub: totalInRub,
    investedRub,
    returnedRub,
    profitRub,
    roi,
    bestProfitRub,
    worstProfitRub,
    winCount,
    loseCount,
    tradeCount: flow.length,
  };
}
