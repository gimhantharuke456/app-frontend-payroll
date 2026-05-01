import { Stack } from "expo-router";

export default function EmployeesLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: "#fff" },
        headerTintColor: "#1B5E20",
        headerTitleStyle: { fontWeight: "bold" },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Employee List" }} />
      <Stack.Screen name="create" options={{ title: "Add Employee" }} />
      <Stack.Screen name="[id]" options={{ title: "Edit Employee" }} />
    </Stack>
  );
}
