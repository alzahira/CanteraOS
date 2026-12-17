import { describe, expect, it } from 'vitest';
import { players, attendanceCounts, filterPlayers, initialFees, feeCounts, registerPayment } from './data';
describe('Reglas de la demo', () => {
  it('muestra 16 jugadores: 11 confirmados, 2 bajas y 3 pendientes', () => { expect(players).toHaveLength(16); expect(attendanceCounts(players)).toEqual({ confirmed: 11, absent: 2, pending: 3 }); });
  it('filtra exclusivamente los 3 pendientes', () => { const rows = filterPlayers(players, 'Pendiente', ''); expect(rows).toHaveLength(3); expect(rows.every(p => p.status === 'Pendiente')).toBe(true); });
  it('busca por nombre sin distinguir mayúsculas', () => { expect(filterPlayers(players, 'Todos', 'LUCAS').map(p => p.name)).toEqual(['Lucas García']); });
  it('registrar un cobro cambia la cuota a pagada y actualiza los contadores', () => { const unpaid = initialFees.find(r => !r.paid); if (!unpaid) throw new Error('Falta cuota pendiente'); const before = feeCounts(initialFees); const after = registerPayment(initialFees, unpaid.id); expect(after.find(r => r.id === unpaid.id)?.paid).toBe(true); expect(feeCounts(after)).toEqual({ paid: before.paid + 1, pending: before.pending - 1, collected: before.collected + unpaid.amount }); expect(registerPayment(after, unpaid.id)).toEqual(after); });
});
