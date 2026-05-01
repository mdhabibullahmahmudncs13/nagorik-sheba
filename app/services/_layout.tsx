import { Stack } from 'expo-router';
import { Colors } from '../../constants/colors';

export default function ServicesLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.primary },
        headerTintColor: Colors.white,
        headerTitleStyle: { fontWeight: 'bold' },
        animation: 'slide_from_right',
        animationDuration: 250,
      }}
    >
      <Stack.Screen name="area-introduction" options={{ title: 'Area Introduction' }} />
      <Stack.Screen name="certificates" options={{ title: 'Certificates' }} />
      <Stack.Screen name="registration" options={{ title: 'Registration' }} />
      <Stack.Screen name="attestation" options={{ title: 'Attestation' }} />
      <Stack.Screen name="allowances" options={{ title: 'Allowances' }} />
      <Stack.Screen name="heir-info" options={{ title: 'Heir Information' }} />
      <Stack.Screen name="problem-report" options={{ title: 'Problem Report' }} />
      <Stack.Screen name="healthcare" options={{ title: 'Healthcare' }} />
      <Stack.Screen name="legal-aid" options={{ title: 'Legal Aid' }} />
      <Stack.Screen name="notice-board" options={{ title: 'Notice Board' }} />
    </Stack>
  );
}
