import { describe, expect, it } from 'vitest';
import type { Avatar } from './avatar';
import { headIconSvg, PORTRAIT_VIEWBOX, shade } from './portrait';

const base: Avatar = { hair: '#4a3222', skin: '#e9b48e', shirt: '#d9622b', beard: false, glasses: false };

describe('Porträt (Voxel-Kopf)', () => {
  it('nutzt Haar- und Hautfarbe des Avatars', () => {
    const { body, viewBox } = headIconSvg(base);
    expect(viewBox).toBe(PORTRAIT_VIEWBOX);
    expect(body).toContain('fill="#4a3222"');
    expect(body).toContain('fill="#e9b48e"');
    expect(body).toContain(`fill="${shade('#e9b48e', 0.78)}"`);
  });

  it('hat ohne Bart und Brille nur die Grundflächen', () => {
    const { body } = headIconSvg(base);
    expect(body).not.toContain('stroke=');
    expect(body.match(/<polygon/g)).toHaveLength(11);
  });

  it('zeichnet Bart und Brille nur, wenn gesetzt', () => {
    const bearded = headIconSvg({ ...base, beard: true }).body;
    expect(bearded.match(/<polygon/g)).toHaveLength(13);
    const glasses = headIconSvg({ ...base, glasses: true }).body;
    expect(glasses).toContain('stroke="#1d2838"');
    expect(glasses).toContain('<path');
  });

  it('kommt ohne id aus (mehrmals pro Seite einsetzbar)', () => {
    const { body } = headIconSvg({ ...base, beard: true, glasses: true });
    expect(body).not.toMatch(/\sid=/);
  });

  it('dunkelt Farben ab und prüft das Format', () => {
    expect(shade('#ffffff', 0.5)).toBe('#808080');
    expect(shade('#123456', 1)).toBe('#123456');
    expect(shade('#000000', 0.5)).toBe('#000000');
    expect(() => shade('red', 0.5)).toThrow(/#rrggbb/);
  });
});
