
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Modal,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';

import { saveVisits, getVisits } from '../services/storage';

const outcomes = [
  'Order Placed',
  'Interested',
  'Follow-up Required',
  'No Order',
  'Shop Closed',
  'Product Discussion',
];

function AddVisitScreen({ navigation }) {
  const [shopName, setShopName] = useState('');
  const [outcome, setOutcome] = useState('');
  const [notes, setNotes] = useState('');
  const [showOutcomes, setShowOutcomes] = useState(false);

  // Save visit
  const handleSaveVisit = async () => {
    if (!shopName.trim()) {
      Alert.alert('Validation', 'Please enter shop name');
      return;
    }

    if (!outcome) {
      Alert.alert('Validation', 'Please select visit outcome');
      return;
    }

    const visit = {
      id: Date.now().toString(),
      shopName: shopName.trim(),
      outcome: outcome,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
      syncStatus: 'pending',
    };

    try {
      const existingVisits = await getVisits();

      const updatedVisits = [...existingVisits, visit];

      await saveVisits(updatedVisits);

      Alert.alert(
        'Success',
        'Shop visit saved successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Unable to save visit');
      console.log('Save error:', error);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar
        backgroundColor="#1D4ED8"
        barStyle="light-content"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.heading}>
            Add New Visit
          </Text>

          <Text style={styles.subtitle}>
            Record your shop visit details.
          </Text>
        </View>

        {/* Form Card */}
        <View style={styles.formCard}>

          {/* Shop Name */}
          <Text style={styles.label}>
            Shop Name *
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter shop name"
            placeholderTextColor="#94A3B8"
            value={shopName}
            onChangeText={setShopName}
          />

          {/* Visit Outcome */}
          <Text style={styles.label}>
            Visit Outcome *
          </Text>

          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setShowOutcomes(true)}
            activeOpacity={0.7}
          >
            <Text
              style={
                outcome
                  ? styles.selectedText
                  : styles.placeholderText
              }
            >
              {outcome || 'Select visit outcome'}
            </Text>

            <Text style={styles.arrow}>▼</Text>
          </TouchableOpacity>

          {/* Notes */}
          <Text style={styles.label}>
            Visit Notes
          </Text>

          <TextInput
            style={[styles.input, styles.notesInput]}
            placeholder="Enter visit details or remarks"
            placeholderTextColor="#94A3B8"
            value={notes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
          />

          {/* Save Button */}
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveVisit}
            activeOpacity={0.8}
          >
            <Text style={styles.saveButtonText}>
              Save Visit
            </Text>
          </TouchableOpacity>

        </View>

      </ScrollView>

      {/* Outcome Selection Modal */}
      <Modal
        visible={showOutcomes}
        transparent
        animationType="fade"
        onRequestClose={() => setShowOutcomes(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>

            <Text style={styles.modalTitle}>
              Select Visit Outcome
            </Text>

            {outcomes.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.option,
                  outcome === item && styles.selectedOption,
                ]}
                onPress={() => {
                  setOutcome(item);
                  setShowOutcomes(false);
                }}
              >
                <Text
                  style={[
                    styles.optionText,
                    outcome === item && styles.selectedOptionText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowOutcomes(false)}
            >
              <Text style={styles.cancelText}>
                Cancel
              </Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </KeyboardAvoidingView>
  );
}

export default AddVisitScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },

  scrollContent: {
    paddingBottom: 35,
  },

  // Header
  header: {
    backgroundColor: '#2563EB',
    padding: 25,
    paddingTop: 30,
    paddingBottom: 35,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },

  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 14,
    color: '#DBEAFE',
  },

  // Form
  formCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 18,
    marginTop: 22,
    padding: 20,
    borderRadius: 16,
    elevation: 3,
  },

  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 9,
    marginTop: 17,
  },

  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 15,
    fontSize: 15,
    color: '#1E293B',
  },

  dropdown: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  placeholderText: {
    color: '#94A3B8',
    fontSize: 15,
  },

  selectedText: {
    color: '#1E293B',
    fontSize: 15,
    fontWeight: '500',
  },

  arrow: {
    color: '#64748B',
    fontSize: 13,
  },

  notesInput: {
    height: 120,
  },

  // Save Button
  saveButton: {
    backgroundColor: '#2563EB',
    padding: 17,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 28,
    elevation: 2,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },

  // Modal
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 25,
  },

  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
  },

  modalTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 15,
  },

  option: {
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    borderRadius: 8,
  },

  selectedOption: {
    backgroundColor: '#EFF6FF',
  },

  optionText: {
    fontSize: 15,
    color: '#334155',
  },

  selectedOptionText: {
    color: '#2563EB',
    fontWeight: 'bold',
  },

  cancelButton: {
    marginTop: 15,
    alignItems: 'center',
    padding: 10,
  },

  cancelText: {
    color: '#2563EB',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
