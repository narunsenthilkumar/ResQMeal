import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useDonations } from '../../context/DonationContext';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Badge } from '../common/Badge';
import { Bot, Sparkles, X, ArrowRight, HelpCircle } from 'lucide-react-native';
import { askResQMealAssistant } from '../../services/ai/aiAssistantService';
import { AIOperationalAssistantResponse } from '../../types';

interface ResQMealAIAssistantModalProps {
  visible: boolean;
  onClose: () => void;
}

export const ResQMealAIAssistantModal: React.FC<ResQMealAIAssistantModalProps> = ({ visible, onClose }) => {
  const { colors } = useTheme();
  const { donations } = useDonations();
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [response, setResponse] = useState<AIOperationalAssistantResponse | null>(null);

  const sampleQuestions = [
    'Which donation should I prioritize?',
    'How many meals can we rescue today?',
    'Which volunteer is closest?',
    'Which donations expire soon?',
  ];

  const handleAsk = async (qText?: string) => {
    const targetQ = qText || question;
    if (!targetQ.trim()) return;
    setQuestion(targetQ);
    setIsAsking(true);
    try {
      const res = await askResQMealAssistant(targetQ, { donations });
      setResponse(res);
    } catch (err) {
      setResponse({
        answer: "I couldn't process that question right now.",
        reasoning: "API or network failure encountered.",
      });
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.dialog, { backgroundColor: colors.surfaceContainer, borderColor: colors.outlineVariant }]}>
          {/* Header Row */}
          <View style={styles.rowBetween}>
            <View style={styles.rowAlign}>
              <View style={[styles.botIconCircle, { backgroundColor: colors.primaryContainer }]}>
                <Bot size={22} color={colors.onPrimaryContainer} />
              </View>
              <View style={{ marginLeft: 10, flex: 1, flexShrink: 1, paddingRight: 8 }}>
                <Text style={[styles.title, { color: colors.onSurface }]} numberOfLines={1} ellipsizeMode="tail">
                  ResQMeal AI Assistant
                </Text>
                <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]} numberOfLines={1} ellipsizeMode="tail">
                  Real-time Operational Dispatch Helper
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={colors.onSurfaceVariant} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.bodyScroll} contentContainerStyle={styles.bodyContent}>
            {/* Quick Sample Questions */}
            <Text style={[styles.sectionLabel, { color: colors.onSurfaceVariant }]}>Quick Operational Queries:</Text>
            <View style={styles.samplesGrid}>
              {sampleQuestions.map((sq, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[styles.sampleChip, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.outlineVariant }]}
                  onPress={() => handleAsk(sq)}
                >
                  <HelpCircle size={14} color={colors.primary} />
                  <Text style={[styles.sampleText, { color: colors.onSurface }]}>{sq}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* User Question Input */}
            <Input
              label="Or ask custom operational question:"
              placeholder="e.g. Which volunteer is available in Downtown?"
              value={question}
              onChangeText={setQuestion}
              containerStyle={{ marginTop: 12 }}
            />

            <Button
              title={isAsking ? 'Thinking & Analyzing...' : '✨ Ask Operational Assistant'}
              variant="ai"
              icon={<Sparkles size={16} color={colors.onPrimaryContainer} />}
              onPress={() => handleAsk()}
              isLoading={isAsking}
              disabled={isAsking || !question.trim()}
              style={{ marginTop: 8 }}
            />

            {/* Answer Display */}
            {response && (
              <View style={[styles.responseBox, { backgroundColor: colors.surfaceContainerLow, borderColor: colors.primaryContainer }]}>
                <Badge label="AI EXPLAINABLE RESPONSE" type="ai" />
                
                <Text style={[styles.answerText, { color: colors.onSurface, marginTop: 8 }]}>
                  🤖 {response.answer}
                </Text>

                <View style={[styles.reasonBox, { backgroundColor: colors.surfaceContainerHigh }]}>
                  <Text style={[styles.reasonLabel, { color: colors.primary }]}>Explainable Reasoning:</Text>
                  <Text style={[styles.reasonText, { color: colors.onSurfaceVariant }]}>
                    {response.reasoning}
                  </Text>
                </View>

                {response.suggestedAction && (
                  <View style={styles.suggestedBox}>
                    <ArrowRight size={14} color={colors.secondary} />
                    <Text style={[styles.suggestedText, { color: colors.secondary }]}>
                      Suggested Action: {response.suggestedAction}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'flex-end' },
  dialog: { width: '100%', height: '80%', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, padding: 20 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowAlign: { flexDirection: 'row', alignItems: 'center' },
  botIconCircle: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '800' },
  subtitle: { fontSize: 12 },
  closeBtn: { padding: 6 },
  bodyScroll: { flex: 1, marginTop: 12 },
  bodyContent: { paddingBottom: 20 },
  sectionLabel: { fontSize: 12, fontWeight: '700', marginBottom: 6 },
  samplesGrid: { gap: 6 },
  sampleChip: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 10, borderWidth: 1 },
  sampleText: { fontSize: 13, fontWeight: '600', flex: 1 },
  responseBox: { marginTop: 16, padding: 14, borderRadius: 14, borderWidth: 1 },
  answerText: { fontSize: 15, fontWeight: '700', lineHeight: 22 },
  reasonBox: { marginTop: 10, padding: 10, borderRadius: 8 },
  reasonLabel: { fontSize: 11, fontWeight: '700' },
  reasonText: { fontSize: 12, marginTop: 2, lineHeight: 16 },
  suggestedBox: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  suggestedText: { fontSize: 12, fontWeight: '700' },
});
