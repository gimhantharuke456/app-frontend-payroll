import { useState, useTransition, useCallback } from 'react';
import { getPayrolls, createPayroll, updatePayroll, deletePayroll, getPayrollById } from '../api/payrollService';
import { PayrollInput } from '../validation/payroll.schema';
import { Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';

export function usePayroll() {
  const [payrolls, setPayrolls] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const fetchPayrolls = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const response = await getPayrolls();
      if (response.success) {
        setPayrolls(response.data);
      }
    } catch (error) {
      console.error('Fetch payrolls failed', error);
      if (!silent) Alert.alert('Error', 'Failed to load payroll records');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchPayrolls(true);
    }, [fetchPayrolls])
  );

  const addPayroll = async (data: PayrollInput) => {
    try {
      const response = await createPayroll(data);
      if (response.success) {
        await fetchPayrolls(true);
        return { success: true };
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to create payroll record';
      Alert.alert('Error', message);
      return { success: false, message };
    }
  };

  const editPayroll = async (id: string, data: Partial<PayrollInput>) => {
    try {
      const response = await updatePayroll(id, data);
      if (response.success) {
        await fetchPayrolls(true);
        return { success: true };
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update payroll record';
      Alert.alert('Error', message);
      return { success: false, message };
    }
  };

  const removePayroll = async (id: string) => {
    try {
      const response = await deletePayroll(id);
      if (response.success) {
        await fetchPayrolls(true);
        return { success: true };
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to delete payroll record');
      return { success: false };
    }
  };

  return {
    payrolls,
    loading,
    isPending,
    fetchPayrolls,
    addPayroll,
    editPayroll,
    removePayroll,
  };
}
