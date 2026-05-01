import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, type RegisterFormData } from '../../lib/validations';
import { useAuth } from '../../contexts/AuthContext';
import { Logo } from '../../components/Logo';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Colors } from '../../constants/colors';
import { FontSize } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      phone: '',
      nid: '',
      address: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setIsLoading(true);
      await register(data);
      Alert.alert('Success', 'Account created successfully!');
      // Navigation is handled by AuthContext
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message || 'Could not create account');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Logo size="large" variant="full" />
        <Text style={styles.titleText}>Create Account</Text>
        <Text style={styles.subtitleText}>Register to access citizen services</Text>
      </View>

      <View style={styles.form}>
        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Full Name"
              value={value}
              onChangeText={onChange}
              error={errors.name?.message}
              placeholder="Enter your full name"
            />
          )}
        />

        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Phone Number"
              value={value}
              onChangeText={onChange}
              error={errors.phone?.message}
              placeholder="01712345678"
              keyboardType="phone-pad"
            />
          )}
        />

        <Controller
          control={control}
          name="nid"
          render={({ field: { onChange, value } }) => (
            <Input
              label="NID Number"
              value={value}
              onChangeText={onChange}
              error={errors.nid?.message}
              placeholder="10, 13, or 17 digits"
              keyboardType="number-pad"
            />
          )}
        />

        <Controller
          control={control}
          name="address"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Address"
              value={value}
              onChangeText={onChange}
              error={errors.address?.message}
              placeholder="Enter your full address"
              multiline
            />
          )}
        />

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Email (Optional)"
              value={value ?? ''}
              onChangeText={onChange}
              error={errors.email?.message}
              placeholder="your.email@example.com"
              keyboardType="email-address"
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Password"
              value={value}
              onChangeText={onChange}
              error={errors.password?.message}
              placeholder="At least 8 characters"
              secureTextEntry
            />
          )}
        />

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Confirm Password"
              value={value}
              onChangeText={onChange}
              error={errors.confirmPassword?.message}
              placeholder="Re-enter your password"
              secureTextEntry
            />
          )}
        />

        <Button
          title="Register"
          onPress={handleSubmit(onSubmit)}
          loading={isLoading}
          style={styles.registerButton}
        />

        <Button
          title="Already have an account? Login"
          onPress={() => router.push('/(auth)/login')}
          variant="ghost"
          style={styles.loginButton}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
    marginTop: Spacing.lg,
  },
  titleText: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.text,
    marginTop: Spacing.lg,
  },
  subtitleText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  form: {
    width: '100%',
  },
  registerButton: {
    marginTop: Spacing.md,
  },
  loginButton: {
    marginTop: Spacing.sm,
  },
});
