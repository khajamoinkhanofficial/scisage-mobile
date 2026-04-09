import React, { useState, useRef, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView,
  Platform, Alert,
} from "react-native";
import { T } from "../services/theme";
import { sendChat } from "../services/api";
import ChatBubble from "../components/ChatBubble";

const WELCOME = {
  id: "welcome",
  role: "assistant",
  text: "Hey there, Scientist! 🌿 I'm Sage, your AI science tutor.\n\nAsk me anything about **Photosynthesis** or the **Water Cycle** — I'll guide you to the answer without just giving it away!\n\nOr go to the Library tab to upload your textbook PDF.",
  hintLevel: 0,
  sources: [],
};

const STARTERS = [
  "What is photosynthesis?",
  "What do plants need to make food?",
  "How does the water cycle work?",
  "I'm stuck, give me a hint!",
];

export default function ChatScreen({ lesson, hintsUsed, onHintUsed }) {
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef();

  // Reset when lesson changes
  useEffect(() => {
    setMessages([WELCOME]);
  }, [lesson]);

  const send = async (text, imageB64 = null, imageMime = null) => {
    const trimmed = text.trim();
    if (!trimmed && !imageB64) return;

    const userMsg = {
      id: Date.now().toString(),
      role: "user",
      text: trimmed || "(I uploaded a drawing for you to analyse!)",
      image: imageB64 || null,
      imageType: imageMime || null,
    };

    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setLoading(true);

    try {
      const result = await sendChat({ messages: updated, lesson, hintsUsed });
      const isHint = /hint|think about|what do you|close|not quite|try again|remember|clue/i.test(result.reply);
      if (isHint) onHintUsed();

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          text: result.reply,
          hintLevel: isHint ? Math.min(hintsUsed + 1, 3) : 0,
          sources: result.sources || [],
        },
      ]);
    } catch (e) {
      Alert.alert("Connection Error", e.message);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          text: `Hmm, I had a hiccup! 🧠 Please try again in a moment.\n\n_(${e.message})_`,
          hintLevel: 0,
          sources: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Called from parent (Lab tab sends image here)
  ChatScreen.sendImage = (b64, mime) => send("", b64, mime);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: T.bg }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={90}
    >
      {/* Messages */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => <ChatBubble message={item} />}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        ListFooterComponent={
          loading ? (
            <View style={styles.typingRow}>
              <View style={[styles.avatar, { borderColor: T.blue }]}>
                <Text style={{ fontSize: 18 }}>🌿</Text>
              </View>
              <View style={styles.typingBubble}>
                <ActivityIndicator color={T.blue} size="small" />
                <Text style={styles.typingText}>Sage is thinking…</Text>
              </View>
            </View>
          ) : null
        }
      />

      {/* Starter buttons — only show on first message */}
      {messages.length === 1 && !loading && (
        <View style={styles.starters}>
          {STARTERS.map((s, i) => (
            <TouchableOpacity key={i} style={styles.starterBtn} onPress={() => send(s)}>
              <Text style={styles.starterText}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Input bar */}
      <View style={styles.inputBar}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder={loading ? "Sage is thinking…" : "Ask a question or share your answer…"}
          placeholderTextColor={T.muted}
          style={styles.input}
          multiline
          editable={!loading}
          returnKeyType="send"
          onSubmitEditing={() => send(input)}
        />
        <TouchableOpacity
          style={[styles.sendBtn, { backgroundColor: input.trim() && !loading ? T.accent : T.border }]}
          onPress={() => send(input)}
          disabled={!input.trim() || loading}
        >
          <Text style={styles.sendIcon}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: 16,
    paddingBottom: 8,
  },
  typingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  avatar: {
    width: 36, height: 36, borderRadius: 18,
    borderWidth: 2, backgroundColor: "#142830",
    alignItems: "center", justifyContent: "center",
  },
  typingBubble: {
    backgroundColor: T.sageBg,
    borderWidth: 1, borderColor: T.sageBorder,
    borderRadius: 16, borderTopLeftRadius: 3,
    padding: 12, flexDirection: "row",
    alignItems: "center", gap: 8,
  },
  typingText: {
    color: T.muted, fontSize: 13,
  },
  starters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  starterBtn: {
    borderWidth: 1,
    borderColor: T.border,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  starterText: {
    color: T.muted,
    fontSize: 12,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    padding: 12,
    backgroundColor: T.card,
    borderTopWidth: 1,
    borderTopColor: T.border,
  },
  input: {
    flex: 1,
    backgroundColor: T.surface,
    borderWidth: 1.5,
    borderColor: T.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: T.text,
    fontSize: 14,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44, height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  sendIcon: {
    color: "#0d1a10",
    fontSize: 18,
    fontWeight: "bold",
  },
});
