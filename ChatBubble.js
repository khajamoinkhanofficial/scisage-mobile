import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { T } from "../services/theme";

function parseMd(text) {
  // Returns array of {text, bold, italic} segments
  const segments = [];
  const regex = /\*\*(.*?)\*\*|\*(.*?)\*/g;
  let last = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) {
      segments.push({ text: text.slice(last, match.index), bold: false, italic: false });
    }
    if (match[1] !== undefined) {
      segments.push({ text: match[1], bold: true, italic: false });
    } else if (match[2] !== undefined) {
      segments.push({ text: match[2], bold: false, italic: true });
    }
    last = regex.lastIndex;
  }
  if (last < text.length) {
    segments.push({ text: text.slice(last), bold: false, italic: false });
  }
  return segments;
}

export default function ChatBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <View style={[styles.row, isUser && styles.rowReverse]}>
      {/* Avatar */}
      <View style={[styles.avatar, { borderColor: isUser ? T.warm : T.blue }]}>
        <Text style={styles.avatarEmoji}>{isUser ? "👤" : "🌿"}</Text>
      </View>

      <View style={{ maxWidth: "76%" }}>
        {/* Name */}
        <Text style={[styles.name, isUser && { textAlign: "right" }]}>
          {isUser ? "You" : "Sage · AI Tutor"}
        </Text>

        {/* Bubble */}
        <View style={[
          styles.bubble,
          isUser ? styles.userBubble : styles.sageBubble,
        ]}>
          {/* Image if present */}
          {message.image && (
            <Image
              source={{ uri: `data:${message.imageType || "image/png"};base64,${message.image}` }}
              style={styles.image}
              resizeMode="contain"
            />
          )}

          {/* Text with basic markdown */}
          <Text style={styles.bubbleText}>
            {parseMd(message.text || "").map((seg, i) => (
              <Text
                key={i}
                style={[
                  seg.bold && styles.bold,
                  seg.italic && styles.italic,
                ]}
              >
                {seg.text}
              </Text>
            ))}
          </Text>
        </View>

        {/* Hint dots */}
        {!isUser && typeof message.hintLevel === "number" && message.hintLevel > 0 && (
          <View style={styles.hintRow}>
            {[1, 2, 3].map((n) => (
              <View
                key={n}
                style={[styles.dot, { backgroundColor: n <= message.hintLevel ? T.warm : T.border }]}
              />
            ))}
            <Text style={styles.hintText}>hint {message.hintLevel}/3</Text>
          </View>
        )}

        {/* RAG source badge */}
        {!isUser && message.sources?.length > 0 && (
          <View style={styles.sourceBadge}>
            <Text style={styles.sourceText}>
              📄 From your textbook · page {message.sources[0].source_page} · {Math.round(message.sources[0].score * 100)}% match
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 18,
    gap: 10,
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    backgroundColor: "#142830",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarEmoji: {
    fontSize: 18,
  },
  name: {
    fontSize: 11,
    color: T.muted,
    marginBottom: 4,
  },
  bubble: {
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
  },
  userBubble: {
    backgroundColor: T.userBg,
    borderColor: T.userBorder,
    borderTopRightRadius: 3,
  },
  sageBubble: {
    backgroundColor: T.sageBg,
    borderColor: T.sageBorder,
    borderTopLeftRadius: 3,
  },
  bubbleText: {
    color: T.text,
    fontSize: 14,
    lineHeight: 22,
  },
  bold: {
    fontWeight: "700",
    color: "#a0d870",
  },
  italic: {
    fontStyle: "italic",
    color: "#e0c060",
  },
  image: {
    width: "100%",
    height: 180,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: T.border,
  },
  hintRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 5,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  hintText: {
    fontSize: 10,
    color: T.muted,
    marginLeft: 3,
  },
  sourceBadge: {
    marginTop: 6,
    backgroundColor: "#0a2018",
    borderWidth: 1,
    borderColor: T.border,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  sourceText: {
    fontSize: 10,
    color: T.muted,
  },
});
