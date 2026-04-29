// 首页工作台
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Screen } from '@/components/Screen';
import {
  SoftCard,
  IconContainer,
  StatusTag,
  SectionHeader,
  DataCard,
  Loading,
} from '@/components/SoftComponents';
import { theme, formatCurrency, formatDate, getStatusLabel } from '@/utils/theme';
import { getDashboardStats, getProjects, getFinanceStats } from '@/services/api';
import { FontAwesome6 } from '@expo/vector-icons';
import { useSafeRouter } from '@/hooks/useSafeRouter';

interface DashboardStats {
  customers: { total: number; byStage: Record<string, number> };
  projects: { total: number; pending: number; inProgress: number; completed: number; totalAmount: number };
  finance: { totalReceipts: number; totalPayments: number; totalProfit: number };
  todos: any[];
}

interface Project {
  id: number;
  name: string;
  status: string;
  progress: number;
  end_date: string;
  customer: { name: string };
  total_amount: number;
}

export default function HomeScreen() {
  const router = useSafeRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentProjects, setRecentProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [statsData, projectsData] = await Promise.all([
        getDashboardStats(),
        getProjects(),
      ]);
      setStats(statsData);
      setRecentProjects(projectsData.slice(0, 5));
    } catch (error) {
      console.error('加载数据失败:', error);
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

  if (loading) {
    return <Screen><Loading /></Screen>;
  }

  return (
    <Screen safeAreaEdges={['top', 'left', 'right']} backgroundColor={theme.colors.background}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* 头部 */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>您好，欢迎回来</Text>
            <Text style={styles.subtitle}>装修公司管理系统</Text>
          </View>
          <TouchableOpacity style={styles.avatar}>
            <FontAwesome6 name="user" size={20} color={theme.colors.white} />
          </TouchableOpacity>
        </View>

        {/* 统计卡片 */}
        <View style={styles.statsContainer}>
          <DataCard
            title="进行中项目"
            value={stats?.projects.inProgress || 0}
            subtitle={`共 ${stats?.projects.total || 0} 个项目`}
            icon={<FontAwesome6 name="folder-open" size={28} color={theme.colors.primary} />}
          />
          <DataCard
            title="本月收款"
            value={formatCurrency(stats?.finance.totalReceipts)}
            subtitle="已完成收款"
            icon={<FontAwesome6 name="sack-dollar" size={28} color={theme.colors.success} />}
          />
        </View>

        <View style={styles.statsContainer}>
          <DataCard
            title="客户总数"
            value={stats?.customers.total || 0}
            subtitle={`意向 ${stats?.customers.byStage.intention || 0} 个`}
            icon={<FontAwesome6 name="users" size={28} color={theme.colors.secondary} />}
          />
          <DataCard
            title="累计利润"
            value={formatCurrency(stats?.finance.totalProfit)}
            subtitle="收款 - 付款"
            icon={<FontAwesome6 name="chart-line" size={28} color={theme.colors.warning} />}
          />
        </View>

        {/* 快捷入口 */}
        <SectionHeader title="快捷入口" />
        <View style={styles.quickActions}>
          <QuickAction
            icon={<FontAwesome6 name="user-plus" size={22} color={theme.colors.primary} />}
            label="新增客户"
            onPress={() => router.push('/customers')}
          />
          <QuickAction
            icon={<FontAwesome6 name="folder-plus" size={22} color={theme.colors.primary} />}
            label="新建项目"
            onPress={() => router.push('/projects')}
          />
          <QuickAction
            icon={<FontAwesome6 name="chart-line" size={22} color={theme.colors.primary} />}
            label="财务报表"
            onPress={() => router.push('/profile')}
          />
          <QuickAction
            icon={<FontAwesome6 name="clipboard-list" size={22} color={theme.colors.primary} />}
            label="工单管理"
            onPress={() => router.push('/projects')}
          />
        </View>

        {/* 进行中项目 */}
        <SectionHeader
          title="进行中项目"
          action="查看全部"
          onAction={() => router.push('/projects')}
        />
        {recentProjects.filter(p => p.status === 'in_progress').length === 0 ? (
          <SoftCard>
            <Text style={styles.emptyText}>暂无进行中的项目</Text>
          </SoftCard>
        ) : (
          recentProjects
            .filter(p => p.status === 'in_progress')
            .map((project) => (
              <SoftCard
                key={project.id}
                onPress={() => router.push('/project-detail', { id: project.id })}
              >
                <View style={styles.projectHeader}>
                  <View style={styles.projectInfo}>
                    <Text style={styles.projectName}>{project.name}</Text>
                    <Text style={styles.projectCustomer}>
                      <FontAwesome6 name="user" size={12} color={theme.colors.textSecondary} /> {project.customer?.name || '未知客户'}
                    </Text>
                  </View>
                  <StatusTag status={project.status} label={getStatusLabel(project.status)} />
                </View>
                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${project.progress || 0}%` }]} />
                  </View>
                  <Text style={styles.progressText}>{project.progress || 0}%</Text>
                </View>
                <View style={styles.projectFooter}>
                  <Text style={styles.projectDate}>
                    <FontAwesome6 name="calendar" size={12} color={theme.colors.textSecondary} /> {formatDate(project.end_date)}
                  </Text>
                  <Text style={styles.projectAmount}>{formatCurrency(project.total_amount)}</Text>
                </View>
              </SoftCard>
            ))
        )}

        {/* 待办事项 */}
        {stats?.todos && stats.todos.length > 0 && (
          <>
            <SectionHeader title="待办事项" />
            {stats.todos.map((todo: any) => (
              <SoftCard key={todo.id} onPress={() => router.push('/project-detail', { id: todo.id })}>
                <View style={styles.todoItem}>
                  <View style={styles.todoIcon}>
                    <FontAwesome6 name="clipboard-list" size={18} color={theme.colors.primary} />
                  </View>
                  <View style={styles.todoContent}>
                    <Text style={styles.todoTitle}>{todo.name}</Text>
                    <Text style={styles.todoSubtitle}>
                      {todo.customer?.name} | 截止 {formatDate(todo.end_date)}
                    </Text>
                  </View>
                  <View style={styles.todoBadge}>
                    <Text style={styles.todoBadgeText}>{todo.progress}%</Text>
                  </View>
                </View>
              </SoftCard>
            ))}
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </Screen>
  );
}

// 快捷操作组件
function QuickAction({ icon, label, onPress }: { icon: React.ReactNode; label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.quickAction} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.quickActionIcon}>
        {icon}
      </View>
      <Text style={styles.quickActionLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: theme.spacing.xl,
    paddingBottom: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.textSecondary,
    paddingVertical: 20,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  quickAction: {
    alignItems: 'center',
    width: '22%',
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: `${theme.colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionLabel: {
    fontSize: 12,
    color: theme.colors.text,
    fontWeight: '500',
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  projectInfo: {
    flex: 1,
    marginRight: 12,
  },
  projectName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  projectCustomer: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: theme.colors.surfacePressed,
    borderRadius: 4,
    marginRight: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.primary,
    width: 40,
    textAlign: 'right',
  },
  projectFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  projectDate: {
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  projectAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.success,
  },
  todoItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  todoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: `${theme.colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  todoContent: {
    flex: 1,
  },
  todoTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.text,
  },
  todoSubtitle: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  todoBadge: {
    backgroundColor: `${theme.colors.primary}15`,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  todoBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.primary,
  },
});
