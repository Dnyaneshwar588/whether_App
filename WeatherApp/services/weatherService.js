import axios from 'axios';

const API_KEY = '8640f6e9064359c95ac0f1e4e3593018';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export const fetchCurrentWeather = async (city = null, lat = null, lon = null) => {
  try {
    let params = { appid: API_KEY, units: 'metric' };
    if (city) params.q = city;
    else if (lat && lon) { params.lat = lat; params.lon = lon; }

    const response = await axios.get(`${BASE_URL}/weather`, { params });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch weather');
  }
};

export const fetchForecast = async (city = null, lat = null, lon = null) => {
  try {
    let params = { appid: API_KEY, units: 'metric', cnt: 40 };
    if (city) params.q = city;
    else if (lat && lon) { params.lat = lat; params.lon = lon; }

    const response = await axios.get(`${BASE_URL}/forecast`, { params });
    return groupForecastByDay(response.data.list);
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch forecast');
  }
};

const groupForecastByDay = (list) => {
  const days = {};
  list.forEach((item) => {
    const date = new Date(item.dt * 1000);
    const dateKey = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const shortDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    if (!days[dateKey]) {
      days[dateKey] = {
        dayName,
        shortDate,
        dt: item.dt,
        temps: [],
        conditions: [],
        icons: [],
        humidity: [],
        wind: [],
      };
    }
    days[dateKey].temps.push(item.main.temp);
    days[dateKey].conditions.push(item.weather[0].main);
    days[dateKey].icons.push(item.weather[0].icon);
    days[dateKey].humidity.push(item.main.humidity);
    days[dateKey].wind.push(item.wind.speed);
  });

  return Object.values(days)
    .slice(0, 5)
    .map((day) => ({
      dayName: day.dayName,
      shortDate: day.shortDate,
      dt: day.dt,
      tempMax: Math.round(Math.max(...day.temps)),
      tempMin: Math.round(Math.min(...day.temps)),
      condition: day.conditions[Math.floor(day.conditions.length / 2)],
      icon: day.icons[Math.floor(day.icons.length / 2)],
      humidity: Math.round(day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length),
      wind: Math.round(day.wind.reduce((a, b) => a + b, 0) / day.wind.length),
    }));
};

export const getWeatherEmoji = (condition, icon) => {
  const isDay = icon && !icon.includes('n');
  const map = {
    Clear: isDay ? '☀️' : '🌙',
    Clouds: '☁️',
    Rain: '🌧️',
    Drizzle: '🌦️',
    Thunderstorm: '⛈️',
    Snow: '❄️',
    Mist: '🌫️',
    Fog: '🌫️',
    Haze: '🌫️',
    Smoke: '🌫️',
    Dust: '💨',
    Sand: '💨',
    Ash: '🌋',
    Squall: '💨',
    Tornado: '🌪️',
  };
  return map[condition] || '🌤️';
};

export const getWindDirection = (deg) => {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
};
