import { expect, test } from 'vitest';
import { checkCoordinates } from '../../src/features/coordinates/check';

test('边界、反序、歧义与越界', () => {
  for (const value of ['180,90', '-180 -90', '+116.4， 39.9']) {
    expect(checkCoordinates(value).state).toBe('valid');
  }
  expect(checkCoordinates('39.9,116.4').state).toBe('swap');
  expect(checkCoordinates('39.9,116.4', true)).toMatchObject({ lon: 116.4, lat: 39.9, state: 'valid' });
  expect(checkCoordinates('30, 60').state).toBe('ambiguous');
  expect(checkCoordinates('181,91').state).toBe('outside');
});

test('拒绝空值、额外字段、非十进制与非有限数', () => {
  for (const value of ['', ',5', '2,,3', '1 2 3', '0x10,1', 'NaN,3', '1e5 0', '9'.repeat(400)+' 1']) {
    expect(checkCoordinates(value).state).toBe('invalid');
  }
});
