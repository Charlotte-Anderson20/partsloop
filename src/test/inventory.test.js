import { describe,it,expect } from 'vitest';
import { getReservedQuantity,getAvailableQuantity,canReserve } from '../lib/inventory';
const part={id:'a',quantity:10};
const reservations=[{part_id:'a',quantity:3,status:'reserved'},{part_id:'a',quantity:2,status:'collected'},{part_id:'a',quantity:4,status:'cancelled'}];
describe('inventory availability',()=>{
  it('counts only active holds',()=>expect(getReservedQuantity(reservations,'a')).toBe(5));
  it('calculates available stock without going negative',()=>expect(getAvailableQuantity(part,reservations)).toBe(5));
  it('validates positive integer quantities against availability',()=>{
    expect(canReserve(part,reservations,5)).toBe(true);
    expect(canReserve(part,reservations,6)).toBe(false);
    expect(canReserve(part,reservations,0)).toBe(false);
    expect(canReserve(part,reservations,1.5)).toBe(false);
  });
});
