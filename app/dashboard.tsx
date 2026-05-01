import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { clearAdminSession } from '../utils/storage';
import { useEmployees } from '../hooks/useEmployees';
import { usePayroll } from '../hooks/usePayroll';

export default function DashboardScreen() {
  const router = useRouter();
  const { employees, fetchEmployees, loading } = useEmployees();
  const { payrolls, loading: payrollLoading } = usePayroll();
  const [payrollSummary, setPayrollSummary] = useState({ count: 0, totalPayout: 0, pending: 0, paid: 0 });

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  useEffect(() => {
    if (payrolls.length > 0) {
      const pending = payrolls.filter(p => p.paymentStatus === 'Pending').length;
      const paid = payrolls.filter(p => p.paymentStatus === 'Paid').length;
      const payout = payrolls.reduce((sum, p) => {
        const gross = (p.basicSalary || 0) + (p.overtimePay || 0) + (p.bonus || 0) - (p.deductions || 0);
        return sum + gross;
      }, 0);
      setPayrollSummary({ count: payrolls.length, totalPayout: payout, pending, paid });
    }
  }, [payrolls]);

  const onLogout = async () => {
    await clearAdminSession();
    router.replace('/');
  };

  const totalPayroll = employees.reduce((sum, emp) => sum + (emp.basicSalary || 0), 0);

  const { count, totalPayout, pending, paid } = payrollSummary;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSubtitle}>Welcome Back,</Text>
          <Text style={styles.headerTitle}>Tea Factory Admin</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Quick Overview</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.summaryValue}>{employees.length}</Text>
              )}
              <Text style={styles.summaryLabel}>Employees</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryItem}>
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.summaryValue}>LKR {(totalPayroll / 1000000).toFixed(2)}M</Text>
              )}
              <Text style={styles.summaryLabel}>Base Payroll</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Management Modules</Text>

        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push('/employees')}
        >
          <View style={[styles.iconContainer, { backgroundColor: '#E8F5E9' }]}>
            <Text style={styles.cardIcon}>👥</Text>
          </View>
          <View style={styles.cardTextContainer}>
            <Text style={styles.cardTitle}>Employee Management</Text>
            <Text style={styles.cardSubtitle}>Staff directory, roles, and profiles</Text>
          </View>
          <Text style={styles.arrow}>❯</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push('/payroll')}
        >
          <View style={[styles.iconContainer, { backgroundColor: '#F1F8E9' }]}>
            <Text style={styles.cardIcon}>💰</Text>
          </View>
          <View style={styles.cardTextContainer}>
            <Text style={styles.cardTitle}>Payroll Management</Text>
            <Text style={styles.cardSubtitle}>Monthly salaries and OT tracking</Text>
          </View>
          <Text style={styles.arrow}>❯</Text>
        </TouchableOpacity>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Payroll Summary</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              {payrollLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.summaryValue}>{count}</Text>
              )}
              <Text style={styles.summaryLabel}>Records</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryItem}>
              {payrollLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.summaryValue}>LKR {(totalPayout / 1000000).toFixed(2)}M</Text>
              )}
              <Text style={styles.summaryLabel}>Total Payout</Text>
            </View>
          </View>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{pending}</Text>
              <Text style={styles.summaryLabel}>Pending</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{paid}</Text>
              <Text style={styles.summaryLabel}>Paid</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.card}
          onPress={() => {/* Navigate to Reports */}}
        >
          <View style={[styles.iconContainer, { backgroundColor: '#C8E6C9' }]}>
            <Text style={styles.cardIcon}>📊</Text>
          </View>
          <View style={styles.cardTextContainer}>
            <Text style={styles.cardTitle}>Analytics & Reports</Text>
            <Text style={styles.cardSubtitle}>Factory performance insights</Text>
          </View>
          <Text style={styles.arrow}>❯</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FBF9',
    paddingTop: 10,
  },
  header: {
    paddingTop: 40,
    paddingBottom: 20,
    paddingHorizontal: 24,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#E8F5E9',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1B5E20',
  },
  logoutButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#FFEBEE',
  },
  logoutText: {
    color: '#C62828',
    fontWeight: '700',
    fontSize: 13,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  summaryCard: {
    backgroundColor: '#2E7D32',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#2E7D32',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryTitle: {
    color: '#A5D6A7',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
    minWidth: 100,
  },
  summaryValue: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  summaryLabel: {
    color: '#E8F5E9',
    fontSize: 12,
    marginTop: 4,
  },
  divider: {
    width: 1,
    height: 30,
    backgroundColor: '#4CAF50',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
    marginLeft: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E8F5E9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardIcon: {
    fontSize: 24,
  },
  cardTextContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1B5E20',
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  arrow: {
    fontSize: 14,
    color: '#C8E6C9',
    fontWeight: 'bold',
  },
});
