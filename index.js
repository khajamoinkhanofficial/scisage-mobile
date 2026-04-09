import React, { useState, useRef, useEffect } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet,
  StatusBar, SafeAreaView,
} from "react-native";
import { T } from "../src/services/theme";
import { checkHealth } from "../src/services/api";
import ChatScreen from "../src/screens/ChatScreen";
import LibraryScreen from "../src/screens/LibraryScreen";
import LabScreen from "../src/screens/LabScreen";
import ProgressScreen from "../src/screens/ProgressScreen";

const TABS = [
  { id: "chat", label: "Chat", icon: "💬" },
  { id: "library", label: "Library", icon: "📚" },
  { id: "lab", label: "Lab", icon: "🔬" },
  { id: "progress", label: "Progress", icon: "🗺️" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("chat");
  const [lesson, setLesson] = useState("photosynthesis");
  const [hintsUsed, setHintsUsed] = useState(0);
  const [userTurns, setUserTurns] = useState(0);
  const [backendStatus, setBackendStatus] = useState("checking");
  const [pendingImage, setPendingImage] = useState(null);
  const chatRef = useRef();

  useEffect(() => {
    checkHealth()
      .then(() => setBackendStatus("online"))
      .catch(() => setBackendStatus("offline"));
  }, []);

  const handleImageReady = (b64, mime) => {
    setPendingImage({ b64, mime });
    setActiveTab("chat");
  };

  // When switching to chat with a pending image, send it
  useEffect(() => {
    if (activeTab === "chat" && pendingImage) {
      setTimeout(() => {
        ChatScreen.sendImage?.(pendingImage.b64, pendingImage.mime);
        setPendingImage(null);
      }, 300);
    }
  }, [activeTab, pendingImage]);

  const switchLesson = (l) => {
    setLesson(l);
    setHintsUsed(0);
    setUserTurns(0);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={T.surface} />

      {/* ── HEADER ── */}
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <View style={styles.logoBox}>
            <Text style={{ fontSize: 18 }}>🔬</Text>
          </View>
          <View>
            <Text style={styles.logoText}>SciSage</Text>
            <Text style={styles.logoSub}>AI SCIENCE TUTOR</Text>
          </View>
        </View>

        {/* Lesson switcher */}
        <View style={styles.lessonRow}>
          {[
            { id: "photosynthesis", label: "🌿" },
            { id: "waterCycle", label: "💧" },
          ].map((l) => (
            <TouchableOpacity
              key={l.id}
              style={[styles.lessonBtn, lesson === l.id && styles.lessonBtnActive]}
              onPress={() => switchLesson(l.id)}
            >
              <Text style={styles.lessonBtnText}>{l.label}</Text>
            </TouchableOpacity>
          ))}

          {/* Status dot */}
          <View style={[styles.statusBadge, { borderColor: backendStatus === "online" ? T.accent : T.red }]}>
            <View style={[styles.statusDot, { backgroundColor: backendStatus === "online" ? T.accent : T.red }]} />
            <Text style={[styles.statusText, { color: backendStatus === "online" ? T.accent : T.red }]}>
              {backendStatus === "online" ? "LIVE" : backendStatus === "offline" ? "OFF" : "…"}
            </Text>
          </View>
        </View>
      </View>

      {/* ── SCREENS ── */}
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1, display: activeTab === "chat" ? "flex" : "none" }}>
          <ChatScreen
            lesson={lesson}
            hintsUsed={hintsUsed}
            onHintUsed={() => {
              setHintsUsed((h) => Math.min(h + 1, 3));
              setUserTurns((t) => t + 1);
            }}
          />
        </View>
        <View style={{ flex: 1, display: activeTab === "library" ? "flex" : "none" }}>
          <LibraryScreen lesson={lesson} />
        </View>
        <View style={{ flex: 1, display: activeTab === "lab" ? "flex" : "none" }}>
          <LabScreen onImageReady={handleImageReady} />
        </View>
        <View style={{ flex: 1, display: activeTab === "progress" ? "flex" : "none" }}>
          <ProgressScreen lesson={lesson} userTurns={userTurns} hintsUsed={hintsUsed} />
        </View>
      </View>

      {/* ── BOTTOM TAB BAR ── */}
      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabBtn}
              onPress={() => setActiveTab(tab.id)}
            >
              <Text style={styles.tabIcon}>{tab.icon}</Text>
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {tab.label}
              </Text>
              {active && <View style={styles.tabIndicator} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: T.bg },
  header: {
    backgroundColor: T.surface,
    borderBottomWidth: 1, borderBottomColor: T.border,
    paddingHorizontal: 16, paddingVertical: 10,
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between",
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoBox: {
    width: 36, height: 36, borderRadius: 9,
    backgroundColor: "#1e5a08",
    alignItems: "center", justifyContent: "center",
  },
  logoText: { color: T.text, fontSize: 16, fontWeight: "700" },
  logoSub: { color: T.muted, fontSize: 8, letterSpacing: 1 },
  lessonRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  lessonBtn: {
    borderWidth: 1.5, borderColor: T.border,
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5,
  },
  lessonBtnActive: { backgroundColor: T.accent, borderColor: T.accent },
  lessonBtnText: { fontSize: 16 },
  statusBadge: {
    flexDirection: "row", alignItems: "center", gap: 4,
    borderWidth: 1, borderRadius: 8,
    paddingHorizontal: 7, paddingVertical: 3,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 9, fontWeight: "700" },
  tabBar: {
    flexDirection: "row",
    backgroundColor: T.surface,
    borderTopWidth: 1, borderTopColor: T.border,
    paddingBottom: 8, paddingTop: 6,
  },
  tabBtn: {
    flex: 1, alignItems: "center", justifyContent: "center",
    paddingVertical: 4, position: "relative",
  },
  tabIcon: { fontSize: 22, marginBottom: 2 },
  tabLabel: { color: T.muted, fontSize: 10 },
  tabLabelActive: { color: T.accent, fontWeight: "700" },
  tabIndicator: {
    position: "absolute", bottom: -6,
    width: 24, height: 3, borderRadius: 2,
    backgroundColor: T.accent,
  },
});
