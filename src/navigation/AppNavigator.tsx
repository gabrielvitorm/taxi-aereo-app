import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import FuncionarioListScreen from '../screens/funcionarios/FuncionarioListScreen';
import FuncionarioFormScreen from '../screens/funcionarios/FuncionarioFormScreen';
import FuncionarioDetailScreen from '../screens/funcionarios/FuncionarioDetailScreen';
import CarteiraScreen from '../screens/funcionarios/CarteiraScreen';
import AlocacaoListScreen from '../screens/alocacoes/AlocacaoListScreen';
import AlocacaoFormScreen from '../screens/alocacoes/AlocacaoFormScreen';
import AlocacaoDetailScreen from '../screens/alocacoes/AlocacaoDetailScreen';
import ClienteListScreen from '../screens/clientes/ClienteListScreen';
import ClienteFormScreen from '../screens/clientes/ClienteFormScreen';
import ClienteDetailScreen from '../screens/clientes/ClienteDetailScreen';
import DependenteFormScreen from '../screens/clientes/DependenteFormScreen';
import HangarListScreen from '../screens/frota/HangarListScreen';
import HangarFormScreen from '../screens/frota/HangarFormScreen';
import AviaoListScreen from '../screens/frota/AviaoListScreen';
import AviaoFormScreen from '../screens/frota/AviaoFormScreen';
import ServicoListScreen from '../screens/servicos/ServicoListScreen';
import RelatorioScreen from '../screens/relatorios/RelatorioScreen';

const Stack = createNativeStackNavigator() as any;
const Tab = createBottomTabNavigator() as any;

const defaultStackOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: '#FFF',
  headerTitleStyle: { fontWeight: '600' as const },
};

function FuncionariosStack() {
  return (
    <Stack.Navigator screenOptions={defaultStackOptions}>
      <Stack.Screen name="FuncionarioList" component={FuncionarioListScreen} options={{ title: 'Funcionários' }} />
      <Stack.Screen name="FuncionarioForm" component={FuncionarioFormScreen} options={{ title: 'Cadastro' }} />
      <Stack.Screen name="FuncionarioDetail" component={FuncionarioDetailScreen} options={{ title: 'Detalhes' }} />
      <Stack.Screen name="Carteira" component={CarteiraScreen} options={{ title: 'Carteira de Piloto' }} />
    </Stack.Navigator>
  );
}

function FrotaStack() {
  return (
    <Stack.Navigator screenOptions={defaultStackOptions}>
      <Stack.Screen name="HangarList" component={HangarListScreen} options={{ title: 'Hangares' }} />
      <Stack.Screen name="HangarForm" component={HangarFormScreen} options={{ title: 'Hangar' }} />
      <Stack.Screen name="AviaoList" component={AviaoListScreen} options={{ title: 'Aviões' }} />
      <Stack.Screen name="AviaoForm" component={AviaoFormScreen} options={{ title: 'Avião' }} />
    </Stack.Navigator>
  );
}

function AlocacoesStack() {
  return (
    <Stack.Navigator screenOptions={defaultStackOptions}>
      <Stack.Screen name="AlocacaoList" component={AlocacaoListScreen} options={{ title: 'Alocações' }} />
      <Stack.Screen name="AlocacaoForm" component={AlocacaoFormScreen} options={{ title: 'Nova Alocação' }} />
      <Stack.Screen name="AlocacaoDetail" component={AlocacaoDetailScreen} options={{ title: 'Detalhes' }} />
    </Stack.Navigator>
  );
}

function ClientesStack() {
  return (
    <Stack.Navigator screenOptions={defaultStackOptions}>
      <Stack.Screen name="ClienteList" component={ClienteListScreen} options={{ title: 'Clientes' }} />
      <Stack.Screen name="ClienteForm" component={ClienteFormScreen} options={{ title: 'Cadastro' }} />
      <Stack.Screen name="ClienteDetail" component={ClienteDetailScreen} options={{ title: 'Detalhes' }} />
      <Stack.Screen name="DependenteForm" component={DependenteFormScreen} options={{ title: 'Dependente' }} />
    </Stack.Navigator>
  );
}

function MaisStack() {
  return (
    <Stack.Navigator screenOptions={defaultStackOptions}>
      <Stack.Screen name="ServicoList" component={ServicoListScreen} options={{ title: 'Serviços Extras' }} />
      <Stack.Screen name="Relatorio" component={RelatorioScreen} options={{ title: 'Relatórios' }} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, paddingTop: 6 },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '500' as const },
          tabBarIcon: ({ color, size }) => {
            const map: Record<string, string> = {
              FuncionariosTab: 'people-outline',
              FrotaTab: 'airplane-outline',
              AlocacoesTab: 'calendar-outline',
              ClientesTab: 'person-circle-outline',
              MaisTab: 'apps-outline',
            };
            return <Ionicons name={(map[route.name] || 'help') as any} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="FuncionariosTab" component={FuncionariosStack} options={{ title: 'Equipe' }} />
        <Tab.Screen name="FrotaTab" component={FrotaStack} options={{ title: 'Frota' }} />
        <Tab.Screen name="AlocacoesTab" component={AlocacoesStack} options={{ title: 'Voos' }} />
        <Tab.Screen name="ClientesTab" component={ClientesStack} options={{ title: 'Clientes' }} />
        <Tab.Screen name="MaisTab" component={MaisStack} options={{ title: 'Mais' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
