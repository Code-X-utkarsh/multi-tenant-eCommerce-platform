import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1',
  timeout: 5000,
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export interface OverviewResponse {
  revenue_today: number;
  revenue_week: number;
  revenue_month: number;
  total_events: number;
  conversion_rate: number;
  event_breakdown: {
    page_view: number;
    add_to_cart: number;
    checkout_started: number;
    purchase: number;
  };
  revenueByDay: { day: string; revenue: number }[];
}

export interface TopProductItem {
  product_id: string;
  purchases: number;
  revenue: number;
}

export interface TopProductsResponse {
  store_id: string;
  items: TopProductItem[];
}

export interface RecentActivityItem {
  event_id: string;
  event_type: string;
  timestamp: string;
  product_id?: string;
  amount?: number;
}

export interface RecentActivityResponse {
  store_id: string;
  items: RecentActivityItem[];
}

function normalizeApiError(error: unknown): Error {
  if (axios.isAxiosError(error)) {
    const responseData = error.response?.data as { message?: string } | undefined;
    const apiMessage = responseData?.message;
    return new Error(apiMessage ?? error.message ?? 'Request failed');
  }

  return error instanceof Error ? error : new Error('Unknown request error');
}

export async function getOverview(): Promise<OverviewResponse> {
  try {
    const response = await api.get<OverviewResponse>('/analytics/overview');
    return response.data;
  } catch (error: unknown) {
    console.error('API Error:', error);
    throw normalizeApiError(error);
  }
}

export async function getTopProducts(): Promise<TopProductsResponse> {
  try {
    const response = await api.get<TopProductsResponse>('/analytics/top-products');
    return response.data;
  } catch (error: unknown) {
    console.error('API Error:', error);
    throw normalizeApiError(error);
  }
}

export async function getRecentActivity(): Promise<RecentActivityResponse> {
  try {
    const response = await api.get<RecentActivityResponse>('/analytics/recent-activity');
    return response.data;
  } catch (error: unknown) {
    console.error('API Error:', error);
    throw normalizeApiError(error);
  }
}

export async function login(data: any): Promise<any> {
  try {
    const response = await api.post('/auth/login', data);
    return response.data;
  } catch (error: unknown) {
    throw normalizeApiError(error);
  }
}

export async function signup(data: any): Promise<any> {
  try {
    const response = await api.post('/auth/signup', data);
    return response.data;
  } catch (error: unknown) {
    throw normalizeApiError(error);
  }
}

