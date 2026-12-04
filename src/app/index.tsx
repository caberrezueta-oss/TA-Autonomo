import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import * as SQLite from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ReporteItem, { Reporte } from '../components/ReporteItem';

const CATEGORIAS = ['Basura', 'Agua', 'Aire', 'Áreas verdes'];

// La base se abre y se crea la tabla una sola vez
let conexion: Promise<SQLite.SQLiteDatabase> | null = null;

function obtenerDB() {
  if (!conexion) {
    conexion = (async () => {
      const db = await SQLite.openDatabaseAsync('ecoreporte.db');
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS reportes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          titulo TEXT NOT NULL,
          categoria TEXT NOT NULL,
          barrio TEXT NOT NULL DEFAULT '',
          resuelto INTEGER NOT NULL DEFAULT 0
        );
      `);
      return db;
    })();
  }
  return conexion;
}

export default function ReportesScreen() {
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState('');
  const [barrio, setBarrio] = useState('');
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      const db = await obtenerDB();
      // Pendientes primero, y dentro de cada grupo el más nuevo arriba
      const filas = await db.getAllAsync<Reporte>(
        'SELECT * FROM reportes ORDER BY resuelto ASC, id DESC'
      );
      setReportes(filas);
    } catch {
      setError('No se pudieron cargar los reportes');
    }
  }, []);

  // Se ejecuta cada vez que se entra a la pestaña
  useFocusEffect(
    useCallback(() => {
      cargar();
      AsyncStorage.getItem('perfil')
        .then((texto) => setBarrio(texto ? JSON.parse(texto).barrio : ''))
        .catch(() => setError('No se pudo leer el perfil'));
    }, [cargar])
  );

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
      const db = await obtenerDB();
      // Los ? evitan la inyección SQL: el texto se guarda como texto
      await db.runAsync(
        'INSERT INTO reportes (titulo, categoria, barrio) VALUES (?, ?, ?)',
        [titulo.trim(), categoria, barrio.trim()]
      );
      setTitulo('');
      setCategoria('');
      await cargar();
    } catch {
      setError('No se pudo guardar el reporte');
    }
  }

  async function resolver(reporte: Reporte) {
    try {
      const db = await obtenerDB();
      await db.runAsync('UPDATE reportes SET resuelto = ? WHERE id = ?', [
        reporte.resuelto ? 0 : 1,
        reporte.id,
      ]);
      await cargar();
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
            const db = await obtenerDB();
            await db.runAsync('DELETE FROM reportes WHERE id = ?', [reporte.id]);
            await cargar();
          } catch {
            setError('No se pudo eliminar el reporte');
          }
        },
      },
    ]);
  }

  const pendientes = reportes.filter((r) => !r.resuelto).length;

  return (
    <SafeAreaView style={styles.pantalla}>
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
            <TextInput style={styles.input} placeholder="Título del reporte" placeholderTextColor="#64748b"
              value={titulo} onChangeText={setTitulo} />
            <TextInput style={styles.input} placeholder="Barrio" placeholderTextColor="#64748b"
              value={barrio} onChangeText={setBarrio} />
            <View style={styles.chips}>
              {CATEGORIAS.map((c) => (
                <Pressable key={c} style={[styles.chip, categoria === c && styles.chipActivo]}
                  onPress={() => setCategoria(c)}>
                  <Text style={categoria === c ? styles.textoBoton : styles.textoChip}>{c}</Text>
                </Pressable>
              ))}
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Pressable style={styles.boton} onPress={agregar}>
              <Text style={styles.textoBoton}>Agregar reporte</Text>
            </Pressable>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#fff' },
  contenido: { padding: 16, paddingBottom: 100 },
  formulario: { gap: 10, marginBottom: 16 },
  encabezado: { fontSize: 24, fontWeight: 'bold', color: '#0f172a' },
  contador: { color: '#64748b' },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 12, color: '#0f172a' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#16a34a', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  chipActivo: { backgroundColor: '#16a34a' },
  textoChip: { color: '#16a34a' },
  error: { color: '#dc2626' },
  boton: { backgroundColor: '#16a34a', padding: 14, borderRadius: 8, alignItems: 'center' },
  textoBoton: { color: '#fff', fontWeight: 'bold' },
  vacio: { textAlign: 'center', color: '#64748b', marginTop: 24 },
});