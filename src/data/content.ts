// Workshops und Videos aus den Inhalten: einziger Zugang für Seiten und Insel (wie loadBlog() für den Blog),
// damit die Entwurfsregel und die Reihenfolge an einer Stelle stehen.
import { getCollection, type CollectionEntry } from 'astro:content';

const byOrder = (a: { data: { order: number } }, b: { data: { order: number } }) => a.data.order - b.data.order;

/** Veröffentlichte Workshops (ohne `draft: true`), nach `order` sortiert */
export const loadWorkshops = async (): Promise<CollectionEntry<'workshops'>[]> =>
  (await getCollection('workshops', ({ data }) => !data.draft)).sort(byOrder);

/** Alle Videos, nach `order` sortiert */
export const loadVideos = async (): Promise<CollectionEntry<'videos'>[]> =>
  (await getCollection('videos')).sort(byOrder);
