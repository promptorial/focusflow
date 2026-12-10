import { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../src/constants/theme';
import { getModuleById } from '../../src/data/education-modules';
import { EducationCard } from '../../src/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_PADDING = SPACING.lg * 2;
const CARD_WIDTH = SCREEN_WIDTH - CARD_PADDING;

function getCardStyle(type: EducationCard['type']) {
  switch (type) {
    case 'reflection':
      return {
        backgroundColor: COLORS.light.surfaceTimer,
        borderColor: COLORS.light.accentPrimary + '30',
      };
    case 'action':
      return {
        backgroundColor: COLORS.light.accentPrimary + '10',
        borderColor: COLORS.light.accentPrimary + '40',
      };
    default:
      return {
        backgroundColor: COLORS.light.cardBg,
        borderColor: COLORS.light.border,
      };
  }
}

function getCardLabel(type: EducationCard['type']): string | null {
  switch (type) {
    case 'reflection':
      return '💭 Reflection';
    case 'action':
      return '⚡ Action';
    default:
      return null;
  }
}

export default function ModuleViewerScreen() {
  const { moduleId } = useLocalSearchParams<{ moduleId: string }>();
  const module = getModuleById(moduleId ?? '');
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef<any>(null);

  if (!module) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Module not found.</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityLabel="Go back"
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const cards = module.content;
  const isLastCard = currentIndex === cards.length - 1;

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    setCurrentIndex(index);
  };

  const handleDone = () => {
    // TODO: Mark module as completed in education_progress table
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.headerBackButton}
          accessibilityLabel="Go back"
        >
          <Text style={styles.headerBackText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {module.title}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Cards */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.cardsScroll}
        decelerationRate="fast"
      >
        {cards.map((card, index) => {
          const cardStyle = getCardStyle(card.type);
          const label = getCardLabel(card.type);

          return (
            <View key={card.id} style={styles.cardWrapper}>
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: cardStyle.backgroundColor,
                    borderColor: cardStyle.borderColor,
                  },
                ]}
              >
                {label && (
                  <Text style={styles.cardLabel}>{label}</Text>
                )}
                <Text style={styles.cardText}>{card.text}</Text>

                {/* Show takeaway on last card */}
                {index === cards.length - 1 && (
                  <View style={styles.takeaway}>
                    <Text style={styles.takeawayLabel}>Try it now:</Text>
                    <Text style={styles.takeawayText}>
                      {module.takeawayAction}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Progress dots and actions */}
      <View style={styles.footer}>
        {/* Dots */}
        <View style={styles.dots}>
          {cards.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentIndex && styles.dotActive,
                index < currentIndex && styles.dotDone,
              ]}
            />
          ))}
        </View>

        {/* Card count */}
        <Text style={styles.cardCount}>
          {currentIndex + 1} of {cards.length}
        </Text>

        {/* Done button on last card */}
        {isLastCard && (
          <TouchableOpacity
            style={styles.doneButton}
            onPress={handleDone}
            accessibilityLabel="Done with this module"
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.light.bgPrimary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  errorText: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.textSecondary,
    marginBottom: SPACING.lg,
  },
  backButton: {
    padding: SPACING.md,
  },
  backButtonText: {
    fontSize: FONT_SIZES.default.body,
    color: COLORS.light.accentPrimary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  headerBackButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerBackText: {
    fontSize: 24,
    color: COLORS.light.textPrimary,
  },
  headerTitle: {
    flex: 1,
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.textPrimary,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 44,
  },
  cardsScroll: {
    flex: 1,
  },
  cardWrapper: {
    width: SCREEN_WIDTH,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'center',
  },
  card: {
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    padding: SPACING.xl,
    minHeight: 300,
    justifyContent: 'center',
  },
  cardLabel: {
    fontSize: FONT_SIZES.default.bodySmall,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.accentPrimary,
    marginBottom: SPACING.lg,
  },
  cardText: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.regular,
    color: COLORS.light.textPrimary,
    lineHeight: 26,
  },
  takeaway: {
    marginTop: SPACING.xl,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.light.border,
  },
  takeawayLabel: {
    fontSize: FONT_SIZES.default.bodySmall,
    fontWeight: FONT_WEIGHTS.semibold,
    color: COLORS.light.accentPrimary,
    marginBottom: SPACING.xs,
  },
  takeawayText: {
    fontSize: FONT_SIZES.default.body,
    fontWeight: FONT_WEIGHTS.medium,
    color: COLORS.light.textPrimary,
  },
  footer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl,
    paddingTop: SPACING.lg,
    alignItems: 'center',
    gap: SPACING.md,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.light.border,
  },
  dotActive: {
    backgroundColor: COLORS.light.accentPrimary,
    width: 20,
  },
  dotDone: {
    backgroundColor: COLORS.light.accentSecondary,
  },
  cardCount: {
    fontSize: FONT_SIZES.default.caption,
    color: COLORS.light.textMuted,
  },
  doneButton: {
    backgroundColor: COLORS.light.accentPrimary,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xxl * 2,
    minHeight: 56,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  doneButtonText: {
    fontSize: FONT_SIZES.default.h3,
    fontWeight: FONT_WEIGHTS.semibold,
    color: '#FFFFFF',
  },
});
