import { describe, expect, it } from 'vitest';
import { matClass, topicOf } from './ws';

describe('Werkstatt-Helfer', () => {
  it('übersetzt Materialien in Klassen und Themen', () => {
    expect(matClass('hw')).toBe('ws-mat-wood');
    expect(matClass('gr')).toBe('ws-mat-grass');
    expect(topicOf('ops')).toBe('DevOps und Infrastruktur');
    expect(topicOf('hw')).toBe('Architektur');
    expect(topicOf('ki')).toBe('KI und Event Storming');
    expect(topicOf('gr')).toBe('Testing');
  });

  it('nennt nie einen Materialnamen als Thema', () => {
    for (const m of ['hw', 'ops', 'ki', 'gr'] as const) expect(topicOf(m)).not.toMatch(/Holz|Metall|Kristall|Gras/);
  });
});
