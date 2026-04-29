// 项目管理页面
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Screen } from '@/components/Screen';
import {
  SoftCard,
  StatusTag,
  SectionHeader,
  Loading,
  EmptyState,
} from '@/components/SoftComponents';
import { theme, formatCurrency, formatDate, getStatusLabel } from '@/utils/theme';
import { getProjects } from '@/services/api';
import { FontAwesome6 } from '@expo/vector-icons';
import { useSafeRouter } from '@/hooks/useSafeRouter';

interface Project {
  id: number;
  project_no: string;
  name: string;
  status: string;
  progress: number;
  start_date: string;
  end_date: string;
  total_amount: number;
  customer?: { name: string; phone: string };
  manager?: { real_name: string };
  created_at: string;
}

const statusOptions = [
  { value: '', label: '全部' },
  { value: 'pending', label: '待施工' },
  { value: 'in_progress', label: '施工中' },
  { value: 'completed', label: '已竣工' },
];

export default function ProjectsScreen() {
  const router = useSafeRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  const loadData = useCallback(async () => {
    try {
      const data = await getProjects();
      setProjects(data);
    } catch (error) {
      console.error('加载项目失败:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const filteredProjects = projects.filter((p) => {
    const matchSearch = !searchText ||
      p.name.includes(searchText) ||
      p.project_no.includes(searchText) ||
      p.customer?.name?.includes(searchText);
    const matchStatus = !selectedStatus || p.status === selectedStatus;
    return matchSearch && matchStatus;
  });

  // 统计数据
  const stats = {
    total: projects.length,
    pending: projects.filter(p => p.status === 'pending').length,
    inProgress: projects.filter(p => p.status === 'in_progress').length,
    completed: projects.filter(p => p.status === 'completed').length,
  };

  if (loading) {
    return <Screen><Loading /></Screen>;
  }

  return (
    <Screen safeAreaEdges={['top', 'left', 'right']} backgroundColor={theme.colors.background}>
      {/* 头部 */}
      <View style={styles.header}>
        <Text style={styles.title}>项目管理</Text>
      </View>

      {/* 搜索栏 */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInput}>
          <FontAwesome6 name="magnifying-glass" size={16} color={theme.colors.textPlaceholder} />
          <TextInput
            style={styles.searchText}
            placeholder="搜索项目名称、编号、客户..."
            placeholderTextColor={theme.colors.textPlaceholder}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      </View>

      {/* 状态筛选 */}
      <View style={styles.filterContainer}>
        {statusOptions.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[styles.filterChip, selectedStatus === option.value && styles.filterChipActive]}
            onPress={() => setSelectedStatus(option.value)}
          >
            <Text style={[styles.filterChipText, selectedStatus === option.value && styles.filterChipTextActive]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 统计概览 */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{stats.total}</Text>
          <Text style={styles.statLabel}>全部项目</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: theme.colors.warning }]}>{stats.pending}</Text>
          <Text style={styles.statLabel}>待施工</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: theme.colors.primary }]}>{stats.inProgress}</Text>
          <Text style={styles.statLabel}>施工中</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: theme.colors.success }]}>{stats.completed}</Text>
          <Text style={styles.statLabel}>已竣工</Text>
        </View>
      </View>

      {/* 项目列表 */}
      <FlatList
        data={filteredProjects}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <SoftCard
            onPress={() => router.push('/project-detail', { id: item.id })}
            style={styles.projectCard}
          >
            {/* 项目头部 */}
            <View style={styles.projectHeader}>
              <View style={styles.projectInfo}>
                <Text style={styles.projectName}>{item.name}</Text>
                <Text style={styles.projectNo}>{item.project_no}</Text>
              </View>
              <StatusTag status={item.status} label={getStatusLabel(item.status)} />
            </View>

            {/* 客户信息 */}
            <View style={styles.projectCustomer}>
              <FontAwesome6 name="user" size={14} color={theme.colors.textSecondary} />
              <Text style={styles.projectCustomerText}>{item.customer?.name || '未知客户'}</Text>
            </View>

            {/* 进度条 */}
            <View style={styles.progressContainer}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>施工进度</Text>
                <Text style={styles.progressValue}>{item.progress || 0}%</Text>
              </View>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${item.progress || 0}%` },
                    { backgroundColor: item.status === 'completed' ? theme.colors.success : theme.colors.primary }
                  ]}
                />
              </View>
            </View>

            {/* 项目信息 */}
            <View style={styles.projectMeta}>
              <View style={styles.metaItem}>
                <FontAwesome6 name="calendar" size={12} color={theme.colors.textSecondary} />
                <Text style={styles.metaText}>
                  {formatDate(item.start_date)} ~ {formatDate(item.end_date)}
                </Text>
              </View>
              <View style={styles.metaItem}>
                <FontAwesome6 name="sack-dollar" size={12} color={theme.colors.success} />
                <Text style={[styles.metaText, { color: theme.colors.success }]}>
                  {formatCurrency(item.total_amount)}
                </Text>
              </View>
            </View>
          </SoftCard>
        )}
        ListEmptyComponent={
          <EmptyState message="暂无项目数据" />
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
    paddingTop: 12,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.text,
  },
  searchContainer: {
    paddingHorizontal: theme.spacing.xl,
    marginBottom: 12,
  },
  searchInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfacePressed,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: theme.colors.text,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.xl,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.colors.surfacePressed,
    marginRight: 10,
  },
  filterChipActive: {
    backgroundColor: theme.colors.primary,
  },
  filterChipText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: theme.colors.white,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: theme.spacing.xl,
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: theme.colors.surfacePressed,
  },
  listContent: {
    paddingHorizontal: theme.spacing.xl,
    paddingBottom: 120,
  },
  projectCard: {
    padding: theme.spacing.md,
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  projectInfo: {},
  projectName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  projectNo: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  projectCustomer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  projectCustomerText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginLeft: 6,
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  progressValue: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  progressBar: {
    height: 8,
    backgroundColor: theme.colors.surfacePressed,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  projectMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginLeft: 4,
  },
});
