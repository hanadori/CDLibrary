import React, { useState, useContext } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Alert, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppContext } from '../../App';
import { Colors, Spacing, Radius, Typography } from '../utils/theme';
import { calcPenalty, formatDate } from '../utils/helpers';
import {
  saveInventory,
  saveBorrowedRecords,
  saveTotalIncome,
} from '../utils/storage';

// Small info row helper
const InfoRow = ({ icon, label, value, valueColor }) => (
  <View style={styles.infoRow}>
    <View style={styles.infoRowLeft}>
      <Ionicons name={icon} size={16} color={Colors.textMuted} />
      <Text style={styles.infoLabel}>{label}</Text>
    </View>
    <Text style={[styles.infoValue, valueColor && { color: valueColor }]}>{value}</Text>
  </View>
);

export default function ReturnScreen({ route, navigation }) {
  const { record } = route.params;
  const {
    inventory, setInventory,
    borrowedRecords, setBorrowedRecords,
    totalIncome, setTotalIncome,
  } = useContext(AppContext);

  const [loading, setLoading] = useState(false);

  const penalty = calcPenalty(record.dueDate);
  const isOverdue = penalty > 0;
  const returnDate = new Date();

  // Calculate days overdue for display
  const dueDate = new Date(record.dueDate);
  dueDate.setHours(0, 0, 0, 0);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((now - dueDate) / (1000 * 60 * 60 * 24));
  const daysOverdue = diffDays > 0 ? diffDays : 0;

  const handleReturn = async () => {
    const confirmMsg = isOverdue
      ? `"${record.cdTitle}" is ${daysOverdue} day${daysOverdue > 1 ? 's' : ''} overdue.\n\nPenalty: PHP ${penalty.toFixed(2)}\n\nConfirm return?`
      : `Return "${record.cdTitle}" on time. No penalty!\n\nConfirm return?`;

    Alert.alert(
      isOverdue ? '⚠️ Overdue Return' : '✅ On-Time Return',
      confirmMsg,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', style: isOverdue ? 'destructive' : 'default', onPress: processReturn },
      ]
    );
  };

  const processReturn = async () => {
    setLoading(true);
    try {
      // Restore copy in inventory
      const newInventory = inventory.map(item =>
        item.id === record.cdId
          ? { ...item, availableCopies: Math.min(item.availableCopies + 1, item.totalCopies) }
          : item
      );

      // Remove from borrowed list
      const newBorrowed = borrowedRecords.filter(r => r.id !== record.id);

      // Accumulate income
      const newIncome = totalIncome + penalty;

      await saveInventory(newInventory);
      await saveBorrowedRecords(newBorrowed);
      await saveTotalIncome(newIncome);

      setInventory(newInventory);
      setBorrowedRecords(newBorrowed);
      setTotalIncome(newIncome);

      const successMsg = isOverdue
        ? `"${record.cdTitle}" returned.\nPenalty collected: PHP ${penalty.toFixed(2)}`
        : `"${record.cdTitle}" returned on time.\nNo penalty charged.`;

      Alert.alert('Return Successful', successMsg, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll}>
        {/* Back */}
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

        <Text style={styles.pageTitle}>Return CD</Text>

        {/* Overdue Alert */}
        {isOverdue && (
          <View style={styles.overdueAlert}>
            <Ionicons name="alert-circle" size={22} color={Colors.danger} />
            <View>
              <Text style={styles.overdueAlertTitle}>This CD is Overdue</Text>
              <Text style={styles.overdueAlertSub}>
                {daysOverdue} day{daysOverdue > 1 ? 's' : ''} past the due date
              </Text>
            </View>
          </View>
        )}

        {/* CD Info */}
        <View style={styles.cdCard}>
          <View style={[styles.discCircle, { backgroundColor: isOverdue ? Colors.dangerSoft : Colors.accentSoft }]}>
            <Ionicons name="disc" size={52} color={isOverdue ? Colors.danger : Colors.accent} />
          </View>
          <Text style={styles.cdTitle}>{record.cdTitle}</Text>
          <Text style={styles.cdArtist}>{record.cdArtist}</Text>
        </View>

        {/* Details Card */}
        <View style={styles.detailsCard}>
          <Text style={styles.detailsHeading}>Borrowing Details</Text>

          <InfoRow icon="person-outline" label="Borrower" value={record.borrowerName} />
          <View style={styles.divider} />
          <InfoRow icon="calendar-outline" label="Borrowed On" value={formatDate(record.borrowDate)} />
          <View style={styles.divider} />
          <InfoRow
            icon="time-outline"
            label="Due Date"
            value={formatDate(record.dueDate)}
            valueColor={isOverdue ? Colors.danger : Colors.success}
          />
          <View style={styles.divider} />
          <InfoRow
            icon="calendar-number-outline"
            label="Return Date"
            value={formatDate(returnDate.toISOString())}
            valueColor={Colors.textPrimary}
          />
        </View>

        {/* Penalty Card */}
        <View style={[styles.penaltyCard, isOverdue ? styles.penaltyCardOverdue : styles.penaltyCardOk]}>
          <View style={styles.penaltyCardLeft}>
            <Ionicons
              name={isOverdue ? 'cash' : 'checkmark-circle'}
              size={28}
              color={isOverdue ? Colors.danger : Colors.success}
            />
            <View>
              <Text style={[styles.penaltyLabel, { color: isOverdue ? Colors.danger : Colors.success }]}>
                {isOverdue ? 'Penalty Fee' : 'No Penalty'}
              </Text>
              {isOverdue && (
                <Text style={styles.penaltyCalc}>
                  PHP 2.00 × {daysOverdue} day{daysOverdue > 1 ? 's' : ''}
                </Text>
              )}
            </View>
          </View>
          <Text style={[styles.penaltyAmount, { color: isOverdue ? Colors.danger : Colors.success }]}>
            {isOverdue ? `PHP ${penalty.toFixed(2)}` : 'PHP 0.00'}
          </Text>
        </View>

        {/* Confirm Button */}
        <TouchableOpacity
          style={[styles.confirmBtn, isOverdue && styles.confirmBtnOverdue, loading && styles.confirmBtnDisabled]}
          onPress={handleReturn}
          disabled={loading}
        >
          <Ionicons name="return-down-back" size={20} color="#fff" />
          <Text style={styles.confirmBtnText}>
            {loading ? 'Processing...' : isOverdue ? `Collect PHP ${penalty.toFixed(2)} & Return` : 'Confirm Return'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flex: 1, padding: Spacing.md },

  backBtn: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  backText: { color: Colors.textSecondary, fontSize: Typography.sizes.sm },

  pageTitle: {
    fontSize: Typography.sizes.xxl,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
    letterSpacing: -0.5,
  },

  // Overdue alert
  overdueAlert: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.dangerSoft,
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  overdueAlertTitle: { fontSize: Typography.sizes.base, fontWeight: '700', color: Colors.danger },
  overdueAlertSub: { fontSize: Typography.sizes.sm, color: Colors.textSecondary },

  // CD Card
  cdCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  discCircle: {
    width: 96, height: 96, borderRadius: 48,
    justifyContent: 'center', alignItems: 'center',
  },
  cdTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  cdArtist: { fontSize: Typography.sizes.base, color: Colors.textSecondary, textAlign: 'center' },

  // Details card
  detailsCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  detailsHeading: {
    fontSize: Typography.sizes.sm,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  infoRowLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  infoLabel: { fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  infoValue: { fontSize: Typography.sizes.sm, fontWeight: '600', color: Colors.textPrimary },
  divider: { height: 1, backgroundColor: Colors.border },

  // Penalty card
  penaltyCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
  },
  penaltyCardOverdue: {
    backgroundColor: Colors.dangerSoft,
    borderColor: Colors.danger,
  },
  penaltyCardOk: {
    backgroundColor: Colors.successSoft,
    borderColor: Colors.success,
  },
  penaltyCardLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  penaltyLabel: { fontSize: Typography.sizes.base, fontWeight: '700' },
  penaltyCalc: { fontSize: Typography.sizes.sm, color: Colors.textSecondary },
  penaltyAmount: { fontSize: Typography.sizes.xl, fontWeight: '800' },

  // Confirm Button
  confirmBtn: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.xl,
  },
  confirmBtnOverdue: { backgroundColor: Colors.danger },
  confirmBtnDisabled: { opacity: 0.4 },
  confirmBtnText: { color: '#fff', fontSize: Typography.sizes.base, fontWeight: '800' },
});
