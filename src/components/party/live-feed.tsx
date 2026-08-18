import { Ellipsis, Flag, Heart, Send } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { PostActionsSheet } from '@/components/party/post-actions-sheet';
import { colors, FontFamily, radius, Spacing } from '@/constants/theme';
import type { ReportReason } from '@/hooks/use-watch-party-detail';
import { formatTimeAgo } from '@/lib/format-time';
import type { FeedPost } from '@/types/watch-party';

type LiveFeedProps = {
  posts: FeedPost[];
  postsLoading: boolean;
  postsError: boolean;
  currentUserId: string | undefined;
  onSubmit: (message: string) => Promise<void>;
  submitting: boolean;
  onToggleLike: (postId: string, wasLiked: boolean) => void;
  onReport: (postId: string, reason: ReportReason) => Promise<void>;
  onBlock: (authorId: string) => Promise<void>;
};

export function LiveFeed({
  posts,
  postsLoading,
  postsError,
  currentUserId,
  onSubmit,
  submitting,
  onToggleLike,
  onReport,
  onBlock,
}: LiveFeedProps) {
  const [message, setMessage] = useState('');
  const [postError, setPostError] = useState<string | null>(null);
  const [activePost, setActivePost] = useState<FeedPost | null>(null);
  const [sheetStage, setSheetStage] = useState<'report' | 'reported' | 'block'>('report');
  const [actionSubmitting, setActionSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  async function handleSend() {
    const trimmed = message.trim();
    if (!trimmed) return;
    setPostError(null);
    setMessage('');
    try {
      await onSubmit(trimmed);
    } catch (err) {
      setMessage(trimmed);
      setPostError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    }
  }

  function openReport(post: FeedPost) {
    if (post.reportedByMe) return;
    setActivePost(post);
    setSheetStage('report');
  }

  function openBlock(post: FeedPost) {
    setActivePost(post);
    setSheetStage('block');
  }

  function closeSheet() {
    setActivePost(null);
  }

  async function handleSelectReason(reason: ReportReason) {
    if (!activePost) return;
    setActionSubmitting(true);
    setActionError(null);
    try {
      await onReport(activePost.id, reason);
      setSheetStage('reported');
      setTimeout(() => setActivePost(null), 1400);
    } catch (err) {
      closeSheet();
      setActionError(err instanceof Error ? err.message : "Couldn't submit your report. Try again.");
    } finally {
      setActionSubmitting(false);
    }
  }

  async function handleConfirmBlock() {
    if (!activePost) return;
    setActionSubmitting(true);
    setActionError(null);
    try {
      await onBlock(activePost.userId);
      setActivePost(null);
    } catch (err) {
      closeSheet();
      setActionError(err instanceof Error ? err.message : "Couldn't block this user. Try again.");
    } finally {
      setActionSubmitting(false);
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
            <Send size={16} color={colors.navy} />
          )}
        </Pressable>
      </View>
      {postError && <Text style={styles.postErrorText}>{postError}</Text>}
      {actionError && <Text style={styles.postErrorText}>{actionError}</Text>}

      <View style={styles.list}>
        {postsLoading ? (
          <ActivityIndicator size="small" color={colors.slate} style={styles.listStateIndicator} />
        ) : postsError ? (
          <Text style={styles.emptyText}>Couldn&apos;t load the feed.</Text>
        ) : posts.length === 0 ? (
          <Text style={styles.emptyText}>Be the first to post in the live feed.</Text>
        ) : null}
        {!postsLoading &&
          !postsError &&
          posts.map((post) => {
          const isMine = post.userId === currentUserId;
          return (
            <View key={post.id} style={styles.postRow}>
              <View style={styles.postContent}>
                <View style={styles.postHeaderRow}>
                  <Pressable disabled={isMine} onPress={() => openBlock(post)} hitSlop={4}>
                    <Text style={[styles.posterName, { color: isMine ? colors.blue : colors.mist }]}>
                      {post.posterName}
                    </Text>
                  </Pressable>
                  <Text style={styles.timestamp}>{formatTimeAgo(new Date(post.createdAt))}</Text>
                  {!isMine && (
                    <View style={styles.postActionsRow}>
                      <Pressable
                        onPress={() => openReport(post)}
                        disabled={post.reportedByMe}
                        hitSlop={6}
                        style={styles.postActionIcon}>
                        <Flag size={13} color={post.reportedByMe ? colors.slateDim : colors.slate} />
                      </Pressable>
                      <Pressable onPress={() => openBlock(post)} hitSlop={6} style={styles.postActionIcon}>
                        <Ellipsis size={14} color={colors.slate} />
                      </Pressable>
                    </View>
                  )}
                </View>
                <Text style={styles.message}>{post.message}</Text>
              </View>
              <Pressable
                onPress={() => onToggleLike(post.id, post.likedByMe)}
                hitSlop={8}
                style={styles.likeButton}>
                <Heart
                  size={16}
                  color={post.likedByMe ? colors.ember : colors.slate}
                  fill={post.likedByMe ? colors.ember : 'none'}
                />
                <Text style={[styles.likeCount, post.likedByMe && styles.likeCountActive]}>
                  {post.likeCount}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>

      <PostActionsSheet
        visible={!!activePost}
        stage={sheetStage}
        posterName={activePost?.posterName ?? ''}
        submitting={actionSubmitting}
        onClose={closeSheet}
        onSelectReason={handleSelectReason}
        onConfirmBlock={handleConfirmBlock}
      />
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
    borderRadius: radius.md,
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
    borderRadius: radius.full,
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
  postErrorText: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: colors.ember,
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
  listStateIndicator: {
    paddingVertical: Spacing.three,
  },
  postRow: {
    flexDirection: 'row',
    backgroundColor: colors.navyCard,
    borderRadius: radius.md,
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
  postActionsRow: {
    flexDirection: 'row',
    gap: 2,
    marginLeft: 'auto',
  },
  postActionIcon: {
    padding: 2,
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
