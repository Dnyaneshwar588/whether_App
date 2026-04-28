import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/colors';
import { getWeatherEmoji } from '../services/weatherService';

export default function ForecastCard({ day, index, isToday }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1, duration: 400,
        delay: index * 100,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0, tension: 100,
        delay: index * 100,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const emoji = getWeatherEmoji(day.condition, day.icon);
  const tempRange = day.tempMax - day.tempMin;

  return (
    <Animated.View style={[styles.wrapper, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <LinearGradient
        colors={isToday
          ? ['rgba(0,212,255,0.2)', 'rgba(0,212,255,0.05)']
          : ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.02)']
        }
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={[styles.card, isToday && styles.todayCard]}
      >
        {/* Day label */}
        <Text style={[styles.dayName, isToday && styles.todayText]}>
          {isToday ? 'Today' : day.dayName}
        </Text>
        <Text style={styles.shortDate}>{day.shortDate}</Text>

        {/* Weather icon */}
        <Text style={styles.emoji}>{emoji}</Text>

        {/* Condition */}
        <Text style={styles.condition} numberOfLines={1}>{day.condition}</Text>

        {/* Temp */}
        <View style={styles.tempRow}>
          <Text style={styles.tempMax}>{day.tempMax}°</Text>
          <Text style={styles.tempMin}>{day.tempMin}°</Text>
        </View>

        {/* Temp bar */}
        <View style={styles.barBg}>
          <LinearGradient
            colors={isToday ? ['#00D4FF', '#0099CC'] : ['#FFD700', '#FF8E53']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={[styles.barFill, { width: `${Math.min(100, (tempRange / 20) * 100)}%` }]}
          />
        </View>

        {/* Humidity */}
        <View style={styles.bottomRow}>
          <Text style={styles.metaText}>💧 {day.humidity}%</Text>
          <Text style={styles.metaText}>💨 {day.wind}m/s</Text>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginRight: 12,
  },
  card: {
    width: 130,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 14,
    alignItems: 'center',
  },
  todayCard: {
    borderColor: COLORS.accent,
    borderWidth: 1.5,
  },
  dayName: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  todayText: {
    color: COLORS.accent,
  },
  shortDate: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
    marginBottom: 10,
  },
  emoji: {
    fontSize: 36,
    marginBottom: 8,
  },
  condition: {
    color: COLORS.textSecondary,
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 10,
    textTransform: 'capitalize',
  },
  tempRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'baseline',
    marginBottom: 8,
  },
  tempMax: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  tempMin: {
    color: COLORS.textMuted,
    fontSize: 15,
    fontWeight: '500',
  },
  barBg: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    marginBottom: 10,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  metaText: {
    color: COLORS.textMuted,
    fontSize: 10,
  },
});
