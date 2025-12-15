document.addEventListener('DOMContentLoaded', () => {
    const searchForm = document.getElementById('search-form');
    const cityInput = document.getElementById('city-input');
    const weatherDisplay = document.getElementById('weather-display');
    const errorMessage = document.getElementById('error-message');
    const loader = document.getElementById('loader');

    // UI Elements to update
    const cityNameEl = document.getElementById('city-name');
    const currentDateEl = document.getElementById('current-date');
    const temperatureEl = document.getElementById('temperature');
    const windSpeedEl = document.getElementById('wind-speed');
    const descriptionEl = document.getElementById('weather-description');
    const forecastGrid = document.getElementById('forecast-grid');

    // WMO Weather Interpretation Codes (Open-Meteo)
    const weatherCodes = {
        0: 'Cielo claro',
        1: 'Mayormente claro',
        2: 'Parcialmente nublado',
        3: 'Nublado',
        45: 'Niebla',
        48: 'Niebla con escarcha',
        51: 'Llovizna leve',
        53: 'Llovizna moderada',
        55: 'Llovizna densa',
        61: 'Lluvia leve',
        63: 'Lluvia moderada',
        65: 'Lluvia fuerte',
        71: 'Nieve leve',
        73: 'Nieve moderada',
        75: 'Nieve fuerte',
        95: 'Tormenta',
        96: 'Tormenta con granizo leve',
        99: 'Tormenta con granizo fuerte'
    };

    function getWeatherDescription(code) {
        return weatherCodes[code] || 'Desconocido';
    }

    searchForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const city = cityInput.value.trim();
        
        if (!city) return;

        // Reset UI
        errorMessage.classList.add('hidden');
        weatherDisplay.classList.add('hidden');
        loader.classList.remove('hidden');

        try {
            await fetchWeatherData(city);
        } catch (error) {
            console.error(error);
            showError();
        } finally {
            loader.classList.add('hidden');
        }
    });

    async function fetchWeatherData(city) {
        // 1. Geocoding: Get Lat/Lon for the city
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=es&format=json`;
        
        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error('City not found');
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        // 2. Weather: Get Current & Forecast
        // requesting: current_weather, and daily max/min temps + weathercode for forecast
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`;

        const weatherResponse = await fetch(weatherUrl);
        const weatherData = await weatherResponse.json();

        updateUI(name, country, weatherData);
    }

    function updateUI(city, country, data) {
        // Current Weather
        const current = data.current_weather;
        
        cityNameEl.textContent = `${city}, ${country}`;
        currentDateEl.textContent = new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        temperatureEl.textContent = Math.round(current.temperature);
        windSpeedEl.textContent = `${current.windspeed} km/h`;
        descriptionEl.textContent = getWeatherDescription(current.weathercode);

        // Forecast
        // daily data is an object of arrays: { time: [...], weathercode: [...], ... }
        const daily = data.daily;
        forecastGrid.innerHTML = ''; // Clear previous

        // Open-Meteo returns 7 days by default Usually. Let's take next 5 days (skipping today usually index 0 is today)
        // Actually index 0 is today. Let's show next 4-5 days starting from tomorrow implies index 1
        
        for (let i = 1; i <= 5; i++) {
            if (!daily.time[i]) break; // Safety check

            const date = new Date(daily.time[i]);
            const dayName = date.toLocaleDateString('es-ES', { weekday: 'short' });
            const maxTemp = Math.round(daily.temperature_2m_max[i]);
            const minTemp = Math.round(daily.temperature_2m_min[i]);
            const code = daily.weathercode[i];

            const card = document.createElement('div');
            card.className = 'forecast-card';
            card.innerHTML = `
                <span class="forecast-day">${dayName}</span>
                <span style="font-size: 1.5rem; display:block; margin: 5px 0;">${getWeatherIcon(code)}</span> <!-- Simple icon placeholder or use text -->
                <span class="forecast-temp-max">${maxTemp}°</span>
                <span class="forecast-temp-min">${minTemp}°</span>
            `;
            forecastGrid.appendChild(card);
        }

        weatherDisplay.classList.remove('hidden');
    }

    function showError() {
        errorMessage.classList.remove('hidden');
    }

    // Helper for simple emoji icons based on code (optional polish)
    function getWeatherIcon(code) {
        if (code === 0) return '☀️'; // Clear
        if (code >= 1 && code <= 3) return '⛅'; // Cloudy/Partly
        if ([45, 48].includes(code)) return '🌫️'; // Fog
        if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return '🌧️'; // Rain
        if ([71, 73, 75, 85, 86].includes(code)) return '❄️'; // Snow
        if ([95, 96, 99].includes(code)) return '⛈️'; // Storm
        return '🌡️';
    }
});
