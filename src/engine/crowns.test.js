import { describe, it, expect } from 'vitest';
import { calculateCrowns } from './crowns';

describe('calculateCrowns', () => {
  it('concede 3 coronas cuando queda más del 50%', () => {
    expect(calculateCrowns(20, 7, 'won')).toBe(3);
  });

  it('concede 3 coronas cuando queda exactamente el 50%', () => {
    expect(calculateCrowns(20, 10, 'won')).toBe(3);
  });

  it('concede 2 coronas cuando queda menos del 50%', () => {
    expect(calculateCrowns(20, 11, 'won')).toBe(2);
  });

  it('concede 2 coronas cuando queda exactamente el 25%', () => {
    expect(calculateCrowns(20, 15, 'won')).toBe(2);
  });

  it('concede 1 corona cuando queda menos del 25%', () => {
    expect(calculateCrowns(20, 16, 'won')).toBe(1);
  });

  it('concede 1 corona si no quedan movimientos', () => {
    expect(calculateCrowns(20, 20, 'won')).toBe(1);
  });

  it('no concede coronas al perder', () => {
    expect(calculateCrowns(20, 5, 'lost')).toBe(0);
  });

  it('no concede coronas durante la partida', () => {
    expect(calculateCrowns(20, 5, 'playing')).toBe(0);
  });

  it('funciona con niveles de pocos movimientos', () => {
    expect(calculateCrowns(8, 4, 'won')).toBe(3);
    expect(calculateCrowns(8, 6, 'won')).toBe(2);
    expect(calculateCrowns(8, 7, 'won')).toBe(1);
  });

  it('funciona con porcentajes no enteros', () => {
    expect(calculateCrowns(18, 13, 'won')).toBe(2);
    expect(calculateCrowns(18, 14, 'won')).toBe(1);
  });

  it('garantiza una corona en una victoria con datos inválidos', () => {
    expect(calculateCrowns(0, 0, 'won')).toBe(1);
  });
});
