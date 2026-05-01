import { Stack } from "expo-router";

export default function PayrollLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: "#fff" },
        headerTintColor: "#1B5E20",
        headerTitleStyle: { fontWeight: "bold" },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Payroll Records" }} />
      <Stack.Screen name="create" options={{ title: "Add Payroll" }} />
      <Stack.Screen name="[id]" options={{ title: "Edit Payroll" }} />
    </Stack>
  );
}
