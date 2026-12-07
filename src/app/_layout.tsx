import { Tabs } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { Text } from 'react-native';

import { migrarBaseDeDatos } from '../db/database';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="ecoreporte_v2.db" onInit={migrarBaseDeDatos}>
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: '#15803D' },
          headerTintColor: '#FFFFFF',
          tabBarActiveTintColor: '#15803D',
          tabBarInactiveTintColor: '#64748B',
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Reportes',
            tabBarIcon: () => <Text style={{ fontSize: 20 }}>📋</Text>,
          }}
        />
        <Tabs.Screen
          name="perfil"
          options={{
            title: 'Mi perfil',
            tabBarIcon: () => <Text style={{ fontSize: 20 }}>👤</Text>,
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            title: 'Resumen',
            tabBarIcon: () => <Text style={{ fontSize: 20 }}>📊</Text>,
          }}
        />
      </Tabs>
    </SQLiteProvider>
  );
}