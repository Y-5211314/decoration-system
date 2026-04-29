// 客户详情页面
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from 'react-native';
import { Screen } from '@/components/Screen';
import {
  SoftCard,
  StatusTag,
  SectionHeader,
  Loading,
  PrimaryButton,
  IconContainer,
} from '@/components/SoftComponents';
import { theme, formatCurrency, formatDate, getStatusLabel } from '@/utils/theme';
import { getCustomer, getCustomerFollows, addFollowRecord, updateCustomer } from '@/services/api';
import { FontAwesome6 } from '@expo/vector-icons';
import { useSafeRouter, useSafeSearchParams } from '@/hooks/useSafeRouter';

interface Customer {
  id: number;
  name: string;
  phone: string;
  address: string;
  house_type: string;
  area: number;
  style_preference: string;
  budget: number;
  channel: string;
  stage: string;
  owner?: { real_name: string };
  created_at: string;
}

interface FollowRecord {
  id: number;
  content: string;
  next_follow_date: string;
  user?: { real_name: string };
  created_at: string;
}

const stageOptions = [
  { value: 'intention', label: '意向客户' },
  { value: 'measuring', label: '量房中' },
  { value: 'design', label: '设计中' },
  { value: 'quoting', label: '报价中' },
  { value: 'contract', label: '已签约' },
];

export default function CustomerDetailScreen() {
  const router = useSafeRouter();
  const { id } = useSafeSearchParams<{ id: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [follows, setFollows] = useState<FollowRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [followContent, setFollowContent] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [customerData, followsData] = await Promise.all([
        getCustomer(Number(id)),
        getCustomerFollows(Number(id)),
      ]);
      setCustomer(customerData);
      setFollows(followsData);
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleAddFollow = async () => {
    if (!followContent.trim()) return;
    try {
      await addFollowRecord(Number(id), { content: followContent, user_id: 1 });
      setModalVisible(false);
      setFollowContent('');
      loadData();
    } catch (error) {
      console.error('添加跟进失败:', error);
    }
  };

  const handleChangeStage = async (newStage: string) => {
    try {
      await updateCustomer(Number(id), { stage: newStage });
      loadData();
    } catch (error) {
      console.error('更新阶段失败:', error);
    }
  };

  if (loading) {
    return <Screen><Loading /></Screen>;
  }

  if (!customer) {
    return <Screen><Text>客户不存在</Text></Screen>;
  }

  return (
    <Screen safeAreaEdges={['top', 'left', 'right']} backgroundColor={theme.colors.background}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 头部信息 */}
        <SoftCard style={styles.headerCard}>
          <View style={styles.headerTop}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{customer.name.charAt(0)}</Text>
            </View>
            <View style={styles.headerInfo}>
              <Text style={styles.customerName}>{customer.name}</Text>
              <Text style={styles.customerPhone}>
                <FontAwesome6 name="phone" size={14} color={theme.colors.textSecondary} /> {customer.phone}
              </Text>
            </View>
            <StatusTag status={customer.stage} label={getStatusLabel(customer.stage)} />
          </View>

          {/* 阶段切换 */}
          <View style={styles.stageSelector}>
            {stageOptions.map((stage) => (
              <TouchableOpacity
                key={stage.value}
                style={[styles.stageChip, customer.stage === stage.value && styles.stageChipActive]}
                onPress={() => handleChangeStage(stage.value)}
              >
                <Text style={[styles.stageChipText, customer.stage === stage.value && styles.stageChipTextActive]}>
                  {stage.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </SoftCard>

        {/* 基本信息 */}
        <SectionHeader title="基本信息" />
        <SoftCard>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>户型</Text>
              <Text style={styles.infoValue}>{customer.house_type || '-'}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>面积</Text>
              <Text style={styles.infoValue}>{customer.area ? `${customer.area}m²` : '-'}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>预算</Text>
              <Text style={[styles.infoValue, { color: theme.colors.success }]}>
                {customer.budget ? formatCurrency(customer.budget) : '-'}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>风格</Text>
              <Text style={styles.infoValue}>{customer.style_preference || '-'}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>渠道</Text>
              <Text style={styles.infoValue}>{customer.channel || '-'}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>负责人</Text>
              <Text style={styles.infoValue}>{customer.owner?.real_name || '-'}</Text>
            </View>
          </View>
          {customer.address && (
            <View style={styles.addressRow}>
              <FontAwesome6 name="location-dot" size={14} color={theme.colors.textSecondary} />
              <Text style={styles.addressText}>{customer.address}</Text>
            </View>
          )}
        </SoftCard>

        {/* 跟进记录 */}
        <View style={styles.followHeader}>
          <SectionHeader title="跟进记录" />
          <TouchableOpacity style={styles.addFollowButton} onPress={() => setModalVisible(true)}>
            <FontAwesome6 name="plus" size={14} color={theme.colors.primary} />
            <Text style={styles.addFollowText}>添加</Text>
          </TouchableOpacity>
        </View>

        {follows.length === 0 ? (
          <SoftCard>
            <Text style={styles.emptyText}>暂无跟进记录</Text>
          </SoftCard>
        ) : (
          follows.map((follow, index) => (
            <SoftCard key={follow.id} style={styles.followCard}>
              <View style={styles.followHeader}>
                <View style={styles.followUser}>
                  <View style={styles.followAvatar}>
                    <Text style={styles.followAvatarText}>{(follow.user?.real_name || 'U').charAt(0)}</Text>
                  </View>
                  <Text style={styles.followUserName}>{follow.user?.real_name || '未知用户'}</Text>
                </View>
                <Text style={styles.followDate}>{formatDate(follow.created_at)}</Text>
              </View>
              <Text style={styles.followContent}>{follow.content}</Text>
              {follow.next_follow_date && (
                <View style={styles.nextFollow}>
                  <FontAwesome6 name="clock" size={12} color={theme.colors.primary} />
                  <Text style={styles.nextFollowText}>下次跟进: {formatDate(follow.next_follow_date)}</Text>
                </View>
              )}
            </SoftCard>
          ))
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* 添加跟进弹窗 */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <TouchableOpacity
            style={styles.modalBackground}
            activeOpacity={1}
            onPress={() => setModalVisible(false)}
          />
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>添加跟进记录</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <FontAwesome6 name="xmark" size={20} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.formLabel}>跟进内容 *</Text>
              <TextInput
                style={styles.textArea}
                placeholder="请输入跟进内容..."
                placeholderTextColor={theme.colors.textPlaceholder}
                multiline
                numberOfLines={4}
                value={followContent}
                onChangeText={setFollowContent}
              />
            </View>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelButtonText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={handleAddFollow}>
                <Text style={styles.submitButtonText}>保存</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: theme.spacing.xl,
  },
  headerCard: {
    marginTop: 12,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.colors.white,
  },
  headerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.text,
  },
  customerPhone: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  stageSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  stageChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: theme.colors.surfacePressed,
    marginRight: 8,
    marginBottom: 8,
  },
  stageChipActive: {
    backgroundColor: theme.colors.primary,
  },
  stageChipText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  stageChipTextActive: {
    color: theme.colors.white,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  infoItem: {
    width: '50%',
    marginBottom: 14,
  },
  infoLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.text,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.surfacePressed,
  },
  addressText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text,
    marginLeft: 8,
  },
  followHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addFollowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: `${theme.colors.primary}15`,
    borderRadius: 12,
  },
  addFollowText: {
    fontSize: 13,
    color: theme.colors.primary,
    fontWeight: '600',
    marginLeft: 4,
  },
  followCard: {
    marginBottom: 12,
  },
  followUser: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  followAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  followAvatarText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.white,
  },
  followUserName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
  },
  followDate: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  followContent: {
    fontSize: 14,
    color: theme.colors.text,
    lineHeight: 20,
  },
  nextFollow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: theme.colors.surfacePressed,
  },
  nextFollowText: {
    fontSize: 12,
    color: theme.colors.primary,
    marginLeft: 6,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.textSecondary,
    paddingVertical: 20,
  },
  // 弹窗样式
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  modalContent: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.surfacePressed,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
  },
  modalBody: {
    padding: theme.spacing.xl,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 8,
  },
  textArea: {
    backgroundColor: theme.colors.surfacePressed,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: theme.colors.text,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: theme.spacing.xl,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.surfacePressed,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    marginRight: 12,
    backgroundColor: theme.colors.surfacePressed,
    borderRadius: 12,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  submitButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.white,
  },
});
