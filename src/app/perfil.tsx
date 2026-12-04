import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CLAVE = 'perfil';

export default function PerfilScreen() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [barrio, setBarrio] = useState('');
  const [saludo, setSaludo] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    async function cargar() {
      try {
        const texto = await AsyncStorage.getItem(CLAVE);
        if (!texto) return;
        const p = JSON.parse(texto);
        setNombre(p.nombre);
        setCorreo(p.correo);
        setBarrio(p.barrio);
        setSaludo(p.nombre);
      } catch {
        setError('No se pudo cargar el perfil');
      }
    }
    cargar();
  }, []);

  async function guardar() {
    setError('');
    setMensaje('');
    if (nombre.trim().length < 3) {
      setError('El nombre debe tener mínimo 3 caracteres');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      setError('El formato del correo no es válido');
      return;
    }
    try {
      const perfil = { nombre: nombre.trim(), correo: correo.trim(), barrio: barrio.trim() };
      await AsyncStorage.setItem(CLAVE, JSON.stringify(perfil));
      setSaludo(perfil.nombre);
      setMensaje('Perfil guardado en el teléfono');
    } catch {
      setError('No se pudo guardar el perfil');
    }
  }

  async function borrar() {
    try {
      await AsyncStorage.removeItem(CLAVE);
      setNombre('');
      setCorreo('');
      setBarrio('');
      setSaludo('');
      setError('');
      setMensaje('Perfil borrado');
    } catch {
      setError('No se pudo borrar el perfil');
    }
  }

  return (
    <SafeAreaView style={styles.pantalla}>
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <Text style={styles.encabezado}>Mi perfil</Text>
        {saludo ? <Text style={styles.saludo}>¡Hola, {saludo}!</Text> : null}

        <TextInput style={styles.input} placeholder="Nombre" placeholderTextColor="#64748b"
          value={nombre} onChangeText={setNombre} />
        <TextInput style={styles.input} placeholder="Correo" placeholderTextColor="#64748b"
          value={correo} onChangeText={setCorreo} keyboardType="email-address" autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Barrio" placeholderTextColor="#64748b"
          value={barrio} onChangeText={setBarrio} />

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {mensaje ? <Text style={styles.exito}>{mensaje}</Text> : null}

        <Pressable style={styles.boton} onPress={guardar}>
          <Text style={styles.textoBoton}>Guardar perfil</Text>
        </Pressable>
        <Pressable style={[styles.boton, styles.peligro]} onPress={borrar}>
          <Text style={styles.textoBoton}>Borrar perfil</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#fff' },
  contenido: { padding: 16, paddingBottom: 100, gap: 10 },
  encabezado: { fontSize: 24, fontWeight: 'bold', color: '#0f172a' },
  saludo: { fontSize: 18, color: '#16a34a' },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 12, color: '#0f172a' },
  error: { color: '#dc2626' },
  exito: { color: '#16a34a' },
  boton: { backgroundColor: '#16a34a', padding: 14, borderRadius: 8, alignItems: 'center' },
  peligro: { backgroundColor: '#dc2626' },
  textoBoton: { color: '#fff', fontWeight: 'bold' },
});