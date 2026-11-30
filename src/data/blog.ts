// Der Blog aus den Inhalten: einziger Zugang zu Posts und Serien. Seiten, Feed und Insel fragen nur hier,
// damit Entwürfe nirgends erscheinen und die Guards (Slugs, Serien, Lesezeit) bei jedem Build laufen.
import { getCollection, type CollectionEntry } from 'astro:content';
import { assemble, type SeriesStatus } from '../lib/blog/posts';
import { countWords, readingMinutes } from '../lib/blog/reading-time';
import { RESERVED_SLUGS } from './blog-taxonomy';
import type { RestId } from './island-layout';

export type Post = CollectionEntry<'posts'> & { words: number; minutes: number };
export type SeriesView = {
  entry: CollectionEntry<'series'>;
  posts: Post[]; // veröffentlichte Teile, aufsteigend
  status: SeriesStatus;
};
export type Blog = {
  posts: Post[]; // veröffentlicht, neueste zuerst
  series: SeriesView[]; // nur Serien mit mindestens einem veröffentlichten Teil
};

/** Flache Sicht eines Posts für die reine Logik in lib/blog */
const meta = (post: Post) => ({
  id: post.id,
  date: post.data.date,
  draft: post.data.draft,
  series: post.data.series,
  part: post.data.part,
  counterpart: post.data.counterpart,
  hasPattern: post.data.pattern !== undefined,
  words: post.words,
  post,
});

// Nur Einlesen und Umpacken: Was gezeigt wird und was den Build abbricht, entscheidet `assemble` (getestet).
async function load(): Promise<Blog> {
  const entries = await getCollection('posts');
  const seriesEntries = await getCollection('series');
  const { posts, series } = assemble(
    entries.map((entry) => {
      const words = countWords(entry.body ?? '');
      return meta({ ...entry, words, minutes: readingMinutes(words) });
    }),
    seriesEntries.map((entry) => ({ id: entry.id, parts: entry.data.parts, entry })),
    RESERVED_SLUGS,
  );
  return {
    posts: posts.map((p) => p.post),
    series: series.map((s) => ({ entry: s.series.entry, posts: s.posts.map((p) => p.post), status: s.status })),
  };
}

let cached: Promise<Blog> | undefined;

/** Veröffentlichte Posts und Serien; die Guards prüfen dabei alle Posts, auch Entwürfe */
export function loadBlog(): Promise<Blog> {
  cached ??= load();
  return cached;
}

/** Ruheblock einer Blog-Seite: die Kiste der Serie, wenn sie eine hat (`featured`), sonst das Regal */
export const restFor = (series?: { id: string; featured: boolean }): RestId =>
  series?.featured ? `blog/${series.id}` : 'blog';
