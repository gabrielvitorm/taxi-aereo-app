import React from 'react';
import { View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

// Placeholders — Gabriel substituirá por imports reais na Task 8
const FuncionarioListScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Funcionários</Text></View>;
const FuncionarioFormScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Cadastro</Text></View>;
const FuncionarioDetailScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Detalhes</Text></View>;
const CarteiraScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Carteira</Text></View>;

// Placeholders — Marcelo substituirá por imports reais no seu PR
const AlocacaoListScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Alocações (em breve)</Text></View>;
const AlocacaoFormScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Nova Alocação (em breve)</Text></View>;
const AlocacaoDetailScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Detalhe (em breve)</Text></View>;
const ClienteListScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Clientes (em breve)</Text></View>;
const ClienteFormScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Cliente Form (em breve)</Text></View>;
const ClienteDetailScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Cliente Detalhe (em breve)</Text></View>;
const DependenteFormScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Dependente (em breve)</Text></View>;

// Placeholders — Pedro substituirá por imports reais no seu PR
const HangarListScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Hangares (em breve)</Text></View>;
const HangarFormScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Hangar Form (em breve)</Text></View>;
const AviaoListScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Aviões (em breve)</Text></View>;
const AviaoFormScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Avião Form (em breve)</Text></View>;
const ServicoListScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Serviços (em breve)</Text></View>;
const RelatorioScreen = () => <View style={{flex:1,justifyContent:'center',alignItems:'center'}}><Text>Relatórios (em breve)</Text></View>;

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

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
              FuncionariosTab: 'people-outline', FrotaTab: 'airplane-outline',
              AlocacoesTab: 'calendar-outline', ClientesTab: 'person-circle-outline', MaisTab: 'apps-outline',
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
