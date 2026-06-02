import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as servicoDAO from '../../database/dao/servicoDAO';
import { useApp } from '../../context/AppContext';
import { Servico } from '../../types';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import { colors, spacing } from '../../theme/colors';

export default function ServicoListScreen({ navigation }: any) {
  const { refreshKey } = useApp();
  const [servicos, setServicos] = useState<Servico[]>([]);

  useEffect(() => {
    setServicos(servicoDAO.buscarTodos());
  }, [refreshKey]);

  const renderItem = ({ item }: { item: Servico }) => (
    <Card>
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          <Ionicons name="star" size={22} color={colors.primary} />
        </View>
        <View style={styles.info}>
          <Text style={styles.nome}>{item.nome}</Text>
          <Text style={styles.codigo}>{item.codigo}</Text>
        </View>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={servicos}
        keyExtractor={(item) => item.codigo}
        renderItem={renderItem}
        contentContainerStyle={{ padding: spacing.lg }}
        ListEmptyComponent={<EmptyState icon="star-outline" title="Nenhum serviço" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceAlt },
  row: { flexDirection: 'row', alignItems: 'center' },
  iconWrap: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.infoLight, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
  info: { flex: 1 },
  nome: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
  codigo: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
});