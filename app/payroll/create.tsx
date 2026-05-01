import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { payrollSchema, PayrollInput } from "../../validation/payroll.schema";
import { usePayroll } from "../../hooks/usePayroll";
import { useEmployees } from "../../hooks/useEmployees";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const STATUS_OPTIONS = ["Pending", "Processing", "Paid"];

export default function CreatePayrollScreen() {
  const router = useRouter();
  const { addPayroll } = usePayroll();
  const { employees } = useEmployees();
  const [submitting, setSubmitting] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<PayrollInput>({
    resolver: zodResolver(payrollSchema),
    defaultValues: {
      employeeId: "",
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      overtimeHours: 0,
      bonus: 0,
      deductions: 0,
      paymentStatus: "Pending",
    },
  });

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.employeeId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectEmployee = (emp: any) => {
    setSelectedEmployee(emp);
    setValue("employeeId", emp._id);
    setShowEmployeeModal(false);
    setSearchQuery("");
  };

  const onSubmit = async (data: PayrollInput) => {
    setSubmitting(true);
    const result = await addPayroll(data);
    setSubmitting(false);
    if (result?.success) {
      Alert.alert("Success", "Payroll record created successfully", [
        { text: "OK", onPress: () => router.back() },
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>❮ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Payroll</Text>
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
              <TouchableOpacity
                style={[styles.selector, errors.employeeId && styles.inputError]}
                onPress={() => setShowEmployeeModal(true)}
              >
                <Text style={selectedEmployee ? styles.selectorText : styles.selectorPlaceholder}>
                  {selectedEmployee ? `${selectedEmployee.name} (${selectedEmployee.employeeId})` : "Select an employee"}
                </Text>
              </TouchableOpacity>
              {errors.employeeId && (
                <Text style={styles.errorText}>{errors.employeeId.message}</Text>
              )}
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
              {errors.month && (
                <Text style={styles.errorText}>{errors.month.message}</Text>
              )}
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
                    placeholder={new Date().getFullYear().toString()}
                    keyboardType="numeric"
                  />
                )}
              />
              {errors.year && (
                <Text style={styles.errorText}>{errors.year.message}</Text>
              )}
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
              {errors.overtimeHours && (
                <Text style={styles.errorText}>{errors.overtimeHours.message}</Text>
              )}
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
              {errors.bonus && (
                <Text style={styles.errorText}>{errors.bonus.message}</Text>
              )}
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
              {errors.deductions && (
                <Text style={styles.errorText}>{errors.deductions.message}</Text>
              )}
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
                <Text style={styles.submitButtonText}>Create Payroll</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={showEmployeeModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowEmployeeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Employee</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or ID..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <FlatList
              data={filteredEmployees}
              keyExtractor={(item) => item._id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.employeeItem}
                  onPress={() => selectEmployee(item)}
                >
                  <Text style={styles.employeeItemName}>{item.name}</Text>
                  <Text style={styles.employeeItemId}>{item.employeeId} • {item.department}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={() => (
                <Text style={styles.emptyText}>No employees found.</Text>
              )}
              style={styles.employeeList}
            />
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => { setShowEmployeeModal(false); setSearchQuery(""); }}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  selector: { height: 50, borderWidth: 1.5, borderColor: "#E8F5E9", borderRadius: 10, paddingHorizontal: 16, justifyContent: "center", backgroundColor: "#FAFAFA" },
  selectorText: { fontSize: 16, color: "#333" },
  selectorPlaceholder: { fontSize: 16, color: "#999" },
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
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: "70%" },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#1B5E20", marginBottom: 12 },
  searchInput: { height: 44, borderWidth: 1.5, borderColor: "#E8F5E9", borderRadius: 10, paddingHorizontal: 12, fontSize: 15, marginBottom: 12, backgroundColor: "#FAFAFA" },
  employeeList: { maxHeight: 300 },
  employeeItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: "#E8F5E9" },
  employeeItemName: { fontSize: 15, fontWeight: "600", color: "#333" },
  employeeItemId: { fontSize: 12, color: "#666", marginTop: 2 },
  closeButton: { marginTop: 12, padding: 12, alignItems: "center", backgroundColor: "#F5F5F5", borderRadius: 10 },
  closeButtonText: { fontSize: 15, fontWeight: "600", color: "#2E7D32" },
  emptyText: { textAlign: "center", color: "#666", marginTop: 20, fontSize: 14 },
});
