import apiClient from './apiClient';

export const getPayrolls = async (params?: any) => {
  const response = await apiClient.get('/payrolls', { params });
  return response.data;
};

export const getPayrollById = async (id: string) => {
  const response = await apiClient.get(`/payrolls/${id}`);
  return response.data;
};

export const createPayroll = async (data: any) => {
  const response = await apiClient.post('/payrolls', data);
  return response.data;
};

export const updatePayroll = async (id: string, data: any) => {
  const response = await apiClient.put(`/payrolls/${id}`, data);
  return response.data;
};

export const deletePayroll = async (id: string) => {
  const response = await apiClient.delete(`/payrolls/${id}`);
  return response.data;
};
