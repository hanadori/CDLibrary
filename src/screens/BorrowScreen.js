import React, { useState, useContext } from 'react';
import {
  View, Text, StyleSheet, TextInput,
  TouchableOpacity, Alert, KeyboardAvoidingView,
  Platform, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppContext } from '../../App';
import { Colors, Spacing, Radius, Typography } from '../utils/theme';
import { calcDueDate, formatDate, generateId } from '../utils/helpers';
import {
  saveInventory,
  saveBorrowedRecords,
  saveTotalBorrowedAllTime,
} from '../utils/storage';

export default function BorrowScreen({ route, navigation }) {
  const { cd } = route.params;
  const {
    inventory, setInventory,
    borrowedRecords, setBorrowedRecords,
    totalBorrowedAllTime, setTotalBorrowedAllTime,
  } = useContext(AppContext);

  const [borrowerName, setBorrowerName] = useState('');
  const [loading, setLoading] = useState(false);

  const borrowDate = new Date().toISOString();
  const dueDate = calcDueDate(borrowDate);

  const handleBorrow = async () => {
    const name = borrowerName.trim();
    if (!name) {
      Alert.alert('Missing Info', 'Please enter the borrower\'s name.');
      return;
    }

    const currentCd = inventory.find(i => i.id === cd.id);
    if (!currentCd || currentCd.availableCopies <= 0) {
      Alert.alert('CD Not Available', 'Sorry, no copies of this CD are currently available.');
      return;
    }

    setLoading(true);
    try {
      // Update inventory
      const newInventory = inventory.map(item =>
        item.id === cd.id
          ? { ...item, availableCopies: item.availableCopies - 1 }
          : item
      );

      // Create borrow record
      const newRecord = {
        id: generateId(),
        cdId: cd.id,
        cdTitle: cd.title,
        cdArtist: cd.artist,
        borrowerName: name,
        borrowDate,
        dueDate,
      };

      const newBorrowed = [...borrowedRecords, newRecord];
      const newTotal = totalBorrowedAllTime + 1;

      // Persist
      await saveInventory(newInventory);
      await saveBorrowedRecords(newBorrowed);
      await saveTotalBorrowedAllTime(newTotal);

      // Update state
      setInventory(newInventory);
      setBorrowedRecords(newBorrowed);
      setTotalBorrowedAllTime(newTotal);

      Alert.alert(
        '✅ Borrowed!',
        `"${cd.title}" has been borrowed by ${name}.\nDue date: ${formatDate(dueDate)}`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (e) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isAvailable = cd.availableCopies > 0;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Back */}
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={20} color={Colors.textSecondary} />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>

          <Text style={styles.pageTitle}>Borrow CD</Text>

          {/* CD Info Card */}
          <View style={styles.cdInfoCard}>
            <View style={[styles.discCircle, { backgroundColor: isAvailable ? Colors.accentSoft : Colors.dangerSoft }]}>
              <Ionicons name="disc" size={48} color={isAvailable ? Colors.accent : Colors.danger} />
            </View>
            <Text style={styles.cdTitle}>{cd.title}</Text>
            <Text style={styles.cdArtist}>{cd.artist}</Text>
            <View style={[styles.availBadge, { backgroundColor: isAvailable ? Colors.successSoft : Colors.dangerSoft }]}>
              <Ionicons
                name={isAvailable ? 'checkmark-circle' : 'close-circle'}
                size={14}
                color={isAvailable ? Colors.success : Colors.danger}
              />
              <Text style={[styles.availText, { color: isAvailable ? Colors.success : Colors.danger }]}>
                {isAvailable
                  ? `${cd.availableCopies} cop${cd.availableCopies === 1 ? 'y' : 'ies'} available`
                  : 'CD not available'}
              </Text>
            </View>
          </View>

          {!isAvailable ? (
            <View style={styles.notAvailableBox}>
              <Ionicons name="ban" size={32} color={Colors.danger} />
              <Text style={styles.notAvailableTitle}>CD Not Available</Text>
              <Text style={styles.notAvailableText}>
                All copies of this CD are currently borrowed. Please check back later.
              </Text>
            </View>
          ) : (
            <>
              {/* Loan Details */}
              <View style={styles.loanDetailsCard}>
                <Text style={styles.loanDetailsTitle}>Loan Details</Text>
                <View style={styles.loanRow}>
                  <View style={styles.loanItem}>
                    <Text style={styles.loanLabel}>Borrow Date</Text>
                    <Text style={styles.loanValue}>{formatDate(borrowDate)}</Text>
                  </View>
                  <View style={styles.loanDivider} />
                  <View style={styles.loanItem}>
                    <Text style={styles.loanLabel}>Due Date</Text>
                    <Text style={[styles.loanValue, { color: Colors.gold }]}>{formatDate(dueDate)}</Text>
                  </View>
                </View>
                <View style={styles.penaltyNote}>
                  <Ionicons name="information-circle-outline" size={14} color={Colors.textMuted} />
                  <Text style={styles.penaltyNoteText}>
                    Late returns incur a PHP 2.00 penalty per day overdue.
                  </Text>
                </View>
              </View>

              {/* Borrower Name Input */}
              <View style={styles.inputSection}>
                <Text style={styles.inputLabel}>Borrower's Full Name</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="person-outline" size={18} color={Colors.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter full name..."
                    placeholderTextColor={Colors.textMuted}
                    value={borrowerName}
                    onChangeText={setBorrowerName}
                    autoCapitalize="words"
                    returnKeyType="done"
                  />
                </View>
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                style={[styles.confirmBtn, (!borrowerName.trim() || loading) && styles.confirmBtnDisabled]}
                onPress={handleBorrow}
                disabled={!borrowerName.trim() || loading}
              >
                <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                <Text style={styles.confirmBtnText}>
                  {loading ? 'Processing...' : 'Confirm Borrow'}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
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

  // CD Info
  cdInfoCard: {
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
    width: 88, height: 88, borderRadius: 44,
    justifyContent: 'center', alignItems: 'center',
  },
  cdTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  cdArtist: {
    fontSize: Typography.sizes.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  availBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  availText: { fontSize: Typography.sizes.sm, fontWeight: '600' },

  // Not available
  notAvailableBox: {
    alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.dangerSoft,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  notAvailableTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: '700',
    color: Colors.danger,
  },
  notAvailableText: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },

  // Loan details
  loanDetailsCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  loanDetailsTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
  },
  loanRow: { flexDirection: 'row', alignItems: 'center' },
  loanItem: { flex: 1, alignItems: 'center' },
  loanDivider: { width: 1, height: 36, backgroundColor: Colors.border },
  loanLabel: { fontSize: Typography.sizes.xs, color: Colors.textMuted, marginBottom: 2 },
  loanValue: { fontSize: Typography.sizes.base, fontWeight: '700', color: Colors.textPrimary },
  penaltyNote: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.xs,
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  penaltyNoteText: { fontSize: Typography.sizes.xs, color: Colors.textMuted, flex: 1 },

  // Input
  inputSection: { marginBottom: Spacing.lg },
  inputLabel: {
    fontSize: Typography.sizes.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
  },
  inputIcon: { marginRight: Spacing.sm },
  input: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: Typography.sizes.base,
    paddingVertical: Spacing.md,
  },

  // Confirm button
  confirmBtn: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.accent,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.xl,
  },
  confirmBtnDisabled: { opacity: 0.4 },
  confirmBtnText: { color: '#fff', fontSize: Typography.sizes.md, fontWeight: '800' },
});
