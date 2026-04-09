import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { T } from "../services/theme";

const CONCEPTS = {
  photosynthesis: [
    { icon: "☀️", label: "Sunlight", desc: "Energy source for the plant" },
    { icon: "💧", label: "Water", desc: "Absorbed through the roots" },
    { icon: "🌬️", label: "Carbon Dioxide", desc: "Enters via stomata in leaves" },
    { icon: "🍬", label: "Glucose", desc: "The food the plant produces" },
    { icon: "💨", label: "Oxygen", desc: "Released as a by-product" },
    { icon: "🟢", label: "Chlorophyll", desc: "Green pigment that catches light" },
  ],
  waterCycle: [
    { icon: "☀️", label: "Sun's Energy", desc: "Powers the entire cycle" },
    { icon: "💨", label: "Evaporation", desc: "Water turns to vapour" },
    { icon: "🌿", label: "Transpiration", desc: "Plants release water vapour" },
    { icon: "☁️", label: "Condensation", desc: "Vapour cools into clouds" },
    { icon: "🌧️", label: "Precipitation", desc: "Rain or snow falls" },
    { icon: "🌊", label: "Collection", desc: "Water gathers in oceans/rivers" },
  ],
};

export default function ProgressScreen({ lesson, userTurns, hintsUsed }) {
  const concepts = CONCEPTS[lesson];
  const unlocked = Math.min(userTurns + 1, 6);
  const percent = Math.round((unlocked / 6) * 100);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>

      <Text style={styles.heading}>🗺️ Concept Map</Text>
      <Text style={styles.sub}>
        Concepts unlock as you explore. Keep asking questions to discover them all!
      </Text>

      {/* Progress bar */}
      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>Discovery Progress</Text>
          <Text style={styles.progressPct}>{percent}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${percent}%` }]} />
        </View>
        <Text style={styles.progressSub}>{unlocked} of 6 concepts unlocked</Text>
      </View>

      {/* Concept cards */}
      <Text style={[styles.sectionLabel, { marginTop: 20 }]}>
        {lesson === "photosynthesis" ? "🌿 PHOTOSYNTHESIS" : "💧 WATER CYCLE"} CONCEPTS
      </Text>

      {concepts.map((c, i) => {
        const isUnlocked = i < unlocked;
        return (
          <View key={i} style={[styles.conceptCard, !isUnlocked && styles.lockedCard]}>
            <Text style={[styles.conceptIcon, !isUnlocked && { opacity: 0.3 }]}>{c.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.conceptLabel, !isUnlocked && { color: T.muted }]}>
                {isUnlocked ? c.label : "???"}
              </Text>
              <Text style={styles.conceptDesc}>
                {isUnlocked ? c.desc : "Keep asking questions to unlock this concept!"}
              </Text>
            </View>
            {isUnlocked
              ? <Text style={styles.checkmark}>✓</Text>
              : <Text style={{ fontSize: 16 }}>🔒</Text>
            }
          </View>
        );
      })}

      {/* Session stats */}
      <Text style={[styles.sectionLabel, { marginTop: 24 }]}>SESSION STATS</Text>
      <View style={styles.statsGrid}>
        {[
          { label: "Questions Asked", value: userTurns, icon: "💬" },
          { label: "Hints Used", value: hintsUsed, icon: "💡" },
          { label: "Concepts Found", value: `${unlocked}/6`, icon: "🗺️" },
          { label: "Hint Level", value: hintsUsed === 0 ? "None" : hintsUsed === 1 ? "Gentle" : hintsUsed === 2 ? "Specific" : "Near Answer", icon: "📊" },
        ].map((s, i) => (
          <View key={i} style={styles.statCard}>
            <Text style={{ fontSize: 24, marginBottom: 4 }}>{s.icon}</Text>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Phase tracker */}
      <Text style={[styles.sectionLabel, { marginTop: 24 }]}>APP BUILD PHASES</Text>
      {[
        { label: "Phase 1 · Live AI", done: true },
        { label: "Phase 2 · RAG Pipeline", done: true },
        { label: "Phase 3 · Auth & Dashboard", done: false },
      ].map((p, i) => (
        <View key={i} style={styles.phaseRow}>
          <View style={[styles.phaseDot, p.done && styles.phaseDotDone]}>
            {p.done && <Text style={{ fontSize: 9, color: "#0d1a10", fontWeight: "700" }}>✓</Text>}
          </View>
          <Text style={[styles.phaseLabel, !p.done && { color: T.muted }]}>{p.label}</Text>
        </View>
      ))}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: T.bg },
  heading: { color: T.text, fontSize: 22, fontWeight: "700", marginBottom: 8 },
  sub: { color: T.muted, fontSize: 13, lineHeight: 20, marginBottom: 16 },
  sectionLabel: {
    color: T.muted, fontSize: 10, letterSpacing: 1.2,
    textTransform: "uppercase", marginBottom: 10,
  },
  progressCard: {
    backgroundColor: T.card, borderWidth: 1, borderColor: T.border,
    borderRadius: 14, padding: 16,
  },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  progressLabel: { color: T.text, fontSize: 14, fontWeight: "600" },
  progressPct: { color: T.accent, fontSize: 14, fontWeight: "700" },
  progressTrack: { backgroundColor: T.border, borderRadius: 4, height: 6, overflow: "hidden" },
  progressFill: {
    height: "100%", borderRadius: 4,
    backgroundColor: T.accent,
  },
  progressSub: { color: T.muted, fontSize: 11, marginTop: 8 },
  conceptCard: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: T.card, borderWidth: 1, borderColor: T.border,
    borderRadius: 12, padding: 14, marginBottom: 8,
  },
  lockedCard: { opacity: 0.4 },
  conceptIcon: { fontSize: 26 },
  conceptLabel: { color: T.text, fontSize: 14, fontWeight: "600", marginBottom: 2 },
  conceptDesc: { color: T.muted, fontSize: 12, lineHeight: 16 },
  checkmark: { color: T.accent, fontSize: 18, fontWeight: "700" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCard: {
    backgroundColor: T.card, borderWidth: 1, borderColor: T.border,
    borderRadius: 12, padding: 14, alignItems: "center",
    width: "47%",
  },
  statValue: { color: T.text, fontSize: 22, fontWeight: "700", marginBottom: 2 },
  statLabel: { color: T.muted, fontSize: 11, textAlign: "center" },
  phaseRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  phaseDot: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: T.border,
    alignItems: "center", justifyContent: "center",
  },
  phaseDotDone: { backgroundColor: T.accent, borderColor: T.accent },
  phaseLabel: { color: T.text, fontSize: 13 },
});
