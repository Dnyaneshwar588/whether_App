import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/colors';
import { getWeatherEmoji, getWindDirection } from '../services/weatherService';

const { width } = Dimensions.get('window');

export default function CurrentWeather({ data }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const emojiScale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 80, useNativeDriver: true }),
      Animated.spring(emojiScale, { toValue: 1, tension: 60, useNativeDriver: true }),
    ]).start();
  }, [data]);

  if (!data) return null;

  const emoji = getWeatherEmoji(data.weather[0].main, data.weather[0].icon);
  const windDir = getWindDirection(data.wind.deg || 0);
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      {/* Location & Date */}
      <View style={styles.header}>
        <Text style={styles.locationPin}>📍</Text>
        <View>
          <Text style={styles.cityName}>
            {data.name}, {data.sys.country}
          </Text>
          <Text style={styles.dateText}>{dateStr} · {timeStr}</Text>
        </View>
      </View>

      {/* Main Temp + Emoji */}
      <View style={styles.mainSection}>
        <Animated.Text style={[styles.weatherEmoji, { transform: [{ scale: emojiScale }] }]}>
          {emoji}
        </Animated.Text>
        <View style={styles.tempContainer}>
          <Text style={styles.temperature}>{Math.round(data.main.temp)}°</Text>
          <Text style={styles.unit}>C</Text>
        </View>
        <Text style={styles.condition}>{data.weather[0].description}</Text>
        <Text style={styles.feelsLike}>
          Feels like {Math.round(data.main.feels_like)}° · {data.weather[0].main}
        </Text>
      </View>

      {/* Stats Row */}
      <LinearGradient
        colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.03)']}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={styles.statsCard}
      >
        <StatItem icon="💧" label="Humidity" value={`${data.main.humidity}%`} />
        <View style={styles.divider} />
        <StatItem icon="💨" label="Wind" value={`${Math.round(data.wind.speed)} m/s ${windDir}`} />
        <View style={styles.divider} />
        <StatItem icon="🌡️" label="Min / Max" value={`${Math.round(data.main.temp_min)}° / ${Math.round(data.main.temp_max)}°`} />
        <View style={styles.divider} />
        <StatItem icon="⚡" label="Pressure" value={`${data.main.pressure} hPa`} />
      </LinearGradient>

      {/* Sunrise / Sunset */}
      <View style={styles.sunRow}>
        <SunItem icon="🌅" label="Sunrise" time={data.sys.sunrise} />
        <View style={styles.sunDivider} />
        <SunItem icon="🌇" label="Sunset" time={data.sys.sunset} />
        <View style={styles.sunDivider} />
        <StatItem icon="👁️" label="Visibility" value={`${(data.visibility / 1000).toFixed(1)} km`} />
      </View>
    </Animated.View>
  );
}

function StatItem({ icon, label, value }) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function SunItem({ icon, label, time }) {
  const t = new Date(time * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  return (
    <View style={styles.statItem}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{t}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 8,
  },
  locationPin: {
    fontSize: 20,
  },
  cityName: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  dateText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  mainSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  weatherEmoji: {
    fontSize: 80,
    marginBottom: 8,
  },
  tempContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  temperature: {
    color: COLORS.textPrimary,
    fontSize: 88,
    fontWeight: '200',
    letterSpacing: -4,
    lineHeight: 90,
  },
  unit: {
    color: COLORS.textSecondary,
    fontSize: 32,
    fontWeight: '300',
    marginTop: 12,
    marginLeft: 4,
  },
  condition: {
    color: COLORS.accent,
    fontSize: 18,
    fontWeight: '600',
    textTransform: 'capitalize',
    marginTop: 4,
  },
  feelsLike: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 6,
  },
  statsCard: {
    flexDirection: 'row',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 16,
    marginBottom: 12,
    justifyContent: 'space-around',
  },
  sunRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: 16,
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  statValue: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  statLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
    textAlign: 'center',
  },
  divider: {
    width: 1,
    backgroundColor: COLORS.cardBorder,
    marginVertical: 4,
  },
  sunDivider: {
    width: 1,
    backgroundColor: COLORS.cardBorder,
    marginVertical: 4,
  },
});
