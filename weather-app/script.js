console.log("Weather App Javascript is working!");
// =====================================
// WEATHERLY - WEATHER APPLICATION
// Built with JavaScript and Open-Meteo
// =====================================

// 1. Select HTML elements
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");

const cityName = document.getElementById("city-name");
const currentDate = document.getElementById("current-date");
const temperature = document.getElementById("temperature");
const description = document.getElementById("weather-description");
const weatherIcon = document.getElementById("weather-icon");

const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const feelsLike = document.getElementById("feels-like");

const forecastContainer = document.getElementById("forecast");
const message = document.getElementById("message");


// 2. Convert weather codes into descriptions and icons
function getWeatherInfo(code, isDay = 1) {

    if (code === 0) {
        return {
            description: "Clear sky",
            icon: isDay ? "☀️" : "🌙"
        };
    }

    if (code === 1 || code === 2) {
        return {
            description: "Mainly clear",
            icon: isDay ? "🌤️" : "🌙"
        };
    }

    if (code === 3) {
        return {
            description: "Overcast",
            icon: "☁️"
        };
    }

    if ([45, 48].includes(code)) {
        return {
            description: "Fog",
            icon: "🌫️"
        };
    }

    if ([51, 53, 55, 56, 57].includes(code)) {
        return {
            description: "Drizzle",
            icon: "🌦️"
        };
    }

    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return {
            description: "Rain",
            icon: "🌧️"
        };
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return {
            description: "Snow",
            icon: "❄️"
        };
    }

    if ([95, 96, 99].includes(code)) {
        return {
            description: "Thunderstorm",
            icon: "⛈️"
        };
    }

    return {
        description: "Unknown weather",
        icon: "🌡️"
    };
}


// 3. Search for a city using the Geocoding API
async function getCityCoordinates(city) {

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to search for this city.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please try another city.");
    }

    return data.results[0];
}


// 4. Get weather information from Open-Meteo
async function getWeather(latitude, longitude) {

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to retrieve weather data.");
    }

    return await response.json();
}


// 5. Display current weather
function displayCurrentWeather(data, city) {

    const current = data.current;

    const weather = getWeatherInfo(
        current.weather_code,
        current.is_day
    );

    cityName.textContent = `${city.name}, ${city.country}`;
    currentDate.textContent = new Date().toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            day: "numeric",
            month: "long"
        }
    );

    temperature.textContent =
        `${Math.round(current.temperature_2m)}°`;

    description.textContent = weather.description;
    weatherIcon.textContent = weather.icon;

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    wind.textContent =
        `${Math.round(current.wind_speed_10m)} km/h`;

    feelsLike.textContent =
        `${Math.round(current.apparent_temperature)}°`;
}


// 6. Display the five-day forecast
function displayForecast(data) {

    forecastContainer.innerHTML = "";

    const daily = data.daily;

    daily.time.forEach((date, index) => {

        const weather = getWeatherInfo(
            daily.weather_code[index]
        );

        const day = new Date(
            `${date}T12:00:00`
        ).toLocaleDateString("en-US", {
            weekday: "short"
        });

        const card = document.createElement("div");
        card.className = "forecast-card";

        const dayElement = document.createElement("p");
        dayElement.textContent = day;

        const iconElement = document.createElement("div");
        iconElement.className = "forecast-icon";
        iconElement.textContent = weather.icon;

        const descriptionElement = document.createElement("p");
        descriptionElement.textContent = weather.description;

        const temperatureElement = document.createElement("strong");
        temperatureElement.textContent =
            `${Math.round(daily.temperature_2m_max[index])}° / ${Math.round(daily.temperature_2m_min[index])}°`;

        card.append(
            dayElement,
            iconElement,
            descriptionElement,
            temperatureElement
        );

        forecastContainer.appendChild(card);
    });
}


// 7. Main function: search and update the application
async function searchWeather(city) {

    try {

        message.textContent = "Loading weather data...";
        forecastContainer.innerHTML = "";

        const location = await getCityCoordinates(city);

        const weatherData = await getWeather(
            location.latitude,
            location.longitude
        );

        displayCurrentWeather(weatherData, location);
        displayForecast(weatherData);

        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;

        console.error("Weather error:", error);
    }
}


// 8. Listen for the search form submission
searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (city) {
        searchWeather(city);
    }

});


// 9. Load Hannover when the application starts
searchWeather("Hannover");