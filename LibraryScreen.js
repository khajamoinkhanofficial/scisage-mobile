import React, { useState } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { T } from "../services/theme";
import { uploadPDF } from "../services/api";

const BUILT_IN = [
  { icon: "🌿", title: "Photosynthesis", grade: "Grade 4–5", active: true },
  { icon: "💧", title: "Water Cycle", grade: "Grade 4–5", active: true },
  { icon: "🦴", title: "Human Skeleton", grade: "Grade 5–6", active: false },
  { icon: "⚡", title: "Electricity", grade: "Grade 6", active: false },
];

export default function LibraryScreen({ lesson }) {
  const [pdfs, setPdfs] = useState([]);
  const [uploading, setUploading] = useState(false);

  const pickAndUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      setUploading(true);

      const data = await uploadPDF({
        uri: file.uri,
        name: file.name,
        lesson,
      });

      setPdfs((prev) => [
        ...prev,
        {
          name: file.name,
          docId: data.doc_id,
          chunks: data.chunks_created,
          pages: data.pages_processed,
        },
      ]);

      Alert.alert(
        "✅ Indexed!",
        `${data.chunks_created} passages from ${data.pages_processed} pages are ready. Sage will now answer from your textbook!`
      );
    } catch (e) {
      Alert.alert("Upload Failed", e.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>

      {/* Header */}
      <Text style={styles.heading}>📚 My Library</Text>
      <Text style={styles.sub}>
        Upload your science textbook PDF so Sage answers from YOUR exact syllabus — not just general knowledge.
      </Text>

      {/* Upload button */}
      <TouchableOpacity
        style={[styles.uploadBtn, uploading && { opacity: 0.6 }]}
        onPress={pickAndUpload}
        disabled={uploading}
      >
        {uploading ? (
          <>
            <ActivityIndicator color={T.accent} size="small" />
            <Text style={styles.uploadBtnText}>Indexing your PDF…</Text>
            <Text style={styles.uploadSubText}>This takes 10–30 seconds</Text>
          </>
        ) : (
          <>
            <Text style={{ fontSize: 32 }}>📄</Text>
            <Text style={styles.uploadBtnText}>Tap to Upload PDF</Text>
            <Text style={styles.uploadSubText}>Textbooks · Worksheets · Notes</Text>
          </>
        )}
      </TouchableOpacity>

      {/* Uploaded PDFs */}
      {pdfs.length > 0 && (
        <View style={{ marginTop: 20 }}>
          <Text style={styles.sectionLabel}>UPLOADED & INDEXED</Text>
          {pdfs.map((p, i) => (
            <View key={i} style={styles.pdfCard}>
              <Text style={{ fontSize: 22 }}>📄</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.pdfName} numberOfLines={1}>{p.name}</Text>
                <Text style={styles.pdfMeta}>{p.chunks} passages · {p.pages} pages · Ready ✓</Text>
              </View>
              <View style={styles.activeDot} />
            </View>
          ))}
        </View>
      )}

      {/* Built-in lessons */}
      <View style={{ marginTop: 24 }}>
        <Text style={styles.sectionLabel}>BUILT-IN LESSONS</Text>
        {BUILT_IN.map((l, i) => (
          <View key={i} style={[styles.lessonCard, !l.active && { opacity: 0.35 }]}>
            <Text style={{ fontSize: 22 }}>{l.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.lessonTitle}>{l.title}</Text>
              <Text style={styles.lessonGrade}>{l.grade}</Text>
            </View>
            {l.active && <Text style={styles.liveTag}>LIVE</Text>}
            {!l.active && <Text style={styles.soonTag}>SOON</Text>}
          </View>
        ))}
      </View>

      {/* Tip */}
      <View style={styles.tip}>
        <Text style={styles.tipTitle}>💡 Pro Tip</Text>
        <Text style={styles.tipText}>
          Upload the exact textbook your school uses. Sage will quote directly from it and reference page numbers in its hints!
        </Text>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: T.bg },
  heading: {
    color: T.text, fontSize: 22, fontWeight: "700", marginBottom: 8,
  },
  sub: {
    color: T.muted, fontSize: 13, lineHeight: 20, marginBottom: 20,
  },
  uploadBtn: {
    backgroundColor: T.card,
    borderWidth: 2, borderColor: T.accent,
    borderStyle: "dashed", borderRadius: 16,
    padding: 28, alignItems: "center", gap: 8,
  },
  uploadBtnText: {
    color: T.text, fontSize: 16, fontWeight: "700",
  },
  uploadSubText: {
    color: T.muted, fontSize: 12,
  },
  sectionLabel: {
    color: T.muted, fontSize: 10, letterSpacing: 1.2,
    textTransform: "uppercase", marginBottom: 10,
  },
  pdfCard: {
    backgroundColor: T.surface, borderWidth: 1, borderColor: T.border,
    borderRadius: 12, padding: 12,
    flexDirection: "row", alignItems: "center",
    gap: 10, marginBottom: 8,
  },
  pdfName: { color: T.text, fontSize: 13, fontWeight: "600" },
  pdfMeta: { color: T.muted, fontSize: 11, marginTop: 2 },
  activeDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: T.accent,
    shadowColor: T.accent, shadowOpacity: 0.8, shadowRadius: 4,
  },
  lessonCard: {
    backgroundColor: T.card, borderWidth: 1, borderColor: T.border,
    borderRadius: 12, padding: 12,
    flexDirection: "row", alignItems: "center",
    gap: 10, marginBottom: 8,
  },
  lessonTitle: { color: T.text, fontSize: 14, fontWeight: "600" },
  lessonGrade: { color: T.muted, fontSize: 11, marginTop: 2 },
  liveTag: {
    color: T.accent, fontSize: 10, fontWeight: "700",
    borderWidth: 1, borderColor: T.accent,
    borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2,
  },
  soonTag: {
    color: T.muted, fontSize: 10,
    borderWidth: 1, borderColor: T.border,
    borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2,
  },
  tip: {
    marginTop: 24, backgroundColor: "#1a2e10",
    borderWidth: 1, borderColor: T.border,
    borderRadius: 12, padding: 14,
  },
  tipTitle: { color: T.warm, fontSize: 13, fontWeight: "700", marginBottom: 6 },
  tipText: { color: T.muted, fontSize: 12, lineHeight: 18 },
});
