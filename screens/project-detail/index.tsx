// 项目详情页面
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Modal,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from 'react-native';
import { useSafeRouter, useSafeSearchParams } from '@/hooks/useSafeRouter';
import { Screen } from '@/components/Screen';
import {
  StatusTag,
  SectionHeader,
  Loading,
} from '@/components/SoftComponents';
import { theme, formatCurrency, formatDate, getStatusLabel } from '@/utils/theme';
import { getProject, getProjectProcesses, updateProcess } from '@/services/api';
import { FontAwesome6 } from '@expo/vector-icons';

interface Project {
  id: number;
  project_no: string;
  name: string;
  status: string;
  progress: number;
  start_date: string;
  end_date: string;
  total_amount: number;
  customer?: { name: string; phone: string; address: string };
  designer?: { real_name: string };
  manager?: { real_name: string };
}

interface Process {
  id: number;
  name: string;
  order_num: number;
  status: string;
  planned_start_date: string;
  planned_end_date: string;
  actual_start_date: string;
  actual_end_date: string;
  notes: string;
}

export default function ProjectDetailScreen() {
  const router = useSafeRouter();
  const { id } = useSafeSearchParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [processes, setProcesses] = useState<Process[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedProcess, setSelectedProcess] = useState<Process | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [processNotes, setProcessNotes] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [projectData, processesData] = await Promise.all([
        getProject(Number(id)),
        getProjectProcesses(Number(id)),
      ]);
      setProject(projectData);
      setProcesses(processesData);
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

  const handleUpdateProcess = async () => {
    if (!selectedProcess) return;
    try {
      const newStatus = selectedProcess.status === 'pending' ? 'in_progress' :
                        selectedProcess.status === 'in_progress' ? 'completed' : 'completed';
      await updateProcess(Number(id), selectedProcess.id, {
        status: newStatus,
        notes: processNotes,
        actual_start_date: newStatus === 'in_progress' ? new Date().toISOString().split('T')[0] : null,
        actual_end_date: newStatus === 'completed' ? new Date().toISOString().split('T')[0] : null,
      });
      setModalVisible(false);
      setProcessNotes('');
      loadData();
    } catch (error) {
      console.error('更新工序失败:', error);
    }
  };

  if (loading) {
    return <Screen><Loading /></Screen>;
  }

  if (!project) {
    return <Screen><Text>项目不存在</Text></Screen>;
  }

  return (
    <Screen safeAreaEdges={['top', 'left', 'right']} backgroundColor={theme.colors.background}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 项目头部 */}
        <View style={styles.headerCard}>
          <View style={styles.headerTop}>
            <View style={styles.headerInfo}>
              <Text style={styles.projectName}>{project.name}</Text>
              <Text style={styles.projectNo}>{project.project_no}</Text>
            </View>
            <StatusTag status={project.status} label={getStatusLabel(project.status)} />
          </View>

          {/* 进度条 */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>整体进度</Text>
              <Text style={styles.progressValue}>{project.progress || 0}%</Text>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${project.progress || 0}%` },
                  { backgroundColor: project.status === 'completed' ? theme.colors.success : theme.colors.primary }
                ]}
              />
            </View>
          </View>

          {/* 时间信息 */}
          <View style={styles.dateRow}>
            <View style={styles.dateItem}>
              <FontAwesome6 name="calendar" size={14} color={theme.colors.textSecondary} />
              <Text style={styles.dateLabel}>开始日期</Text>
              <Text style={styles.dateValue}>{formatDate(project.start_date)}</Text>
            </View>
            <View style={styles.dateDivider} />
            <View style={styles.dateItem}>
              <FontAwesome6 name="calendar-check" size={14} color={theme.colors.textSecondary} />
              <Text style={styles.dateLabel}>结束日期</Text>
              <Text style={styles.dateValue}>{formatDate(project.end_date)}</Text>
            </View>
          </View>
        </View>

        {/* 客户信息 */}
        <SectionHeader title="客户信息" />
        <View style={styles.headerCard}>
          <View style={styles.infoRow}>
            <FontAwesome6 name="user" size={16} color={theme.colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>客户姓名</Text>
              <Text style={styles.infoValue}>{project.customer?.name || '-'}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <FontAwesome6 name="phone" size={16} color={theme.colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>联系电话</Text>
              <Text style={styles.infoValue}>{project.customer?.phone || '-'}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <FontAwesome6 name="location-dot" size={16} color={theme.colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>施工地址</Text>
              <Text style={styles.infoValue}>{project.customer?.address || '-'}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <FontAwesome6 name="sack-dollar" size={16} color={theme.colors.success} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>合同金额</Text>
              <Text style={[styles.infoValue, { color: theme.colors.success }]}>
                {formatCurrency(project.total_amount)}
              </Text>
            </View>
          </View>
        </View>

        {/* 团队成员 */}
        <SectionHeader title="项目团队" />
        <View style={styles.teamRow}>
          <View style={styles.teamMember}>
            <View style={[styles.teamAvatar, { backgroundColor: theme.colors.primary }]}>
              <FontAwesome6 name="pen-nib" size={16} color={theme.colors.white} />
            </View>
            <Text style={styles.teamLabel}>设计师</Text>
            <Text style={styles.teamName}>{project.designer?.real_name || '-'}</Text>
          </View>
          <View style={styles.teamMember}>
            <View style={[styles.teamAvatar, { backgroundColor: theme.colors.secondary }]}>
              <FontAwesome6 name="helmet-safety" size={16} color={theme.colors.white} />
            </View>
            <Text style={styles.teamLabel}>工长</Text>
            <Text style={styles.teamName}>{project.manager?.real_name || '-'}</Text>
          </View>
        </View>

        {/* 施工工序 */}
        <SectionHeader title="施工工序" />
        {processes.map((process, index) => (
          <TouchableOpacity
            key={process.id}
            activeOpacity={0.8}
            onPress={() => {
              if (process.status !== 'completed') {
                setSelectedProcess(process);
                setProcessNotes(process.notes || '');
                setModalVisible(true);
              }
            }}
            style={process.status === 'completed'
              ? [styles.processCard, { opacity: 0.7 }]
              : styles.processCard}
          >
            <View style={styles.processHeader}>
              <View style={styles.processOrder}>
                <View style={[
                  styles.orderBadge,
                  process.status === 'completed' && styles.orderBadgeCompleted,
                  process.status === 'in_progress' && styles.orderBadgeActive
                ]}>
                  {process.status === 'completed' ? (
                    <FontAwesome6 name="check" size={12} color={theme.colors.white} />
                  ) : (
                    <Text style={[
                      styles.orderNumber,
                      process.status === 'in_progress' && styles.orderNumberActive
                    ]}>{process.order_num}</Text>
                  )}
                </View>
                {index < processes.length - 1 && (
                  <View style={[
                    styles.orderLine,
                    process.status === 'completed' && styles.orderLineCompleted
                  ]} />
                )}
              </View>
              <View style={styles.processContent}>
                <View style={styles.processTitle}>
                  <Text style={[
                    styles.processName,
                    process.status === 'completed' && styles.processNameCompleted
                  ]}>{process.name}</Text>
                  <StatusTag
                    status={process.status}
                    label={getStatusLabel(process.status)}
                  />
                </View>
                <View style={styles.processDates}>
                  <Text style={styles.processDate}>
                    <FontAwesome6 name="calendar" size={11} color={theme.colors.textSecondary} />
                    {' '}计划: {formatDate(process.planned_start_date)} ~ {formatDate(process.planned_end_date)}
                  </Text>
                </View>
                {process.actual_start_date && (
                  <View style={styles.processDates}>
                    <Text style={styles.processDate}>
                      <FontAwesome6 name="clock" size={11} color={theme.colors.primary} />
                      {' '}实际: {formatDate(process.actual_start_date)}
                      {process.actual_end_date ? ` ~ ${formatDate(process.actual_end_date)}` : ' 进行中'}
                    </Text>
                  </View>
                )}
                {process.notes && (
                  <View style={styles.processNotes}>
                    <Text style={styles.processNotesText}>{process.notes}</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        ))}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* 更新工序弹窗 */}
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
              <Text style={styles.modalTitle}>更新工序状态</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <FontAwesome6 name="xmark" size={20} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.processLabel}>{selectedProcess?.name}</Text>
              <View style={styles.statusButtons}>
                {selectedProcess?.status === 'pending' && (
                  <TouchableOpacity
                    style={[styles.statusButton, styles.statusButtonActive]}
                    onPress={handleUpdateProcess}
                  >
                    <FontAwesome6 name="play" size={16} color={theme.colors.white} />
                    <Text style={styles.statusButtonText}>开始施工</Text>
                  </TouchableOpacity>
                )}
                {selectedProcess?.status === 'in_progress' && (
                  <TouchableOpacity
                    style={[styles.statusButton, styles.statusButtonComplete]}
                    onPress={handleUpdateProcess}
                  >
                    <FontAwesome6 name="check" size={16} color={theme.colors.white} />
                    <Text style={styles.statusButtonText}>完成验收</Text>
                  </TouchableOpacity>
                )}
              </View>
              <Text style={styles.formLabel}>备注</Text>
              <TextInput
                style={styles.textArea}
                placeholder="请输入备注信息..."
                placeholderTextColor={theme.colors.textPlaceholder}
                multiline
                numberOfLines={3}
                value={processNotes}
                onChangeText={setProcessNotes}
              />
            </View>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelButtonText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={handleUpdateProcess}>
                <Text style={styles.submitButtonText}>确认更新</Text>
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
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  headerInfo: {},
  projectName: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.text,
  },
  projectNo: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  progressSection: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  progressValue: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  progressBar: {
    height: 10,
    backgroundColor: theme.colors.surfacePressed,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateItem: {
    flex: 1,
    alignItems: 'center',
  },
  dateLabel: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  dateValue: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text,
    marginTop: 2,
  },
  dateDivider: {
    width: 1,
    height: 40,
    backgroundColor: theme.colors.surfacePressed,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  infoContent: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.text,
    marginTop: 2,
  },
  teamRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  teamMember: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: theme.colors.white,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 4,
  },
  teamAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  teamLabel: {
    fontSize: 11,
    color: theme.colors.textSecondary,
  },
  teamName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginTop: 2,
  },
  processCard: {
    marginBottom: 8,
    padding: 14,
  },
  processCardCompleted: {
    opacity: 0.7,
  },
  processHeader: {
    flexDirection: 'row',
  },
  processOrder: {
    alignItems: 'center',
    marginRight: 14,
  },
  orderBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.surfacePressed,
    justifyContent: 'center',
    alignItems: 'center',
  },
  orderBadgeCompleted: {
    backgroundColor: theme.colors.success,
  },
  orderBadgeActive: {
    backgroundColor: theme.colors.primary,
  },
  orderNumber: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.textSecondary,
  },
  orderNumberActive: {
    color: theme.colors.white,
  },
  orderLine: {
    width: 2,
    height: 40,
    backgroundColor: theme.colors.surfacePressed,
    marginTop: 4,
  },
  orderLineCompleted: {
    backgroundColor: theme.colors.success,
  },
  processContent: {
    flex: 1,
  },
  processTitle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  processName: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.text,
  },
  processNameCompleted: {
    color: theme.colors.textSecondary,
    textDecorationLine: 'line-through',
  },
  processDates: {
    marginBottom: 4,
  },
  processDate: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  processNotes: {
    marginTop: 6,
    padding: 8,
    backgroundColor: theme.colors.surfacePressed,
    borderRadius: 8,
  },
  processNotesText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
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
  processLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 16,
  },
  statusButtons: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginRight: 12,
  },
  statusButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  statusButtonComplete: {
    backgroundColor: theme.colors.success,
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.white,
    marginLeft: 8,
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
    minHeight: 80,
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
