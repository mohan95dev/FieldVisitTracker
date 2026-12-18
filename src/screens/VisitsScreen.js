
import React, { useState, useCallback, useRef } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  StatusBar,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import NetInfo from '@react-native-community/netinfo';

import { getVisits, saveVisits } from '../services/storage';
import { syncVisit } from '../services/syncService';

function VisitsScreen({ navigation }) {
  const [visits, setVisits] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const isSyncingRef = useRef(false);

  // Load visits
  const loadVisits = async () => {
    const storedVisits = await getVisits();
    setVisits(storedVisits);
  };

  // Sync pending visits
  const syncPendingVisits = async () => {
    if (isSyncingRef.current) return;

    isSyncingRef.current = true;
    setIsSyncing(true);

    try {
      const storedVisits = await getVisits();

      const pendingVisits = storedVisits.filter(
        item => item.syncStatus === 'pending'
      );

      for (const visit of pendingVisits) {
        const success = await syncVisit(visit);

        if (success) {
          const latestVisits = await getVisits();

          const updatedVisits = latestVisits.map(item =>
            item.id === visit.id
              ? { ...item, syncStatus: 'synced' }
              : item
          );

          await saveVisits(updatedVisits);
          setVisits(updatedVisits);
        }
      }
    } catch (error) {
      console.log('Sync error:', error);
    } finally {
      isSyncingRef.current = false;
      setIsSyncing(false);
    }
  };

  // Load and monitor internet connection
  useFocusEffect(
    useCallback(() => {
      loadVisits();

      const unsubscribe = NetInfo.addEventListener(state => {
        if (
          state.isConnected === true &&
          state.isInternetReachable !== false
        ) {
          syncPendingVisits();
        }
      });

      NetInfo.fetch().then(state => {
        if (
          state.isConnected === true &&
          state.isInternetReachable !== false
        ) {
          syncPendingVisits();
        }
      });

      return () => unsubscribe();
    }, [])
  );

  // Summary counts
  const totalVisits = visits.length;

  const pendingCount = visits.filter(
    item => item.syncStatus === 'pending'
  ).length;

  const syncedCount = visits.filter(
    item => item.syncStatus === 'synced'
  ).length;

  // Visit card
  const renderVisit = ({ item }) => (
    <View style={styles.card}>

      <View style={styles.cardHeader}>
        <View style={styles.shopIcon}>
          <Text style={styles.shopIconText}>
            {item.shopName?.charAt(0)?.toUpperCase() || 'S'}
          </Text>
        </View>

        <View style={styles.shopInfo}>
          <Text style={styles.shopName}>
            {item.shopName}
          </Text>

          <Text style={styles.dateText}>
            {new Date(item.createdAt).toLocaleString()}
          </Text>
        </View>

        <View
          style={
            item.syncStatus === 'synced'
              ? styles.syncedBadge
              : styles.pendingBadge
          }
        >
          <Text
            style={
              item.syncStatus === 'synced'
                ? styles.syncedText
                : styles.pendingText
            }
          >
            {item.syncStatus?.toUpperCase() || 'PENDING'}
          </Text>
        </View>
      </View>

      <View style={styles.cardDivider} />

      <Text style={styles.outcomeLabel}>VISIT OUTCOME</Text>

      <View style={styles.outcomeContainer}>
        <Text style={styles.outcomeText}>
          {item.outcome}
        </Text>
      </View>

      <Text style={styles.notesLabel}>VISIT NOTES</Text>

      <Text style={styles.notesText}>
        {item.notes || 'No notes added'}
      </Text>

    </View>
  );

  return (
    <View style={styles.container}>

      <StatusBar
        backgroundColor="#1E40AF"
        barStyle="light-content"
      />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          Field Visit Tracker
        </Text>

        <Text style={styles.headerSubtitle}>
          Manage your daily shop visits
        </Text>
      </View>

      <View style={styles.content}>

        {/* Summary */}
        <Text style={styles.sectionTitle}>
          Visit Summary
        </Text>

        <View style={styles.summaryContainer}>

          <View style={styles.summaryCard}>
            <Text style={styles.totalNumber}>
              {totalVisits}
            </Text>
            <Text style={styles.summaryLabel}>
              Total Visits
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.pendingNumber}>
              {pendingCount}
            </Text>
            <Text style={styles.summaryLabel}>
              Pending
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.syncedNumber}>
              {syncedCount}
            </Text>
            <Text style={styles.summaryLabel}>
              Synced
            </Text>
          </View>

        </View>

        {/* Buttons */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddVisit')}
          activeOpacity={0.8}
        >
          <Text style={styles.addButtonText}>
            +  Add New Visit
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.syncButton,
            (isSyncing || pendingCount === 0) &&
              styles.disabledSyncButton,
          ]}
          onPress={syncPendingVisits}
          disabled={isSyncing || pendingCount === 0}
          activeOpacity={0.8}
        >
          <Text style={styles.syncButtonText}>
            {isSyncing ? 'Syncing...' : '↻  Retry Sync'}
          </Text>
        </TouchableOpacity>

        {/* Visit List */}
        <Text style={styles.sectionTitle}>
          Recent Visits
        </Text>

        <FlatList
          data={visits}
          keyExtractor={item => item.id}
          renderItem={renderVisit}
          style={styles.visitList}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No visits yet. Add your first shop visit!
            </Text>
          }
        />

      </View>
    </View>
  );
}

export default VisitsScreen;

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },

  header: {
    backgroundColor: '#1E40AF',
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 28,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
  },

  headerSubtitle: {
    color: '#DBEAFE',
    fontSize: 13,
    marginTop: 7,
  },

  content: {
    flex: 1,
    padding: 16,
    minHeight: 0,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
  },

  summaryContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },

  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: 'center',
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  totalNumber: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2563EB',
  },

  pendingNumber: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#D97706',
  },

  syncedNumber: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#16A34A',
  },

  summaryLabel: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 5,
  },

  addButton: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
    elevation: 3,
  },

  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  syncButton: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },

  disabledSyncButton: {
    opacity: 0.5,
  },

  syncButtonText: {
    color: '#1D4ED8',
    fontSize: 14,
    fontWeight: 'bold',
  },

  visitList: {
    flex: 1,
    minHeight: 0,
  },

  listContent: {
    paddingBottom: 25,
    flexGrow: 1,
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 15,
    marginBottom: 14,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  shopIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },

  shopIconText: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#2563EB',
  },

  shopInfo: {
    flex: 1,
    marginLeft: 11,
    marginRight: 5,
  },

  shopName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },

  dateText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 5,
  },

  syncedBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  pendingBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  syncedText: {
    color: '#15803D',
    fontSize: 10,
    fontWeight: 'bold',
  },

  pendingText: {
    color: '#B45309',
    fontSize: 10,
    fontWeight: 'bold',
  },

  cardDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 14,
  },

  outcomeLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: 'bold',
    letterSpacing: 0.7,
    marginBottom: 7,
  },

  outcomeContainer: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
    marginBottom: 14,
  },

  outcomeText: {
    fontSize: 13,
    color: '#1D4ED8',
    fontWeight: '600',
  },

  notesLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: 'bold',
    letterSpacing: 0.7,
  },

  notesText: {
    fontSize: 13,
    color: '#475569',
    marginTop: 6,
    lineHeight: 20,
  },

  emptyText: {
    textAlign: 'center',
    marginTop: 30,
    color: '#64748B',
    fontSize: 14,
  },

});
