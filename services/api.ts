// API服务层
const API_BASE = process.env.EXPO_PUBLIC_BACKEND_BASE_URL || 'http://localhost:9091';

// 获取token的简单方式（实际项目应使用更安全的方式）
const getHeaders = () => ({
  'Content-Type': 'application/json',
  'x-user-id': '1', // 模拟用户ID
});

// 通用请求函数
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}/api/v1${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options?.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: '请求失败' }));
    throw new Error(error.error || '请求失败');
  }
  
  return response.json();
}

// 仪表盘统计
export async function getDashboardStats() {
  return request<any>('/dashboard/stats');
}

// 用户相关
export async function getCurrentUser() {
  return request<any>('/users/me');
}

export async function getUsers(params?: { role?: string; status?: string }) {
  const query = new URLSearchParams(params as any).toString();
  return request<any>(`/users${query ? '?' + query : ''}`);
}

// 客户相关
export async function getCustomers(params?: { stage?: string; search?: string }) {
  const query = new URLSearchParams(params as any).toString();
  return request<any>(`/customers${query ? '?' + query : ''}`);
}

export async function getCustomer(id: number) {
  return request<any>(`/customers/${id}`);
}

export async function createCustomer(data: any) {
  return request<any>('/customers', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateCustomer(id: number, data: any) {
  return request<any>(`/customers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function getCustomerFollows(customerId: number) {
  return request<any>(`/customers/${customerId}/follows`);
}

export async function addFollowRecord(customerId: number, data: any) {
  return request<any>(`/customers/${customerId}/follows`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// 项目相关
export async function getProjects(params?: { status?: string; search?: string }) {
  const query = new URLSearchParams(params as any).toString();
  return request<any>(`/projects${query ? '?' + query : ''}`);
}

export async function getProject(id: number) {
  return request<any>(`/projects/${id}`);
}

export async function createProject(data: any) {
  return request<any>('/projects', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateProject(id: number, data: any) {
  return request<any>(`/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function getProjectProcesses(projectId: number) {
  return request<any>(`/projects/${projectId}/processes`);
}

export async function updateProcess(projectId: number, processId: number, data: any) {
  return request<any>(`/projects/${projectId}/processes/${processId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// 财务相关
export async function getFinanceStats() {
  return request<any>('/finance/stats');
}

export async function getReceipts(params?: { project_id?: number }) {
  const query = new URLSearchParams(params as any).toString();
  return request<any>(`/finance/receipts${query ? '?' + query : ''}`);
}

export async function createReceipt(data: any) {
  return request<any>('/finance/receipts', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getPayments(params?: { project_id?: number }) {
  const query = new URLSearchParams(params as any).toString();
  return request<any>(`/finance/payments${query ? '?' + query : ''}`);
}

export async function createPayment(data: any) {
  return request<any>('/finance/payments', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}
