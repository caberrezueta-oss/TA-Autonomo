import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const CLAVE_PERFIL = '@ecoreporte/perfil';

type Perfil = {
  nombre: string;
  barrio: string;
  correo: string;
};

const PERFIL_VACIO: Perfil = {
  nombre: '',
  barrio: '',
  correo: '',
};

export default function PerfilScreen() {
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_VACIO);
  const [saludo, setSaludo] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    async function cargar() {
      try {
        const texto = await AsyncStorage.getItem(CLAVE_PERFIL);
        if (!texto) return;
        const p = JSON.parse(texto);
        setPerfil({
          nombre: typeof p?.nombre === 'string' ? p.nombre : '',
          barrio: typeof p?.barrio === 'string' ? p.barrio : '',
          correo: typeof p?.correo === 'string' ? p.correo : '',
        });
        if (typeof p?.nombre === 'string') {
          setSaludo(p.nombre);
        }
      } catch {
        setError('No se pudo cargar el perfil');
      }
    }
    cargar();
  }, []);

  async function guardar() {
    setError('');
    setMensaje('');

    const nombreLimpio = perfil.nombre.trim();
    const barrioLimpio = perfil.barrio.trim();
    const correoLimpio = perfil.correo.trim();

    if (nombreLimpio.length < 3) {
      setError('El nombre debe tener mínimo 3 caracteres');
      return;
    }

    if (correoLimpio !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      setError('El formato del correo no es válido');
      return;
    }

    try {
      const limpio: Perfil = {
        nombre: nombreLimpio,
        barrio: barrioLimpio,
        correo: correoLimpio,
      };
      await AsyncStorage.setItem(CLAVE_PERFIL, JSON.stringify(limpio));
      setPerfil(limpio);
      setSaludo(limpio.nombre);
      setMensaje('Perfil guardado en el teléfono');
    } catch {
      setError('No se pudo guardar el perfil');
    }
  }

  async function borrar() {
    try {
      await AsyncStorage.removeItem(CLAVE_PERFIL);
      setPerfil(PERFIL_VACIO);
      setSaludo('');
      setError('');
      setMensaje('Perfil borrado');
    } catch {
      setError('No se pudo borrar el perfil');
    }
  }

  return (
    <ScrollView
      style={styles.contenedor}
      contentContainerStyle={styles.contenido}
      keyboardShouldPersistTaps="handled"
    >
      {saludo ? (
        <View style={styles.saludoBox}>
          <Text style={styles.saludoTexto}>¡Hola, {saludo}! 👋</Text>
        </View>
      ) : null}

      <Text style={styles.etiqueta}>Nombre *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej. Ana Pérez"
        placeholderTextColor="#64748B"
        value={perfil.nombre}
        onChangeText={(nombre) => setPerfil({ ...perfil, nombre })}
      />

      <Text style={styles.etiqueta}>Barrio predeterminado</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej. El Vergel, Yanuncay..."
        placeholderTextColor="#64748B"
        value={perfil.barrio}
        onChangeText={(barrio) => setPerfil({ ...perfil, barrio })}
      />

      <Text style={styles.etiqueta}>Correo (opcional)</Text>
      <TextInput
        style={styles.input}
        placeholder="ana@ejemplo.com"
        placeholderTextColor="#64748B"
        keyboardType="email-address"
        autoCapitalize="none"
        value={perfil.correo}
        onChangeText={(correo) => setPerfil({ ...perfil, correo })}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {mensaje ? <Text style={styles.exito}>{mensaje}</Text> : null}

      <Pressable style={styles.botonPrimario} onPress={guardar}>
        <Text style={styles.textoPrimario}>Guardar perfil</Text>
      </Pressable>

      <Pressable style={styles.botonSecundario} onPress={borrar}>
        <Text style={styles.textoSecundario}>Borrar perfil</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#F8FAFC' },
  contenido: { padding: 16, paddingBottom: 100, gap: 10 },
  saludoBox: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#16A34A',
    marginBottom: 6,
  },
  saludoTexto: { fontSize: 16, fontWeight: '700', color: '#15803D' },
  etiqueta: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    color: '#0F172A',
  },
  error: { color: '#DC2626', fontWeight: '600' },
  exito: { color: '#15803D', fontWeight: '600' },
  botonPrimario: {
    backgroundColor: '#15803D',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  textoPrimario: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  botonSecundario: {
    borderWidth: 1,
    borderColor: '#DC2626',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  textoSecundario: { color: '#DC2626', fontWeight: '600' },
});