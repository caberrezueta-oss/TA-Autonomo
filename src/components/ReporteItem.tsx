import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

export type Reporte = {
  id: number;
  titulo: string;
  categoria: string;
  barrio: string;
  resuelto: number; // SQLite guarda 0 o 1
};

type Props = {
  reporte: Reporte;
  onResolver: (reporte: Reporte) => void;
  onEliminar: (reporte: Reporte) => void;
};

export default function ReporteItem({ reporte, onResolver, onEliminar }: Props) {
  const hecho = reporte.resuelto === 1;
  const etiquetaCategoria = reporte.categoria;

  function confirmarEliminar() {
    Alert.alert(
      'Eliminar reporte',
      `¿Seguro que deseas eliminar "${reporte.titulo}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => onEliminar(reporte),
        },
      ]
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.info}>
        <Text style={[styles.titulo, hecho && styles.tachado]}>{reporte.titulo}</Text>
        <Text style={styles.detalle}>
          {etiquetaCategoria}
          {reporte.barrio ? ` · ${reporte.barrio}` : ''}
        </Text>
      </View>

      <Pressable
        style={[styles.boton, styles.ok]}
        onPress={() => onResolver(reporte)}
      >
        <Text style={styles.icono}>✓</Text>
      </Pressable>

      <Pressable
        style={[styles.boton, styles.borrar]}
        onPress={confirmarEliminar}
      >
        <Text style={styles.icono}>✕</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    marginBottom: 8,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
  },
  info: { flex: 1 },
  titulo: { fontSize: 16, fontWeight: '600', color: '#0f172a' },
  tachado: { textDecorationLine: 'line-through', color: '#94a3b8' },
  detalle: { marginTop: 2, color: '#64748b' },
  boton: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  ok: { backgroundColor: '#16a34a' },
  borrar: { backgroundColor: '#dc2626' },
  icono: { color: '#fff', fontWeight: 'bold' },
});
