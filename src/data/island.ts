// Die Insel mit allen Kisten: Workshops, Videos und Blog-Serien aus den Inhalten, jede Kiste in ihrer Themenfarbe.
import type { Scene } from '../lib/voxel/world';
import { AVATAR } from './avatar';
import { loadBlog } from './blog';
import { loadVideos, loadWorkshops } from './content';
import { buildWorld, type ChildItem } from './island-layout';
import { MATERIALS, type Material } from './materials';

type Entry = { id: string; data: { short: string; material: Material } };

const crate = (e: { id: string; data: { short: string; material: Material } }, href: string): ChildItem => ({
  id: e.id,
  label: e.data.short,
  block: MATERIALS[e.data.material].block,
  color: MATERIALS[e.data.material].icon,
  href,
});

// Die Lader liefern schon in der Reihenfolge der Kisten
const items = (section: 'workshops' | 'videos', entries: Entry[]) =>
  entries.map((e) => crate(e, `/${section}/${e.id}/`));

/** Eine Kiste pro Serie mit eigener Kiste (`featured`) und mindestens einem veröffentlichten Teil */
const seriesCrates = async () =>
  (await loadBlog()).series
    .filter((s) => s.entry.data.featured)
    .map((s) => crate(s.entry, `/blog/serie/${s.entry.id}/`));

let cached: Scene | undefined;

export async function islandScene(): Promise<Scene> {
  cached ??= buildWorld(
    {
      workshops: items('workshops', await loadWorkshops()),
      videos: items('videos', await loadVideos()),
      blog: await seriesCrates(),
    },
    AVATAR,
  );
  return cached;
}
