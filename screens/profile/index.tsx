// 个人中心页面
import React, { useState, useCallback } from 'react';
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
  SectionHeader,
  Loading,
} from '@/components/SoftComponents';
import { theme, formatCurrency } from '@/utils/theme';
import { getCurrentUser, getFinanceStats } from '@/services/api';
import { FontAwesome6 } from '@expo/vector-icons';

interface User {
  id: number;
  username: string;
  real_name: string;
  phone: string;
  role: string;
  avatar?: string;
}

interface FinanceStats {
  totalReceipts: number;
  totalPayments: number;
  totalProfit: number;
  pendingReceipts: number;
  pendingPayments: number;
}

const roleLabels: Record<string, string> = {
  admin: '管理员',
  manager: '项目经理',
  designer: '设计师',
  worker: '工长',
  owner: '业主',
};

const menuItems = [
  { icon: 'sack-dollar', label: '收款记录', route: '/profile', desc: '查看收款明细' },
  { icon: 'file-invoice-dollar', label: '付款记录', route: '/profile', desc: '管理付款账单' },
  { icon: 'gear', label: '系统设置', route: '/profile', desc: '应用偏好设置' },
  { icon: 'circle-question', label: '帮助中心', route: '/profile', desc: '使用指南与FAQ' },
];

export default function ProfileScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [financeStats, setFinanceStats] = useState<FinanceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [userData, financeData] = await Promise.all([
        getCurrentUser(),
        getFinanceStats(),
      ]);
      setUser(userData);
      setFinanceStats(financeData);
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
        {/* 用户信息卡片 */}
        <SoftCard style={styles.userCard}>
          <View style={styles.userHeader}>
            <View style={styles.avatar}>
              <FontAwesome6 name="user" size={32} color={theme.colors.white} />
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user?.real_name || '未知用户'}</Text>
              <Text style={styles.userRole}>{roleLabels[user?.role || 'worker'] || '普通员工'}</Text>
            </View>
            <TouchableOpacity style={styles.editButton}>
              <FontAwesome6 name="pen" size={16} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>
          <View style={styles.userContact}>
            <View style={styles.contactItem}>
              <FontAwesome6 name="phone" size={14} color={theme.colors.textSecondary} />
              <Text style={styles.contactText}>{user?.phone || '-'}</Text>
            </View>
            <View style={styles.contactItem}>
              <FontAwesome6 name="at" size={14} color={theme.colors.textSecondary} />
              <Text style={styles.contactText}>{user?.username || '-'}</Text>
            </View>
          </View>
        </SoftCard>

        {/* 财务概览 */}
        <SectionHeader title="财务概览" />
        <View style={styles.financeRow}>
          <SoftCard style={styles.financeCard}>
            <View style={styles.financeHeader}>
              <View style={[styles.financeIcon, { backgroundColor: `${theme.colors.success}15` }]}>
                <FontAwesome6 name="arrow-trend-up" size={18} color={theme.colors.success} />
              </View>
            </View>
            <Text style={styles.financeValue}>{formatCurrency(financeStats?.totalReceipts)}</Text>
            <Text style={styles.financeLabel}>累计收款</Text>
          </SoftCard>
          <SoftCard style={styles.financeCard}>
            <View style={styles.financeHeader}>
              <View style={[styles.financeIcon, { backgroundColor: `${theme.colors.danger}15` }]}>
                <FontAwesome6 name="arrow-trend-down" size={18} color={theme.colors.danger} />
              </View>
            </View>
            <Text style={[styles.financeValue, { color: theme.colors.danger }]}>
              {formatCurrency(financeStats?.totalPayments)}
            </Text>
            <Text style={styles.financeLabel}>累计付款</Text>
          </SoftCard>
        </View>
        <SoftCard style={styles.profitCard}>
          <View style={styles.profitContent}>
            <View>
              <Text style={styles.profitLabel}>项目利润</Text>
              <Text style={styles.profitValue}>{formatCurrency(financeStats?.totalProfit)}</Text>
            </View>
            <View style={styles.profitDetail}>
              <View style={styles.profitItem}>
                <Text style={styles.profitItemLabel}>待收款</Text>
                <Text style={styles.profitItemValue}>{formatCurrency(financeStats?.pendingReceipts)}</Text>
              </View>
              <View style={styles.profitItem}>
                <Text style={styles.profitItemLabel}>待付款</Text>
                <Text style={[styles.profitItemValue, { color: theme.colors.warning }]}>
                  {formatCurrency(financeStats?.pendingPayments)}
                </Text>
              </View>
            </View>
          </View>
        </SoftCard>

        {/* 功能菜单 */}
        <SectionHeader title="功能菜单" />
        <SoftCard noPadding>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.label}
              style={[
                styles.menuItem,
                index < menuItems.length - 1 && styles.menuItemBorder
              ]}
            >
              <View style={styles.menuIcon}>
                <FontAwesome6 name={item.icon as any} size={18} color={theme.colors.primary} />
              </View>
              <View style={styles.menuContent}>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.menuDesc}>{item.desc}</Text>
              </View>
              <FontAwesome6 name="chevron-right" size={16} color={theme.colors.textPlaceholder} />
            </TouchableOpacity>
          ))}
        </SoftCard>

        {/* 版本信息 */}
        <View style={styles.version}>
          <Text style={styles.versionText}>装修公司管理系统 v1.0.0</Text>
          <Text style={styles.versionSubtext}>让装修管理更简单</Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: theme.spacing.xl,
  },
  userCard: {
    marginTop: 12,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.text,
  },
  userRole: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  editButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${theme.colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userContact: {
    flexDirection: 'row',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  contactText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginLeft: 6,
  },
  financeRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  financeCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 4,
  },
  financeHeader: {
    marginBottom: 12,
  },
  financeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  financeValue: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.colors.text,
  },
  financeLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  profitCard: {
    marginBottom: 8,
  },
  profitContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profitLabel: {
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  profitValue: {
    fontSize: 24,
    fontWeight: '800',
    color: theme.colors.success,
    marginTop: 4,
  },
  profitDetail: {
    alignItems: 'flex-end',
  },
  profitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  profitItemLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginRight: 8,
  },
  profitItemValue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
  },
  teamScroll: {
    marginBottom: 16,
  },
  teamMember: {
    alignItems: 'center',
    marginRight: 20,
    width: 70,
  },
  memberAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  memberAvatarAvailable: {
    backgroundColor: theme.colors.success,
  },
  memberName: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 2,
  },
  memberSkill: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  memberStatus: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: theme.colors.surfacePressed,
  },
  memberStatusAvailable: {
    backgroundColor: `${theme.colors.success}15`,
  },
  memberStatusText: {
    fontSize: 10,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.surfacePressed,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: `${theme.colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  menuContent: {
    flex: 1,
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.text,
  },
  menuDesc: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  version: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  versionText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  versionSubtext: {
    fontSize: 12,
    color: theme.colors.textPlaceholder,
    marginTop: 4,
  },
});
