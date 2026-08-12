import { Feather, Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, FontFamily, Spacing } from '@/constants/theme';
import { formatTimeAgo } from '@/lib/format-time';
import type { FeedPost } from '@/types/watch-party';

type LiveFeedProps = {
  posts: FeedPost[];
  currentUserId: string | undefined;
  onSubmit: (message: string) => Promise<void>;
  submitting: boolean;
  onToggleLike: (postId: string, wasLiked: boolean) => void;
};

export function LiveFeed({ posts, currentUserId, onSubmit, submitting, onToggleLike }: LiveFeedProps) {
  const [message, setMessage] = useState('');

  async function handleSend() {
    const trimmed = message.trim();
    if (!trimmed) return;
    setMessage('');
    try {
      await onSubmit(trimmed);
    } catch {
      setMessage(trimmed);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Live feed</Text>

      <View style={styles.inputRow}>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Share something with the crowd…"
          placeholderTextColor={colors.slateDim}
          style={styles.input}
          multiline
        />
        <Pressable
          onPress={handleSend}
          disabled={submitting || !message.trim()}
          style={({ pressed }) => [
            styles.sendButton,
            pressed && styles.sendButtonPressed,
            (submitting || !message.trim()) && styles.sendButtonDisabled,
          ]}>
          {submitting ? (
            <ActivityIndicator color={colors.navy} size="small" />
          ) : (
            <Feather name="send" size={16} color={colors.navy} />
          )}
        </Pressable>
      </View>

      <View style={styles.list}>
        {posts.length === 0 && (
          <Text style={styles.emptyText}>Be the first to post in the live feed.</Text>
        )}
        {posts.map((post) => {
          const isMine = post.userId === currentUserId;
          return (
            <View key={post.id} style={styles.postRow}>
              <View style={styles.postContent}>
                <View style={styles.postHeaderRow}>
                  <Text style={[styles.posterName, { color: isMine ? colors.blue : colors.mist }]}>
                    {post.posterName}
                  </Text>
                  <Text style={styles.timestamp}>{formatTimeAgo(new Date(post.createdAt))}</Text>
                </View>
                <Text style={styles.message}>{post.message}</Text>
              </View>
              <Pressable
                onPress={() => onToggleLike(post.id, post.likedByMe)}
                hitSlop={8}
                style={styles.likeButton}>
                <Ionicons
                  name={post.likedByMe ? 'heart' : 'heart-outline'}
                  size={16}
                  color={post.likedByMe ? colors.ember : colors.slate}
                />
                <Text style={[styles.likeCount, post.likedByMe && styles.likeCountActive]}>
                  {post.likeCount}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.three,
  },
  title: {
    fontFamily: FontFamily.bodyBold,
    fontSize: 16,
    color: colors.mist,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.two,
  },
  input: {
    flex: 1,
    backgroundColor: colors.navyCard,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    color: colors.mist,
    fontFamily: FontFamily.body,
    fontSize: 14,
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.ember,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonPressed: {
    opacity: 0.85,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  list: {
    gap: Spacing.three,
  },
  emptyText: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: colors.slateDim,
    textAlign: 'center',
    paddingVertical: Spacing.three,
  },
  postRow: {
    flexDirection: 'row',
    backgroundColor: colors.navyCard,
    borderRadius: 14,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  postContent: {
    flex: 1,
    gap: 4,
  },
  postHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  posterName: {
    fontFamily: FontFamily.bodySemiBold,
    fontSize: 13,
  },
  timestamp: {
    fontFamily: FontFamily.mono,
    fontSize: 10,
    color: colors.slateDim,
  },
  message: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: colors.mist,
    lineHeight: 20,
  },
  likeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minWidth: 32,
  },
  likeCount: {
    fontFamily: FontFamily.mono,
    fontSize: 11,
    color: colors.slate,
  },
  likeCountActive: {
    color: colors.ember,
  },
});
