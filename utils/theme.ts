// 柔和卡片风主题配置
export const theme = {
  colors: {
    primary: '#6C63FF',
    primaryGradientEnd: '#896BFF',
    secondary: '#FF6584',
    background: '#F0F0F3',
    surface: '#F0F0F3',
    surfacePressed: '#E8E8EB',
    text: '#2D3436',
    textSecondary: '#636E72',
    textPlaceholder: '#B2BEC3',
    success: '#00B894',
    warning: '#FDCB6E',
    danger: '#FF6B6B',
    white: '#FFFFFF',
  },
  shadows: {
    cardDark: {
      shadowColor: '#D1D9E6',
      shadowOffset: { width: 6, height: 6 },
      shadowOpacity: 0.7,
      shadowRadius: 8,
      elevation: 6,
    },
    cardLight: {
      shadowColor: '#FFFFFF',
      shadowOffset: { width: -6, height: -6 },
      shadowOpacity: 0.9,
      shadowRadius: 8,
    },
  },
  borderRadius: {
    card: 24,
    input: 16,
    button: 9999,
    small: 12,
  },
  spacing: {
    xs: 8,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 24,
  },
  fontSize: {
    title: 28,
    subtitle: 18,
    body: 16,
    caption: 13,
    small: 11,
  },
};

// 状态映射
export const statusLabels: Record<string, string> = {
  // 客户阶段
  intention: '意向客户',
  measuring: '量房中',
  design: '设计中',
  quoting: '报价中',
  contract: '已签约',
  // 项目状态
  pending: '待施工',
  in_progress: '施工中',
  paused: '已暂停',
  completed: '已竣工',
  warranty: '维保中',
  // 工序状态
  // 工人状态
  available: '空闲',
  busy: '工作中',
  off: '休息',
};

export const statusColors: Record<string, string> = {
  intention: '#FDCB6E',
  measuring: '#74B9FF',
  design: '#A29BFE',
  quoting: '#FDCB6E',
  contract: '#00B894',
  pending: '#B2BEC3',
  in_progress: '#6C63FF',
  paused: '#FF6B6B',
  completed: '#00B894',
  warranty: '#00CEC9',
  available: '#00B894',
  busy: '#6C63FF',
  off: '#B2BEC3',
};

// 工具函数
export function formatCurrency(amount: number | null | undefined): string {
  if (!amount) return '¥0.00';
  return `¥${amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return '-';
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getStatusColor(status: string): string {
  return statusColors[status] || '#B2BEC3';
}

export function getStatusLabel(status: string): string {
  return statusLabels[status] || status;
}
