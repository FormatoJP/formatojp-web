import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAppUrlSearch, buildArtworkShareUrl, parseAppUrlState } from './urlState';

test('parseAppUrlState parses tabs, valid artwork IDs, and sizes', () => {
  assert.deepEqual(parseAppUrlState(''), {
    tab: 'inicio',
    artworkId: null,
    size: null,
  });

  assert.deepEqual(parseAppUrlState('?tab=taller'), {
    tab: 'taller',
    artworkId: null,
    size: null,
  });

  assert.deepEqual(parseAppUrlState('?obra=aut-09&medida=50x70'), {
    tab: 'autoctono',
    artworkId: 'aut-09',
    size: '50x70',
  });

  assert.deepEqual(parseAppUrlState('?tab=ciudad-secreta&obra=ciu-01&medida=60x80'), {
    tab: 'ciudad-secreta',
    artworkId: 'ciu-01',
    size: '60x80',
  });
});

test('parseAppUrlState safely ignores unknown tabs, artworks, and sizes', () => {
  assert.deepEqual(parseAppUrlState('?tab=invalido&obra=no-existe&medida=99x99'), {
    tab: 'inicio',
    artworkId: null,
    size: null,
  });
});

test('buildAppUrlSearch and buildArtworkShareUrl build clean deep links', () => {
  assert.equal(buildAppUrlSearch({ tab: 'inicio' }), '');
  assert.equal(buildAppUrlSearch({ tab: 'autoctono' }), '?tab=autoctono');
  assert.equal(
    buildAppUrlSearch({ tab: 'autoctono', artworkId: 'aut-09', size: '40x60' }),
    '?tab=autoctono&obra=aut-09&medida=40x60',
  );

  assert.equal(
    buildArtworkShareUrl('https://formatojp.com', '/', 'aut-09', '50x70'),
    'https://formatojp.com/?tab=autoctono&obra=aut-09&medida=50x70',
  );
});
