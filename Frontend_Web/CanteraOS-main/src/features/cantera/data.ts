export type Attendance = 'Confirmado' | 'Baja' | 'Pendiente';
export type Player = { id: number; name: string; position: string; status: Attendance; response: string };
const names = ['Lucas García', 'Mateo Fernández', 'Hugo Martínez', 'Daniel López', 'Pablo Sánchez', 'Adrián Pérez', 'Mario Ruiz', 'Diego Gómez', 'Álvaro Martín', 'Nicolás Martín', 'Leo Jiménez', 'Bruno Díaz', 'Javier Moreno', 'Óscar Muñoz', 'Marcos Alonso', 'David Romero'];
const positions = ['Portero', 'Defensa', 'Defensa', 'Defensa', 'Defensa', 'Centrocampista', 'Centrocampista', 'Centrocampista', 'Delantero', 'Delantero', 'Delantero', 'Portero', 'Defensa', 'Centrocampista', 'Delantero', 'Defensa'];
export const players: Player[] = names.map((name, i) => ({ id: i + 1, name, position: positions[i] ?? 'Defensa', status: i < 11 ? 'Confirmado' : i < 13 ? 'Baja' : 'Pendiente', response: i < 11 ? (i % 3 === 0 ? 'Hoy, 09:12' : i % 3 === 1 ? 'Ayer, 18:45' : 'Ayer, 20:30') : i < 13 ? 'Ayer, 19:15' : 'Sin respuesta' }));
export const attendanceCounts = (rows: Player[]) => ({ confirmed: rows.filter(p => p.status === 'Confirmado').length, absent: rows.filter(p => p.status === 'Baja').length, pending: rows.filter(p => p.status === 'Pendiente').length });
export const filterPlayers = (rows: Player[], status: string, search: string) => rows.filter(p => (status === 'Todos' || p.status === status) && p.name.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es')));
export type Fee = { id: number; name: string; team: string; amount: number; paid: boolean };
export const initialFees: Fee[] = names.slice(0, 12).map((name, i) => ({ id: i + 1, name, team: 'Infantil A', amount: 35, paid: i < 8 }));
export const registerPayment = (rows: Fee[], id: number) => rows.map(row => row.id === id ? { ...row, paid: true } : row);
export const feeCounts = (rows: Fee[]) => ({ paid: rows.filter(r => r.paid).length, pending: rows.filter(r => !r.paid).length, collected: rows.filter(r => r.paid).reduce((n, r) => n + r.amount, 0) });
export type Match = { rival: string; date: string; time: string; field: string };
export const initialMatch: Match = { rival: 'Atlético Norte', date: '2026-10-17', time: '10:30', field: 'Campo Municipal' };
export function matchDate(match: Match) { return new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${match.date}T12:00:00`)); }
