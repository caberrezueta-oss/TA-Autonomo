import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import ReporteItem, { type Reporte } from '../components/ReporteItem';
import {
  alternarResueltoReporte,
  crearReporte,
  eliminarReporte,
  obtenerReportes,
} from '../db/reportes';

const CLAVE_PERFIL = '@ecoreporte/perfil';
const CATEGORIAS = ['Basura', 'Agua', 'Aire', 'Áreas verdes'];

export default function ReportesScreen() {
  const db = useSQLiteContext();
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState('');
  const [barrio, setBarrio] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState<string>('Todas');
  const [error, setError] = useState('');

  const cargar = useCallback(
    async (categoriaActiva: string = filtroCategoria) => {
      try {
        const filas = await obtenerReportes(db, categoriaActiva);
        setReportes(filas);
      } catch {
        setError('No se pudieron cargar los reportes desde SQLite');
      }
    },
    [db, filtroCategoria]
  );

  useFocusEffect(
    useCallback(() => {
      cargar(filtroCategoria);
      AsyncStorage.getItem(CLAVE_PERFIL)
        .then((texto) => {
          if (!texto) return;
          const p = JSON.parse(texto);
          if (typeof p?.barrio === 'string' && p.barrio) {
            setBarrio(p.barrio);
          }
        })
        .catch(() => {});
    }, [cargar, filtroCategoria])
  );

  async function seleccionarFiltro(cat: string) {
    setFiltroCategoria(cat);
    await cargar(cat);
  }

  async function agregar() {
    setError('');
    if (titulo.trim().length < 5) {
      setError('El título debe tener mínimo 5 caracteres');
      return;
    }
    if (!categoria) {
      setError('Elige una categoría');
      return;
    }
    try {
      await crearReporte(db, { titulo, categoria, barrio });
      setTitulo('');
      setCategoria('');
      await cargar(filtroCategoria);
    } catch {
      setError('No se pudo guardar el reporte en SQLite');
    }
  }

  async function resolver(reporte: Reporte) {
    try {
      await alternarResueltoReporte(db, reporte.id, reporte.resuelto ? 1 : 0);
      await cargar(filtroCategoria);
    } catch {
      setError('No se pudo actualizar el reporte');
    }
  }

  function eliminar(reporte: Reporte) {
    Alert.alert('Eliminar reporte', `¿Eliminar "${reporte.titulo}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await eliminarReporte(db, reporte.id);
            await cargar(filtroCategoria);
          } catch {
            setError('No se pudo eliminar el reporte');
          }
        },
      },
    ]);
  }

  const pendientes = reportes.filter((r) => !r.resuelto).length;

  return (
    <View style={styles.pantalla}>
      <FlatList
        data={reportes}
        keyExtractor={(r) => String(r.id)}
        contentContainerStyle={styles.contenido}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <ReporteItem reporte={item} onResolver={resolver} onEliminar={eliminar} />
        )}
        ListEmptyComponent={<Text style={styles.vacio}>La lista está vacía</Text>}
        ListHeaderComponent={
          <View style={styles.formulario}>
            <Text style={styles.encabezado}>EcoReporte</Text>
            <Text style={styles.contador}>
              {reportes.length} reportes · {pendientes} pendientes
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Título del reporte"
              placeholderTextColor="#64748B"
              value={titulo}
              onChangeText={setTitulo}
            />
            <TextInput
              style={styles.input}
              placeholder="Barrio"
              placeholderTextColor="#64748B"
              value={barrio}
              onChangeText={setBarrio}
            />

            <View style={styles.chips}>
              {CATEGORIAS.map((c) => (
                <Pressable
                  key={c}
                  style={[styles.chip, categoria === c && styles.chipActivo]}
                  onPress={() => setCategoria(c)}
                >
                  <Text style={categoria === c ? styles.textoBoton : styles.textoChip}>{c}</Text>
                </Pressable>
              ))}
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable style={styles.boton} onPress={agregar}>
              <Text style={styles.textoBoton}>Agregar reporte</Text>
            </Pressable>

            <Text style={styles.subtituloFiltro}>Filtrar por categoría:</Text>
            <View style={styles.chips}>
              {['Todas', ...CATEGORIAS].map((cat) => (
                <Pressable
                  key={cat}
                  style={[styles.chipFiltro, filtroCategoria === cat && styles.chipFiltroActivo]}
                  onPress={() => seleccionarFiltro(cat)}
                >
                  <Text
                    style={
                      filtroCategoria === cat ? styles.textoBoton : styles.textoChipFiltro
                    }
                  >
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#F8FAFC' },
  contenido: { padding: 16, paddingBottom: 100 },
  formulario: { gap: 10, marginBottom: 16 },
  encabezado: { fontSize: 24, fontWeight: 'bold', color: '#0F172A' },
  contador: { color: '#64748B' },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 12,
    color: '#0F172A',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: '#16A34A',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#FFFFFF',
  },
  chipActivo: { backgroundColor: '#16A34A' },
  textoChip: { color: '#16A34A' },
  subtituloFiltro: { fontWeight: '600', color: '#334155', marginTop: 4 },
  chipFiltro: {
    borderWidth: 1,
    borderColor: '#475569',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#FFFFFF',
  },
  chipFiltroActivo: { backgroundColor: '#0F172A', borderColor: '#0F172A' },
  textoChipFiltro: { color: '#334155', fontSize: 13 },
  error: { color: '#DC2626' },
  boton: { backgroundColor: '#15803D', padding: 14, borderRadius: 8, alignItems: 'center' },
  textoBoton: { color: '#FFFFFF', fontWeight: 'bold' },
  vacio: { textAlign: 'center', color: '#64748B', marginTop: 24 },
});