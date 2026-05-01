import { Stack } from "expo-router";

export default function EmployeesLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: "Employee List" }} />
      <Stack.Screen name="create" options={{ title: "Add Employee" }} />
      <Stack.Screen name="[id]" options={{ title: "Edit Employee" }} />
    </Stack>
  );
}
