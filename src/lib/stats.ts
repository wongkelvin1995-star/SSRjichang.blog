import { getCollection } from 'astro:content';
import { getAirports, isSS, isSSR } from './airports.ts';

export async function getStats() {
  const airports = await getAirports();
  const tests = await getCollection('tests');
  const articles = (await getCollection('articles')).sort((a, b) => a.data.order - b.data.order);
  const ssList = airports.filter(isSS);
  return {
    airports,
    tests: tests.sort((a, b) => b.data.sortDate.localeCompare(a.data.sortDate)),
    articles,
    ssList,
    ssrList: airports.filter(isSSR),
    faqStats: { total: airports.length, ss: ssList.length, ssr: airports.filter(isSSR).length, ssNames: ssList.map((a) => a.data.name) },
  };
}
