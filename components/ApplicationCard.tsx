import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Application } from '../lib/types';
import { Card } from './Card';
import { Badge } from './Badge';
import { Button } from './Button';
import { Colors } from '../constants/colors';
import { FontSize, FontWeight } from '../constants/typography';
import { Spacing } from '../constants/spacing';

interface ApplicationCardProps {
  application: Application;
  onPress: () => void;
  showActions?: boolean;
  onApprove?: () => void;
  onReject?: () => void;
}

export function ApplicationCard({
  application,
  onPress,
  showActions = false,
  onApprove,
  onReject,
}: ApplicationCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatApplicationType = (type: string) => {
    return type
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getStatusVariant = (status: Application['status']) => {
    switch (status) {
      case 'Pending':
        return 'pending';
      case 'Approved':
        return 'approved';
      case 'Rejected':
        return 'rejected';
      case 'Ready_to_Collect':
        return 'info';
      default:
        return 'info';
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`${formatApplicationType(application.type)} application, status: ${application.status}`}
      accessibilityHint="Tap to view application details"
    >
      <Card elevated style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.type}>{formatApplicationType(application.type)}</Text>
          <Badge
            label={application.status.replace('_', ' ')}
            variant={getStatusVariant(application.status)}
            size="small"
          />
        </View>

        <View style={styles.details}>
          <Text style={styles.label}>Applicant:</Text>
          <Text style={styles.value}>{application.applicant_name}</Text>
        </View>

        <View style={styles.details}>
          <Text style={styles.label}>Submitted:</Text>
          <Text style={styles.value}>{formatDate(application.submission_date)}</Text>
        </View>

        {application.admin_comment && (
          <View style={styles.commentContainer}>
            <Text style={styles.commentLabel}>Admin Comment:</Text>
            <Text style={styles.commentText}>{application.admin_comment}</Text>
          </View>
        )}

        {showActions && application.status === 'Pending' && (
          <View style={styles.actions}>
            <Button
              title="Approve"
              onPress={onApprove || (() => {})}
              variant="primary"
              size="small"
              style={styles.actionButton}
            />
            <Button
              title="Reject"
              onPress={onReject || (() => {})}
              variant="secondary"
              size="small"
              style={styles.actionButton}
            />
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  type: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    flex: 1,
  },
  details: {
    flexDirection: 'row',
    marginBottom: Spacing.xs,
  },
  label: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginRight: Spacing.xs,
  },
  value: {
    fontSize: FontSize.sm,
    color: Colors.text,
    fontWeight: FontWeight.medium,
  },
  commentContainer: {
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: 4,
  },
  commentLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs / 2,
  },
  commentText: {
    fontSize: FontSize.sm,
    color: Colors.text,
  },
  actions: {
    flexDirection: 'row',
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  actionButton: {
    flex: 1,
  },
});
