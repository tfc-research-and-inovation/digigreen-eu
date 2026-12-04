import { resourceTypeColor } from './resource-type-colors';

describe('resourceTypeColor', () => {
  it('returns the badge classes for a known type', () => {
    expect(resourceTypeColor('Deliverable')).toBe('bg-blue-100 text-blue-800');
    expect(resourceTypeColor('Policy Brief')).toBe('bg-amber-100 text-amber-800');
  });

  it('falls back to gray for an unknown type', () => {
    expect(resourceTypeColor('Something else')).toBe('bg-gray-100 text-gray-800');
  });
});
