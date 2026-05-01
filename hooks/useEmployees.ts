import { useState, useTransition, useEffect, useCallback } from 'react';
import { getEmployees, createEmployee, updateEmployee, deleteEmployee, getEmployeeById } from '../api/employeeService';
import { EmployeeInput } from '../validation/employee.schema';
import { Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';

export function useEmployees() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const fetchEmployees = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const response = await getEmployees();
      if (response.success) {
        setEmployees(response.data);
      }
    } catch (error) {
      console.error('Fetch employees failed', error);
      if (!silent) Alert.alert('Error', 'Failed to load employees');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Silent refresh when screen is focused
  useFocusEffect(
    useCallback(() => {
      fetchEmployees(true);
    }, [fetchEmployees])
  );

  const addEmployee = async (data: EmployeeInput) => {
    try {
      const response = await createEmployee(data);
      if (response.success) {
        await fetchEmployees(true);
        return { success: true };
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to add employee';
      Alert.alert('Error', message);
      return { success: false, message };
    }
  };

  const editEmployee = async (id: string, data: Partial<EmployeeInput>) => {
    try {
      const response = await updateEmployee(id, data);
      if (response.success) {
        await fetchEmployees(true);
        return { success: true };
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to update employee';
      Alert.alert('Error', message);
      return { success: false, message };
    }
  };

  const removeEmployee = async (id: string) => {
    try {
      const response = await deleteEmployee(id);
      if (response.success) {
        await fetchEmployees(true);
        return { success: true };
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to delete employee');
      return { success: false };
    }
  };

  return {
    employees,
    loading,
    isPending,
    fetchEmployees,
    addEmployee,
    editEmployee,
    removeEmployee,
  };
}
