// 柔和卡片风UI组件
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/utils/theme';

interface SoftCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  noPadding?: boolean;
}

// 凸起卡片（双层阴影）
export function SoftCard({ children, style, onPress, noPadding }: SoftCardProps) {
  const content = (
    <View style={[styles.cardOuter, style]}>
      <View style={[styles.cardInner, noPadding && styles.cardInnerNoPadding]}>
        {children}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.8} onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

// 渐变主按钮
export function PrimaryButton({ title, onPress, style, disabled }: {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled}
    >
      <LinearGradient
        colors={[theme.colors.primary, theme.colors.primaryGradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.primaryButton, disabled && styles.buttonDisabled, style]}
      >
        <Text style={styles.primaryButtonText}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// 次要按钮
export function SecondaryButton({ title, onPress, style }: {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.secondaryButton, style]}
    >
      <Text style={styles.secondaryButtonText}>{title}</Text>
    </TouchableOpacity>
  );
}

// 图标容器
export function IconContainer({ children, color = theme.colors.primary, size = 48 }: {
  children: React.ReactNode;
  color?: string;
  size?: number;
}) {
  return (
    <View style={[
      styles.iconContainer,
      { width: size, height: size, borderRadius: size / 2, backgroundColor: `${color}1F` }
    ]}>
      {children}
    </View>
  );
}

// 标签胶囊
export function Tag({ label, color = theme.colors.primary, backgroundColor }: {
  label: string;
  color?: string;
  backgroundColor?: string;
}) {
  const bg = backgroundColor || `${color}1A`;
  return (
    <View style={[styles.tag, { backgroundColor: bg }]}>
      <Text style={[styles.tagText, { color }]}>{label}</Text>
    </View>
  );
}

// 状态标签
export function StatusTag({ status, label }: { status: string; label?: string }) {
  const color = (theme as any).statusColors?.[status] || '#B2BEC3';
  return (
    <View style={[styles.statusTag, { backgroundColor: `${color}1A` }]}>
      <View style={[styles.statusDot, { backgroundColor: color }]} />
      <Text style={[styles.statusTagText, { color }]}>{label || status}</Text>
    </View>
  );
}

// 区块标题
export function SectionHeader({ title, action, onAction }: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && onAction && (
        <TouchableOpacity onPress={onAction}>
          <Text style={styles.sectionAction}>{action}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// 空状态
export function EmptyState({ message, icon }: { message: string; icon?: React.ReactNode }) {
  return (
    <View style={styles.emptyState}>
      {icon}
      <Text style={styles.emptyText}>{message}</Text>
    </View>
  );
}

// 加载中
export function Loading({ text = '加载中...' }: { text?: string }) {
  return (
    <View style={styles.loading}>
      <Text style={styles.loadingText}>{text}</Text>
    </View>
  );
}

// 横向信息卡
export function InfoCard({ icon, title, subtitle, right, onPress }: {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
}) {
  return (
    <SoftCard onPress={onPress} style={styles.infoCard}>
      <View style={styles.infoCardContent}>
        {icon && <View style={styles.infoCardIcon}>{icon}</View>}
        <View style={styles.infoCardText}>
          <Text style={styles.infoCardTitle} numberOfLines={1}>{title}</Text>
          {subtitle && <Text style={styles.infoCardSubtitle} numberOfLines={1}>{subtitle}</Text>}
        </View>
        {right && <View style={styles.infoCardRight}>{right}</View>}
      </View>
    </SoftCard>
  );
}

// 数据展示卡
export function DataCard({ title, value, subtitle, icon }: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
}) {
  return (
    <SoftCard style={styles.dataCard}>
      <View style={styles.dataCardContent}>
        <View style={styles.dataCardText}>
          <Text style={styles.dataCardTitle}>{title}</Text>
          <Text style={styles.dataCardValue}>{value}</Text>
          {subtitle && <Text style={styles.dataCardSubtitle}>{subtitle}</Text>}
        </View>
        {icon && <View style={styles.dataCardIcon}>{icon}</View>}
      </View>
    </SoftCard>
  );
}

const styles = StyleSheet.create({
  // 卡片样式
  cardOuter: {
    marginBottom: 16,
    borderRadius: theme.borderRadius.card,
    backgroundColor: theme.colors.surface,
    ...Platform.select({
      ios: {
        shadowColor: theme.colors.surface,
        shadowOffset: { width: 6, height: 6 },
        shadowOpacity: 0.7,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.5)',
      },
    }),
  },
  cardInner: {
    borderRadius: theme.borderRadius.card,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.lg,
  },
  cardInnerNoPadding: {
    padding: 0,
  },

  // 按钮
  primaryButton: {
    borderRadius: theme.borderRadius.button,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.body,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  secondaryButton: {
    borderRadius: theme.borderRadius.button,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfacePressed,
  },
  secondaryButtonText: {
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.body,
    fontWeight: '600',
  },

  // 图标容器
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  // 标签
  tag: {
    borderRadius: 9999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  tagText: {
    fontSize: theme.fontSize.caption,
    fontWeight: '600',
  },

  // 状态标签
  statusTag: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 9999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusTagText: {
    fontSize: theme.fontSize.small,
    fontWeight: '600',
  },

  // 区块标题
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: '700',
    color: theme.colors.text,
  },
  sectionAction: {
    fontSize: theme.fontSize.caption,
    color: theme.colors.primary,
    fontWeight: '600',
  },

  // 空状态
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 12,
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
  },

  // 加载
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: theme.fontSize.body,
    color: theme.colors.textSecondary,
  },

  // 信息卡
  infoCard: {
    padding: 0,
  },
  infoCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
  },
  infoCardIcon: {
    marginRight: 14,
  },
  infoCardText: {
    flex: 1,
  },
  infoCardTitle: {
    fontSize: theme.fontSize.body,
    fontWeight: '700',
    color: theme.colors.text,
  },
  infoCardSubtitle: {
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  infoCardRight: {},

  // 数据卡
  dataCard: {
    flex: 1,
    marginHorizontal: 6,
  },
  dataCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dataCardText: {},
  dataCardTitle: {
    fontSize: theme.fontSize.caption,
    color: theme.colors.textSecondary,
  },
  dataCardValue: {
    fontSize: theme.fontSize.title,
    fontWeight: '800',
    color: theme.colors.primary,
    marginTop: 4,
  },
  dataCardSubtitle: {
    fontSize: theme.fontSize.small,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  dataCardIcon: {},
});
