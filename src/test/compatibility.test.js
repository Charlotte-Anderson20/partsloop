import { describe,it,expect } from 'vitest';
import { scoreCompatibility,getMatchLabel } from '../lib/compatibility';
describe('compatibility scoring',()=>{
  it('scores exact category and overlapping model terms',()=>{
    const result=scoreCompatibility({category:'Power',name:'12V DC adapter',condition:'Tested working',compatibility:'5.5mm barrel connector'},{category:'Power',terms:'12V 5.5mm connector'});
    expect(result.score).toBeGreaterThanOrEqual(75);
    expect(result.reasons).toContain('Category matches');
  });
  it('explains uncertainty for untested parts',()=>{
    const result=scoreCompatibility({category:'Computer',name:'Cooling fan',condition:'Untested',compatibility:''},{category:'Computer',terms:'fan'});
    expect(result.uncertainty).toMatch(/untested/i);
  });
  it('maps scores to cautious labels',()=>{
    expect(getMatchLabel(80)).toBe('Strong potential match');
    expect(getMatchLabel(50)).toBe('Possible match');
    expect(getMatchLabel(10)).toBe('Low match');
  });
});
