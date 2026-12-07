import type { SQLiteDatabase } from 'expo-sqlite';

import type { Reporte } from '../components/ReporteItem';

// Lee los reportes. Si hay categoría, filtra con WHERE categoria = ?
export async function obtenerReportes(
  db: SQLiteDatabase,
  categoria: string
): Promise<Reporte[]> {
  if (categoria === 'Todas') {
    return await db.getAllAsync<Reporte>(
      'SELECT * FROM reportes ORDER BY resuelto ASC, id DESC'
    );
  }
  return await db.getAllAsync<Reporte>(
    'SELECT * FROM reportes WHERE categoria = ? ORDER BY resuelto ASC, id DESC',
    [categoria]
  );
}

export async function crearReporte(
  db: SQLiteDatabase,
  datos: { titulo: string; categoria: string; barrio: string }
): Promise<void> {
  const fechaActual = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO reportes (titulo, categoria, barrio, resuelto, creado_en)
     VALUES (?, ?, ?, 0, ?)`,
    [datos.titulo.trim(), datos.categoria.trim(), datos.barrio.trim(), fechaActual]
  );
}

export async function alternarResueltoReporte(
  db: SQLiteDatabase,
  id: number,
  resueltoActual: number
): Promise<void> {
  const nuevoEstado = resueltoActual ? 0 : 1;
  await db.runAsync('UPDATE reportes SET resuelto = ? WHERE id = ?', [nuevoEstado, id]);
}

export async function eliminarReporte(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM reportes WHERE id = ?', [id]);
}