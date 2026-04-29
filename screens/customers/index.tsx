// 客户管理页面
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Screen } from '@/components/Screen';
import {
  SoftCard,
  IconContainer,
  StatusTag,
  SectionHeader,
  PrimaryButton,
  Loading,
  EmptyState,
} from '@/components/SoftComponents';
import { theme, getStatusLabel, getStatusColor } from '@/utils/theme';
import { getCustomers, createCustomer } from '@/services/api';
import { FontAwesome6 } from '@expo/vector-icons';
import { useSafeRouter } from '@/hooks/useSafeRouter';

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

const stageOptions = [
  { value: 'intention', label: '意向客户' },
  { value: 'measuring', label: '量房中' },
  { value: 'design', label: '设计中' },
  { value: 'quoting', label: '报价中' },
  { value: 'contract', label: '已签约' },
];

const channelOptions = ['网络推广', '朋友推荐', '线下活动', '电话营销', '其他'];
const houseTypeOptions = ['一室', '两室', '三室', '四室', '别墅', '其他'];

export default function CustomersScreen() {
  const router = useSafeRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    house_type: '',
    area: '',
    style_preference: '',
    budget: '',
    channel: '',
  });

  const loadData = useCallback(async () => {
    try {
      const data = await getCustomers();
      setCustomers(data);
    } catch (error) {
      console.error('加载客户失败:', error);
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

  const filteredCustomers = customers.filter((c) => {
    const matchSearch = !searchText ||
      c.name.includes(searchText) ||
      c.phone.includes(searchText) ||
      c.address?.includes(searchText);
    const matchStage = !selectedStage || c.stage === selectedStage;
    return matchSearch && matchStage;
  });

  const handleCreateCustomer = async () => {
    if (!formData.name || !formData.phone) {
      return;
    }
    try {
      await createCustomer({
        ...formData,
        area: formData.area ? parseFloat(formData.area) : null,
        budget: formData.budget ? parseFloat(formData.budget) : null,
      });
      setModalVisible(false);
      setFormData({
        name: '',
        phone: '',
        address: '',
        house_type: '',
        area: '',
        style_preference: '',
        budget: '',
        channel: '',
      });
      loadData();
    } catch (error) {
      console.error('创建客户失败:', error);
    }
  };

  if (loading) {
    return <Screen><Loading /></Screen>;
  }

  return (
    <Screen safeAreaEdges={['top', 'left', 'right']} backgroundColor={theme.colors.background}>
      {/* 搜索栏 */}
      <View style={styles.header}>
        <Text style={styles.title}>客户管理</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
          <FontAwesome6 name="plus" size={18} color={theme.colors.white} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInput}>
          <FontAwesome6 name="magnifying-glass" size={16} color={theme.colors.textPlaceholder} />
          <TextInput
            style={styles.searchText}
            placeholder="搜索客户姓名、电话、地址..."
            placeholderTextColor={theme.colors.textPlaceholder}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      </View>

      {/* 阶段筛选 */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <TouchableOpacity
          style={[styles.filterChip, !selectedStage && styles.filterChipActive]}
          onPress={() => setSelectedStage(null)}
        >
          <Text style={[styles.filterChipText, !selectedStage && styles.filterChipTextActive]}>全部</Text>
        </TouchableOpacity>
        {stageOptions.map((stage) => (
          <TouchableOpacity
            key={stage.value}
            style={[styles.filterChip, selectedStage === stage.value && styles.filterChipActive]}
            onPress={() => setSelectedStage(stage.value)}
          >
            <Text style={[styles.filterChipText, selectedStage === stage.value && styles.filterChipTextActive]}>
              {stage.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      </View>

      {/* 客户列表 */}
      <FlatList
        data={filteredCustomers}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <SoftCard
            onPress={() => router.push('/customer-detail', { id: item.id })}
            style={styles.customerCard}
          >
            <View style={styles.customerHeader}>
              <View style={styles.customerAvatar}>
                <Text style={styles.customerAvatarText}>{item.name.charAt(0)}</Text>
              </View>
              <View style={styles.customerInfo}>
                <Text style={styles.customerName}>{item.name}</Text>
                <Text style={styles.customerPhone}>
                  <FontAwesome6 name="phone" size={12} color={theme.colors.textSecondary} /> {item.phone}
                </Text>
              </View>
              <StatusTag status={item.stage} label={getStatusLabel(item.stage)} />
            </View>
            <View style={styles.customerBody}>
              <View style={styles.customerTag}>
                <FontAwesome6 name="house" size={12} color={theme.colors.textSecondary} />
                <Text style={styles.customerTagText}>{item.house_type || '-'}</Text>
              </View>
              <View style={styles.customerTag}>
                <FontAwesome6 name="ruler-combined" size={12} color={theme.colors.textSecondary} />
                <Text style={styles.customerTagText}>{item.area ? `${item.area}m²` : '-'}</Text>
              </View>
              <View style={styles.customerTag}>
                <FontAwesome6 name="coins" size={12} color={theme.colors.textSecondary} />
                <Text style={styles.customerTagText}>{item.budget ? `¥${(item.budget / 10000).toFixed(0)}万` : '-'}</Text>
              </View>
            </View>
            {item.address && (
              <View style={styles.customerAddress}>
                <FontAwesome6 name="location-dot" size={12} color={theme.colors.textSecondary} />
                <Text style={styles.customerAddressText} numberOfLines={1}>{item.address}</Text>
              </View>
            )}
          </SoftCard>
        )}
        ListEmptyComponent={
          <EmptyState message="暂无客户数据" />
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
      />

      {/* 新增客户弹窗 */}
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
              <Text style={styles.modalTitle}>新增客户</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <FontAwesome6 name="xmark" size={20} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>姓名 *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="请输入客户姓名"
                  placeholderTextColor={theme.colors.textPlaceholder}
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>电话 *</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="请输入联系电话"
                  placeholderTextColor={theme.colors.textPlaceholder}
                  keyboardType="phone-pad"
                  value={formData.phone}
                  onChangeText={(text) => setFormData({ ...formData, phone: text })}
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>地址</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="请输入房屋地址"
                  placeholderTextColor={theme.colors.textPlaceholder}
                  value={formData.address}
                  onChangeText={(text) => setFormData({ ...formData, address: text })}
                />
              </View>
              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1, marginRight: 12 }]}>
                  <Text style={styles.formLabel}>户型</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="如: 三室两厅"
                    placeholderTextColor={theme.colors.textPlaceholder}
                    value={formData.house_type}
                    onChangeText={(text) => setFormData({ ...formData, house_type: text })}
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>面积(m²)</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="如: 120"
                    placeholderTextColor={theme.colors.textPlaceholder}
                    keyboardType="numeric"
                    value={formData.area}
                    onChangeText={(text) => setFormData({ ...formData, area: text })}
                  />
                </View>
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>预算</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="如: 250000"
                  placeholderTextColor={theme.colors.textPlaceholder}
                  keyboardType="numeric"
                  value={formData.budget}
                  onChangeText={(text) => setFormData({ ...formData, budget: text })}
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>获客渠道</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="如: 网络推广"
                  placeholderTextColor={theme.colors.textPlaceholder}
                  value={formData.channel}
                  onChangeText={(text) => setFormData({ ...formData, channel: text })}
                />
              </View>
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleCreateCustomer}
              >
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
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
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
  listContent: {
    paddingHorizontal: theme.spacing.xl,
    paddingBottom: 120,
  },
  customerCard: {
    padding: theme.spacing.md,
  },
  customerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  customerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  customerAvatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.white,
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  customerPhone: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  customerBody: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  customerTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfacePressed,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 8,
  },
  customerTagText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginLeft: 4,
  },
  customerAddress: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customerAddressText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginLeft: 4,
    flex: 1,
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
    maxHeight: '85%',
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
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: theme.colors.surfacePressed,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: theme.colors.text,
  },
  formRow: {
    flexDirection: 'row',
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
