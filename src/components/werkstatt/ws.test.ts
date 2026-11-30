import { describe, expect, it } from 'vitest';
import { livePath, matClass, preview, topicOf, workshopTopicOf } from './ws';

describe('Werkstatt-Vorschau', () => {
  it('setzt das Präfix vor Adressen', () => {
    expect(preview('/')).toBe('/redesign/');
    expect(preview('/workshops/event_storming/')).toBe('/redesign/workshops/event_storming/');
  });

  it('findet das Gegenstück der aktuellen Seite', () => {
    expect(livePath('/redesign/')).toBe('/');
    expect(livePath('/redesign')).toBe('/');
    expect(livePath('/redesign/blog/erst-die-zaeune/')).toBe('/blog/erst-die-zaeune/');
    expect(livePath('/redesigner/')).toBe('/redesigner/');
  });

  it('übersetzt Materialien in Klassen und Themen', () => {
    expect(matClass('hw')).toBe('ws-mat-wood');
    expect(matClass('gr')).toBe('ws-mat-grass');
    expect(topicOf('ops')).toBe('DevOps, Infrastruktur');
    expect(workshopTopicOf('ops')).toBe('DevOps und Infrastruktur');
    expect(workshopTopicOf('hw')).toBe('Architektur');
  });
});
