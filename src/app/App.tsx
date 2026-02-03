import { useState, useEffect } from 'react';
import { Sun, Moon, Cloud, Droplets, Wind, MapPin, RefreshCw } from 'lucide-react';

interface WeatherData {
  hourly: {
    time: string[];
    temperature_2m: number[];
  };
}

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWeather = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        'https://api.open-meteo.com/v1/forecast?latitude=14.97&longitude=120.57&hourly=temperature_2m'
      );
      if (!response.ok) throw new Error('Failed to fetch weather data');
      const data = await response.json();
      setWeatherData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, []);

  // Get current hour and next 23 hours (24 total)
  const getCurrentAndUpcomingHours = () => {
    if (!weatherData) return [];
    
    const now = new Date();
    const currentHourIndex = now.getHours();
    
    return weatherData.hourly.time.slice(currentHourIndex, currentHourIndex + 24).map((time, index) => {
      const date = new Date(time);
      return {
        time: date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true }),
        temperature: weatherData.hourly.temperature_2m[currentHourIndex + index],
        isNow: index === 0
      };
    });
  };

  const hourlyForecast = getCurrentAndUpcomingHours();
  const currentTemp = hourlyForecast[0]?.temperature;

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600'
    }`}>
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <Cloud className={`w-8 h-8 ${darkMode ? 'text-blue-400' : 'text-white'}`} />
            <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-white'}`}>
              SkyCast
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={fetchWeather}
              disabled={loading}
              className={`p-3 rounded-full transition-all hover:scale-110 ${
                darkMode 
                  ? 'bg-gray-800 text-blue-400 hover:bg-gray-700' 
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
              aria-label="Refresh weather data"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-3 rounded-full transition-all hover:scale-110 ${
                darkMode 
                  ? 'bg-gray-800 text-yellow-400 hover:bg-gray-700' 
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {error && (
          <div className={`p-4 rounded-lg mb-6 ${
            darkMode ? 'bg-red-900/50 text-red-200' : 'bg-red-500/20 text-white'
          }`}>
            <p className="font-semibold">Error: {error}</p>
          </div>
        )}

        {loading && !weatherData ? (
          <div className="flex items-center justify-center py-20">
            <div className={`text-center ${darkMode ? 'text-white' : 'text-white'}`}>
              <RefreshCw className="w-12 h-12 animate-spin mx-auto mb-4" />
              <p className="text-lg">Loading weather data...</p>
            </div>
          </div>
        ) : weatherData ? (
          <>
            {/* Current Weather Card */}
            <div className={`rounded-2xl p-8 mb-6 ${
              darkMode 
                ? 'bg-gray-800 text-white' 
                : 'bg-white/20 backdrop-blur-md text-white'
            }`}>
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5" />
                <p className="text-lg">Manila, Philippines</p>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-80 mb-2">Current Temperature</p>
                  <p className="text-6xl font-bold">{currentTemp?.toFixed(1)}°C</p>
                </div>
                <Sun className="w-24 h-24 opacity-80" />
              </div>

              <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/20">
                <div className="flex items-center gap-2">
                  <Droplets className="w-5 h-5 opacity-70" />
                  <div>
                    <p className="text-xs opacity-70">Humidity</p>
                    <p className="font-semibold">65%</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Wind className="w-5 h-5 opacity-70" />
                  <div>
                    <p className="text-xs opacity-70">Wind Speed</p>
                    <p className="font-semibold">12 km/h</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Cloud className="w-5 h-5 opacity-70" />
                  <div>
                    <p className="text-xs opacity-70">Conditions</p>
                    <p className="font-semibold">Partly Cloudy</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Hourly Forecast */}
            <div className={`rounded-2xl p-6 ${
              darkMode 
                ? 'bg-gray-800 text-white' 
                : 'bg-white/20 backdrop-blur-md text-white'
            }`}>
              <h2 className="text-xl font-semibold mb-4">24-Hour Forecast</h2>
              
              <div className="overflow-x-auto">
                <div className="flex gap-4 pb-2">
                  {hourlyForecast.map((hour, index) => (
                    <div
                      key={index}
                      className={`flex-shrink-0 text-center p-4 rounded-lg min-w-[80px] ${
                        hour.isNow
                          ? darkMode
                            ? 'bg-blue-600'
                            : 'bg-white/30'
                          : darkMode
                          ? 'bg-gray-700'
                          : 'bg-white/10'
                      }`}
                    >
                      <p className="text-sm font-medium mb-2">
                        {hour.isNow ? 'Now' : hour.time}
                      </p>
                      <Sun className="w-8 h-8 mx-auto mb-2 opacity-80" />
                      <p className="text-lg font-bold">{hour.temperature.toFixed(0)}°</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
