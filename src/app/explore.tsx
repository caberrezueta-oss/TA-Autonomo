import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { type Reporte } from '../components/ReporteItem';
import { obtenerReportes } from '../db/reportes';

const CATEGORIAS = ['Basura', 'Agua', 'Aire', 'Áreas verdes'];

export default function ExploreScreen() {
  const db = useSQLiteContext();
  const [reportes, setReportes] = useState<Reporte[]>([]);

  const cargarResumen = useCallback(async () => {
    try {
      setReportes(await obtenerReportes(db, 'Todas'));
    } catch {
      setReportes([]);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      cargarResumen();
    }, [cargarResumen])
  );

  const total = reportes.length;
  const resueltos = reportes.filter((r) => Boolean(r.resuelto)).length;
  const pendientes = total - resueltos;

  return (
    <ScrollView style={styles.contenedor} contentContainerStyle={styles.contenido}>
      <Text style={styles.titulo}>Resumen de reportes</Text>

      <View style={styles.metricasFila}>
        <View style={styles.tarjetaMetrica}>
          <Text style={styles.numero}>{total}</Text>
          <Text style={styles.etiquetaMetrica}>Total</Text>
        </View>
        <View style={styles.tarjetaMetrica}>
          <Text style={[styles.numero, { color: '#DC2626' }]}>{pendientes}</Text>
          <Text style={styles.etiquetaMetrica}>Pendientes</Text>
        </View>
        <View style={styles.tarjetaMetrica}>
          <Text style={[styles.numero, { color: '#15803D' }]}>{resueltos}</Text>
          <Text style={styles.etiquetaMetrica}>Resueltos</Text>
        </View>
      </View>

      <Text style={styles.subtitulo}>Por categoría</Text>

      {CATEGORIAS.map((cat) => {
        const cantidad = reportes.filter((r) => r.categoria === cat).length;
        return (
          <View key={cat} style={styles.filaCategoria}>
            <Text style={styles.nombreCategoria}>{cat}</Text>
            <Text style={styles.cantidadCategoria}>{cantidad}</Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#F8FAFC' },
  contenido: { padding: 16, paddingBottom: 100, gap: 12 },
  titulo: { fontSize: 22, fontWeight: '700', color: '#0F172A' },
  metricasFila: { flexDirection: 'row', gap: 10 },
  tarjetaMetrica: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  numero: { fontSize: 22, fontWeight: '700', color: '#15803D' },
  etiquetaMetrica: { fontSize: 12, color: '#64748B' },
  subtitulo: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginTop: 4 },
  filaCategoria: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 12,
  },
  nombreCategoria: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  cantidadCategoria: { fontSize: 15, fontWeight: '700', color: '#15803D' },
});