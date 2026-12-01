import { describe, expect, it } from 'vitest';
import { displayNameFrom } from './account-name';

describe('displayNameFrom', () => {
  it('déduit le prénom de la partie locale de l’e-mail', () => {
    expect(displayNameFrom('awa@example.fr')).toBe('Awa');
  });

  it('coupe sur les séparateurs et garde le premier bloc', () => {
    expect(displayNameFrom('awa.diallo@example.fr')).toBe('Awa');
    expect(displayNameFrom('lucas_martin@example.fr')).toBe('Lucas');
  });

  it('retire les chiffres de fin', () => {
    expect(displayNameFrom('mariam92@example.fr')).toBe('Mariam');
  });

  it('préfère un prénom présent dans les métadonnées', () => {
    expect(displayNameFrom('awa@example.fr', { first_name: 'Awatef' })).toBe('Awatef');
    expect(displayNameFrom('x@example.fr', { full_name: 'Lucas Martin' })).toBe('Lucas');
  });

  it('a un repli neutre quand rien n’est exploitable', () => {
    expect(displayNameFrom('')).toBe('Chef');
    expect(displayNameFrom(null)).toBe('Chef');
  });
});
