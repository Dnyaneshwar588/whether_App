import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Platform,
  StatusBar,
  Dimensions,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { fetchCurrentWeather, fetchForecast } from '../services/weatherService';
import { COLORS, CONDITION_GRADIENTS } from '../constants/colors';
import CurrentWeather from '../components/CurrentWeather';
import ForecastCard from '../components/ForecastCard';
import SearchBar from '../components/SearchBar';

const { height } = Dimensions.get('window');
const STORAGE_KEY = '@weather_last_city';

export default function HomeScreen() {
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastCity, setLastCity] = useState(null);
  const [useGps, setUseGps] = useState(true);
  const [bgColors, setBgColors] = useState(CONDITION_GRADIENTS.default);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  const animateIn = () => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  };

  const loadWeather = useCallback(async (city = null, fromGps = false) => {
    try {
      setError(null);
      let lat = null, lon = null, fetchCity = city;

      if (fromGps || (!city && useGps)) {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          lat = loc.coords.latitude;
          lon = loc.coords.longitude;
          fetchCity = null;
        } else {
          // fallback to last city or default
          const saved = await AsyncStorage.getItem(STORAGE_KEY);
          fetchCity = saved || 'Mumbai';
        }
      }

      const [weatherData, forecastData] = await Promise.all([
        fetchCurrentWeather(fetchCity, lat, lon),
        fetchForecast(fetchCity, lat, lon),
      ]);

      setCurrentWeather(weatherData);
      setForecast(forecastData);

      // Update background gradient based on condition
      const cond = weatherData.weather[0].main;
      setBgColors(CONDITION_GRADIENTS[cond] || CONDITION_GRADIENTS.default);

      // Cache city name
      await AsyncStorage.setItem(STORAGE_KEY, weatherData.name);
      setLastCity(weatherData.name);

      animateIn();
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [useGps]);

  useEffect(() => {
    loadWeather(null, true);
  }, []);

  const handleSearch = (city) => {
    setLoading(true);
    setUseGps(false);
    loadWeather(city, false);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadWeather(lastCity, false);
  };

  const handleGpsRetry = () => {
    setLoading(true);
    setUseGps(true);
    loadWeather(null, true);
  };

  const today = new Date().toLocaleDateString('en-US', { weekday: 'short' });

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <LinearGradient colors={bgColors} style={styles.gradient} start={{ x: 0, y: 0 }} end={{ x: 0.3, y: 1 }}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={COLORS.accent}
              colors={[COLORS.accent]}
            />
          }
        >
          {/* Header */}
          <View style={styles.topBar}>
            <View>
              <Text style={styles.appTitle}>WeatherNow</Text>
              <Text style={styles.appSubtitle}>Real-time forecast</Text>
            </View>
            <TouchableOpacity style={styles.gpsBtn} onPress={handleGpsRetry} activeOpacity={0.8}>
              <Text style={styles.gpsBtnText}>📍 GPS</Text>
            </TouchableOpacity>
          </View>

          {/* Search */}
          <SearchBar onSearch={handleSearch} loading={loading} />

          {/* Content */}
          {loading ? (
            <View style={styles.centered}>
              <ActivityIndicator size="large" color={COLORS.accent} />
              <Text style={styles.loadingText}>Fetching weather...</Text>
            </View>
          ) : error ? (
            <View style={styles.centered}>
              <Text style={styles.errorEmoji}>😕</Text>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={() => loadWeather(lastCity, false)}>
                <Text style={styles.retryText}>Try Again</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Animated.View style={{ opacity: fadeAnim }}>
              {/* Current Weather */}
              <CurrentWeather data={currentWeather} />

              {/* 5-Day Forecast Section */}
              <View style={styles.forecastSection}>
                <Text style={styles.sectionTitle}>5-Day Forecast</Text>
                <FlatList
                  data={forecast}
                  keyExtractor={(item, i) => `${item.dt}-${i}`}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.forecastList}
                  renderItem={({ item, index }) => (
                    <ForecastCard
                      day={item}
                      index={index}
                      isToday={item.dayName === today}
                    />
                  )}
                />
              </View>

              {/* Last Updated */}
              <Text style={styles.lastUpdated}>
                Last updated: {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </Animated.View>
          )}
        </ScrollView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0F0C29',
  },
  gradient: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 12 : 52,
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  appTitle: {
    color: COLORS.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  appSubtitle: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  gpsBtn: {
    backgroundColor: COLORS.accentSoft,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.accent,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  gpsBtnText: {
    color: COLORS.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  centered: {
    flex: 1,
    minHeight: height * 0.5,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  loadingText: {
    color: COLORS.textSecondary,
    marginTop: 16,
    fontSize: 15,
  },
  errorEmoji: {
    fontSize: 60,
    marginBottom: 16,
  },
  errorText: {
    color: COLORS.accentWarm,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 24,
  },
  retryBtn: {
    backgroundColor: COLORS.accentSoft,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.accent,
    paddingVertical: 12,
    paddingHorizontal: 32,
  },
  retryText: {
    color: COLORS.accent,
    fontSize: 15,
    fontWeight: '700',
  },
  forecastSection: {
    marginTop: 8,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 14,
    letterSpacing: 0.3,
  },
  forecastList: {
    paddingRight: 20,
    paddingBottom: 4,
  },
  lastUpdated: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 8,
  },
});
