import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useLocalSearchParams } from "expo-router";
import { payrollSchema, PayrollInput } from "../../validation/payroll.schema";
import { usePayroll } from "../../hooks/usePayroll";
import { useEmployees } from "../../hooks/useEmployees";
import { getPayrollById } from "../../api/payrollService";
import { SafeAreaView } from "react-native-safe-area-context";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const STATUS_OPTIONS = ["Pending", "Processing", "Paid"];

export default function EditPayrollScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { editPayroll, removePayroll } = usePayroll();
  const { employees } = useEmployees();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<PayrollInput>({
    resolver: zodResolver(payrollSchema),
  });

  useEffect(() => {
    if (id) {
      const fetchPayroll = async () => {
        try {
          const response = await getPayrollById(id);
          if (response.success) {
            const p = response.data;
            
            // Handle populated employeeId object
            const employeeData = typeof p.employeeId === 'object' ? p.employeeId : null;
            const empId = employeeData ? employeeData._id : p.employeeId;

            reset({
              employeeId: empId,
              month: p.month,
              year: p.year,
              overtimeHours: p.overtimeHours || 0,
              bonus: p.bonus || 0,
              deductions: p.deductions || 0,
              paymentStatus: p.paymentStatus || "Pending",
            });
            
            if (employeeData) {
              setSelectedEmployee(employeeData);
            } else {
              const emp = employees.find(e => e._id === empId || e.employeeId === empId);
              if (emp) setSelectedEmployee(emp);
            }
          }
        } catch (error) {
          Alert.alert("Error", "Failed to fetch payroll details");
          router.back();
        } finally {
          setLoading(false);
        }
      };
      fetchPayroll();
    }
  }, [id, employees]);

  const onSubmit = async (data: PayrollInput) => {
    if (!id) return;
    setSubmitting(true);
    const result = await editPayroll(id, data);
    setSubmitting(false);
    if (result?.success) {
      Alert.alert("Success", "Payroll record updated successfully", [
        { text: "OK", onPress: () => router.back() },
      ]);
    }
  };

  const onDelete = () => {
    Alert.alert(
      "Delete Payroll",
      "Are you sure you want to delete this payroll record?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            if (id) {
              const result = await removePayroll(id);
              if (result?.success) router.back();
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#2E7D32" size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>❮ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Payroll</Text>
        <View style={{ width: 60 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Employee</Text>
              <View style={styles.selectedEmployee}>
                <Text style={styles.selectorText}>
                  {selectedEmployee ? `${selectedEmployee.name} (${selectedEmployee.employeeId})` : "Unknown employee"}
                </Text>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Month</Text>
              <Controller
                control={control}
                name="month"
                render={({ field: { onChange, value } }) => (
                  <View style={styles.row}>
                    {MONTHS.map((m, i) => (
                      <TouchableOpacity
                        key={i}
                        style={[
                          styles.monthChip,
                          value === i + 1 && styles.monthChipActive,
                        ]}
                        onPress={() => onChange(i + 1)}
                      >
                        <Text style={[styles.monthChipText, value === i + 1 && styles.monthChipTextActive]}>
                          {m.slice(0, 3)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Year</Text>
              <Controller
                control={control}
                name="year"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.input, errors.year && styles.inputError]}
                    onBlur={onBlur}
                    onChangeText={(val) => onChange(Number(val))}
                    value={value?.toString()}
                    keyboardType="numeric"
                  />
                )}
              />
              {errors.year && <Text style={styles.errorText}>{errors.year.message}</Text>}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Overtime Hours</Text>
              <Controller
                control={control}
                name="overtimeHours"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.input, errors.overtimeHours && styles.inputError]}
                    onBlur={onBlur}
                    onChangeText={(val) => onChange(Number(val || 0))}
                    value={value?.toString()}
                    placeholder="0"
                    keyboardType="numeric"
                  />
                )}
              />
              {errors.overtimeHours && <Text style={styles.errorText}>{errors.overtimeHours.message}</Text>}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Bonus (LKR)</Text>
              <Controller
                control={control}
                name="bonus"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.input, errors.bonus && styles.inputError]}
                    onBlur={onBlur}
                    onChangeText={(val) => onChange(Number(val || 0))}
                    value={value?.toString()}
                    placeholder="0"
                    keyboardType="numeric"
                  />
                )}
              />
              {errors.bonus && <Text style={styles.errorText}>{errors.bonus.message}</Text>}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Deductions (LKR)</Text>
              <Controller
                control={control}
                name="deductions"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.input, errors.deductions && styles.inputError]}
                    onBlur={onBlur}
                    onChangeText={(val) => onChange(Number(val || 0))}
                    value={value?.toString()}
                    placeholder="0"
                    keyboardType="numeric"
                  />
                )}
              />
              {errors.deductions && <Text style={styles.errorText}>{errors.deductions.message}</Text>}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Payment Status</Text>
              <Controller
                control={control}
                name="paymentStatus"
                render={({ field: { onChange, value } }) => (
                  <View style={styles.statusRow}>
                    {STATUS_OPTIONS.map((status) => (
                      <TouchableOpacity
                        key={status}
                        style={[
                          styles.statusChip,
                          value === status && styles.statusChipActive,
                        ]}
                        onPress={() => onChange(status)}
                      >
                        <Text style={[styles.statusChipText, value === status && styles.statusChipTextActive]}>
                          {status}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              />
            </View>

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmit(onSubmit)}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>Update Payroll</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={onDelete}
            >
              <Text style={styles.deleteButtonText}>Delete Payroll Record</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FBF9" },
  header: {
    height: 100,
    paddingTop: 40,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#E8F5E9",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1B5E20",
  },
  backButton: {
    width: 60,
  },
  backButtonText: {
    fontSize: 16,
    color: "#2E7D32",
    fontWeight: "600",
  },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F9FBF9" },
  content: { padding: 20, paddingBottom: 40 },
  form: {
    backgroundColor: "#fff", borderRadius: 16, padding: 20,
    elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 4,
  },
  inputGroup: { marginBottom: 16 },
  row: { flexDirection: "row", flexWrap: "wrap" },
  label: { fontSize: 14, fontWeight: "700", color: "#2E7D32", marginBottom: 8 },
  input: { height: 50, borderWidth: 1.5, borderColor: "#E8F5E9", borderRadius: 10, paddingHorizontal: 16, fontSize: 16, backgroundColor: "#FAFAFA" },
  inputError: { borderColor: "#E53935" },
  errorText: { color: "#E53935", fontSize: 12, marginTop: 4 },
  selectedEmployee: { height: 50, borderWidth: 1.5, borderColor: "#E8F5E9", borderRadius: 10, paddingHorizontal: 16, justifyContent: "center", backgroundColor: "#F5F5F5" },
  selectorText: { fontSize: 16, color: "#333" },
  monthChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: "#E8F5E9", marginRight: 6, marginBottom: 6 },
  monthChipActive: { backgroundColor: "#2E7D32" },
  monthChipText: { fontSize: 12, fontWeight: "600", color: "#2E7D32" },
  monthChipTextActive: { color: "#fff" },
  statusRow: { flexDirection: "row" },
  statusChip: { flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: "#E8F5E9", marginRight: 6, alignItems: "center" },
  statusChipActive: { backgroundColor: "#2E7D32" },
  statusChipText: { fontSize: 13, fontWeight: "600", color: "#2E7D32" },
  statusChipTextActive: { color: "#fff" },
  submitButton: { height: 52, backgroundColor: "#2E7D32", borderRadius: 10, justifyContent: "center", alignItems: "center", marginTop: 20 },
  submitButtonText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  deleteButton: { height: 52, backgroundColor: "#FFEBEE", borderRadius: 10, justifyContent: "center", alignItems: "center", marginTop: 12 },
  deleteButtonText: { color: "#C62828", fontSize: 16, fontWeight: "700" },
});
