import React, { useContext } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppContext } from '../../App';
import { Colors, Spacing, Radius, Typography, Shadow } from '../utils/theme';
import { formatDate, calcPenalty } from '../utils/helpers';

// ─── Stat Card ───────────────────────────────────────────────────────────────
const StatCard = ({ icon, label, value, color, bgColor }) => (
  <View style={[styles.statCard, { backgroundColor: bgColor || Colors.bgCard }]}>
    <View style={[styles.statIcon, { backgroundColor: color + '25' }]}>
      <Ionicons name={icon} size={22} color={color} />
    </View>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

// ─── Available CD Card ───────────────────────────────────────────────────────
const AvailableCDCard = ({ cd, onBorrow }) => {
  const available = cd.availableCopies > 0;
  return (
    <View style={[styles.cdCard, !available && styles.cdCardUnavailable]}>
      <View style={styles.cdCardLeft}>
        <View style={styles.discIcon}>
          <Ionicons name="disc" size={28} color={available ? Colors.accent : Colors.textMuted} />
        </View>
      </View>
      <View style={styles.cdCardMid}>
        <Text style={styles.cdTitle} numberOfLines={1}>{cd.title}</Text>
        <Text style={styles.cdArtist}>{cd.artist}</Text>
        <View style={styles.copiesBadge}>
          <Ionicons
            name="copy-outline"
            size={12}
            color={available ? Colors.success : Colors.danger}
          />
          <Text style={[styles.copiesText, { color: available ? Colors.success : Colors.danger }]}>
            {cd.availableCopies}/{cd.totalCopies} copies
          </Text>
        </View>
      </View>
      <TouchableOpacity
        style={[styles.borrowBtn, !available && styles.borrowBtnDisabled]}
        onPress={() => onBorrow(cd)}
        disabled={!available}
      >
        <Ionicons name={available ? 'arrow-forward' : 'ban'} size={16} color={available ? '#fff' : Colors.textMuted} />
        <Text style={[styles.borrowBtnText, !available && { color: Colors.textMuted }]}>
          {available ? 'Borrow' : 'N/A'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

// ─── Borrowed Record Card ────────────────────────────────────────────────────
const BorrowedCard = ({ record, onReturn }) => {
  const penalty = calcPenalty(record.dueDate);
  const isOverdue = penalty > 0;
  const accentColor = isOverdue ? Colors.danger : Colors.success;

  return (
    <View style={[styles.borrowedCard, isOverdue && styles.borrowedCardOverdue]}>
      {isOverdue && (
        <View style={styles.overdueBanner}>
          <Ionicons name="alert-circle" size={12} color={Colors.danger} />
          <Text style={styles.overdueBannerText}>OVERDUE</Text>
        </View>
      )}
      <View style={styles.borrowedCardBody}>
        <View style={styles.borrowedCardLeft}>
          <Text style={styles.borrowedTitle} numberOfLines={1}>{record.cdTitle}</Text>
          <Text style={styles.borrowedBorrower}>
            <Ionicons name="person-outline" size={12} color={Colors.textSecondary} /> {record.borrowerName}
          </Text>
          <View style={styles.dateRow}>
            <View style={styles.datePill}>
              <Text style={styles.datePillLabel}>Borrowed</Text>
              <Text style={styles.datePillValue}>{formatDate(record.borrowDate)}</Text>
            </View>
            <View style={styles.datePill}>
              <Text style={styles.datePillLabel}>Due</Text>
              <Text style={[styles.datePillValue, { color: accentColor }]}>
                {formatDate(record.dueDate)}
              </Text>
            </View>
          </View>
          {isOverdue && (
            <View style={styles.penaltyRow}>
              <Ionicons name="cash-outline" size={14} color={Colors.danger} />
              <Text style={styles.penaltyText}>Penalty: PHP {penalty.toFixed(2)}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity style={styles.returnBtn} onPress={() => onReturn(record)}>
          <Ionicons name="return-down-back" size={16} color={Colors.bg} />
          <Text style={styles.returnBtnText}>Return</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ─── Home Screen ─────────────────────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
  const { inventory, borrowedRecords, totalIncome, totalBorrowedAllTime, refreshing, onRefresh } = useContext(AppContext);

  const currentPending = borrowedRecords.reduce((sum, r) => sum + calcPenalty(r.dueDate), 0);

  const handleBorrow = (cd) => {
    navigation.navigate('Borrow', { cd });
  };

  const handleReturn = (record) => {
    navigation.navigate('Return', { record });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerSmall}>Welcome to</Text>
            <Text style={styles.headerTitle}>CD Library</Text>
          </View>
          <View style={styles.headerDisc}>
            <Ionicons name="disc" size={40} color={Colors.accent} />
          </View>
        </View>

        {/* ── Stats Row ── */}
        <View style={styles.statsRow}>
          <StatCard
            icon="cash-outline"
            label="Total Income"
            value={`₱${totalIncome.toFixed(2)}`}
            color={Colors.gold}
            bgColor={Colors.bgCard}
          />
          <StatCard
            icon="people-outline"
            label="All-time Borrowed"
            value={totalBorrowedAllTime}
            color={Colors.accent}
            bgColor={Colors.bgCard}
          />
          <StatCard
            icon="time-outline"
            label="Currently Out"
            value={borrowedRecords.length}
            color={Colors.warning}
            bgColor={Colors.bgCard}
          />
        </View>

        {currentPending > 0 && (
          <View style={styles.pendingBanner}>
            <Ionicons name="alert-circle" size={18} color={Colors.danger} />
            <Text style={styles.pendingText}>
              PHP {currentPending.toFixed(2)} in pending penalties
            </Text>
          </View>
        )}

        {/* ── Available CDs ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <View style={[styles.sectionDot, { backgroundColor: Colors.success }]} />
              <Text style={styles.sectionTitle}>Available CDs</Text>
            </View>
            <Text style={styles.sectionCount}>{inventory.length} titles</Text>
          </View>
          {inventory.length === 0 ? (
            <Text style={styles.emptyText}>No CDs in inventory.</Text>
          ) : (
            inventory.map(cd => (
              <AvailableCDCard key={cd.id} cd={cd} onBorrow={handleBorrow} />
            ))
          )}
        </View>

        {/* ── Borrowed CDs ── */}
        <View style={[styles.section, { marginBottom: 40 }]}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <View style={[styles.sectionDot, { backgroundColor: Colors.warning }]} />
              <Text style={styles.sectionTitle}>Currently Borrowed</Text>
            </View>
            <Text style={styles.sectionCount}>{borrowedRecords.length} out</Text>
          </View>
          {borrowedRecords.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="checkmark-circle-outline" size={36} color={Colors.success} />
              <Text style={styles.emptyCardText}>All CDs are back!</Text>
            </View>
          ) : (
            borrowedRecords.map(record => (
              <BorrowedCard key={record.id} record={record} onReturn={handleReturn} />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg },
  scroll: { flex: 1, paddingHorizontal: Spacing.md },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  headerSmall: { fontSize: Typography.sizes.sm, color: Colors.textSecondary, letterSpacing: 1 },
  headerTitle: {
    fontSize: Typography.sizes.xxl,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  headerDisc: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: Colors.accentSoft,
    justifyContent: 'center', alignItems: 'center',
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  statCard: {
    flex: 1,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statIcon: {
    width: 40, height: 40, borderRadius: 20,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 2,
  },
  statValue: { fontSize: Typography.sizes.md, fontWeight: '800' },
  statLabel: { fontSize: Typography.sizes.xs, color: Colors.textMuted, textAlign: 'center' },

  // Pending banner
  pendingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.dangerSoft,
    borderColor: Colors.danger,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.sm + 2,
    marginBottom: Spacing.md,
  },
  pendingText: { color: Colors.danger, fontSize: Typography.sizes.sm, fontWeight: '600' },

  // Sections
  section: { marginBottom: Spacing.lg },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  sectionDot: { width: 8, height: 8, borderRadius: 4 },
  sectionTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 0.2,
  },
  sectionCount: { fontSize: Typography.sizes.sm, color: Colors.textMuted },
  emptyText: { color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.md },

  // Available CD Card
  cdCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  cdCardUnavailable: { opacity: 0.55 },
  cdCardLeft: { justifyContent: 'center' },
  discIcon: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: Colors.bgHighlight,
    justifyContent: 'center', alignItems: 'center',
  },
  cdCardMid: { flex: 1 },
  cdTitle: { fontSize: Typography.sizes.base, fontWeight: '700', color: Colors.textPrimary },
  cdArtist: { fontSize: Typography.sizes.sm, color: Colors.textSecondary, marginTop: 2 },
  copiesBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6,
  },
  copiesText: { fontSize: Typography.sizes.xs, fontWeight: '600' },
  borrowBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.accent,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs + 2,
  },
  borrowBtnDisabled: { backgroundColor: Colors.bgHighlight },
  borrowBtnText: { color: '#fff', fontSize: Typography.sizes.xs, fontWeight: '700' },

  // Borrowed Card
  borrowedCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  borrowedCardOverdue: { borderColor: Colors.danger },
  overdueBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.dangerSoft,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  overdueBannerText: {
    fontSize: Typography.sizes.xs,
    color: Colors.danger,
    fontWeight: '800',
    letterSpacing: 1,
  },
  borrowedCardBody: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  borrowedCardLeft: { flex: 1 },
  borrowedTitle: { fontSize: Typography.sizes.base, fontWeight: '700', color: Colors.textPrimary },
  borrowedBorrower: { fontSize: Typography.sizes.sm, color: Colors.textSecondary, marginTop: 2 },
  dateRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  datePill: {
    backgroundColor: Colors.bgHighlight,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  datePillLabel: { fontSize: Typography.sizes.xs, color: Colors.textMuted },
  datePillValue: { fontSize: Typography.sizes.xs, fontWeight: '600', color: Colors.textSecondary },
  penaltyRow: {
    flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.sm,
  },
  penaltyText: { fontSize: Typography.sizes.sm, color: Colors.danger, fontWeight: '700' },
  returnBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.gold,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.sm,
  },
  returnBtnText: { color: Colors.bg, fontSize: Typography.sizes.xs, fontWeight: '800' },

  // Empty state
  emptyCard: {
    alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.bgCard,
    borderRadius: Radius.md,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyCardText: { color: Colors.textSecondary, fontSize: Typography.sizes.base },
});
