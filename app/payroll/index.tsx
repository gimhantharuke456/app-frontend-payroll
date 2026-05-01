import React from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { usePayroll } from '../../hooks/usePayroll';
import { useEmployees } from '../../hooks/useEmployees';
import { SafeAreaView } from 'react-native-safe-area-context';

const STATUS_COLORS: Record<string, string> = {
  Pending: '#FB8C00',
  Processing: '#1E88E5',
  Paid: '#43A047',
};

export default function PayrollListScreen() {
  const router = useRouter();
  const { payrolls, loading, removePayroll } = usePayroll();
  const { employees } = useEmployees();

  const getEmployeeName = (employeeId: any) => {
    if (typeof employeeId === 'object' && employeeId !== null) {
      return employeeId.name;
    }
    const emp = employees.find(e => e._id === employeeId || e.employeeId === employeeId);
    return emp ? emp.name : 'Unknown';
  };

  const confirmDelete = (id: string) => {
    Alert.alert(
      'Delete Payroll Record',
      'Are you sure you want to delete this payroll record?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => removePayroll(id) },
      ]
    );
  };

  const renderItem = ({ item }: { item: any }) => {
    const gross = (item.basicSalary || 0) + (item.overtimePay || 0) + (item.bonus || 0) - (item.deductions || 0);
    return (
      <View style={styles.card}>
        <View style={styles.cardInfo}>
          <Text style={styles.employeeName}>{getEmployeeName(item.employeeId)}</Text>
          <Text style={styles.payrollDetails}>{item.month}/{item.year}</Text>
          <Text style={styles.amountText}>LKR {gross.toLocaleString()}</Text>
        </View>
        <View style={styles.cardRight}>
          <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.paymentStatus] || '#888' }]}>
            <Text style={styles.statusText}>{item.paymentStatus}</Text>
          </View>
          <View style={styles.cardActions}>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => router.push(`/payroll/${item._id}`)}
            >
              <Text style={styles.buttonText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => confirmDelete(item._id)}
            >
              <Text style={styles.buttonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>❮ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payroll</Text>
        <View style={{ width: 60 }} />
      </View>

      <FlatList
        data={payrolls}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={() => (
          !loading ? <Text style={styles.emptyText}>No payroll records found.</Text> : null
        )}
        refreshing={loading}
        onRefresh={() => {/* handled by focus effect */}}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/payroll/create')}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FBF9',
  },
  header: {
    height: 100,
    paddingTop: 40,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#E8F5E9',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1B5E20',
  },
  backButton: {
    width: 60,
  },
  backButtonText: {
    fontSize: 16,
    color: '#2E7D32',
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E8F5E9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  cardInfo: {
    flex: 1,
  },
  employeeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1B5E20',
  },
  payrollDetails: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  amountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32',
    marginTop: 4,
  },
  cardRight: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  cardActions: {
    flexDirection: 'row',
  },
  editButton: {
    backgroundColor: '#E8F5E9',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginRight: 6,
  },
  deleteButton: {
    backgroundColor: '#FFEBEE',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2E7D32',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 40,
    fontSize: 16,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2E7D32',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  fabIcon: {
    fontSize: 32,
    color: '#fff',
    lineHeight: 34,
  },
});
