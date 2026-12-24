# 🌦️ Skycast: Live Weather Dashboard

A creative, responsive weather app that fetches real-time weather for any city and changes its look, background and animations to match the sky.

## Features

- 🔍 City search with input validation
- 🌡️ Current temperature, "feels like", humidity and wind speed
- 📅 5-day forecast with weather icons and daily high/low
- 🎨 Background theme changes with the weather: clear day, clear night, cloudy, rain, storm, snow and fog
- 🌧️ Animated rain and snow effects drawn on a canvas
- 🔄 °C / °F toggle without a new API call
- 📍 "Use my location" button (browser geolocation)
- 🕘 Recent searches saved with `localStorage`
- ⚠️ Loading state and clear error messages (invalid input, city not found, server error, no internet, location denied)
- 📱 Responsive, glass-style design that respects reduced-motion settings

## Tech Stack

- HTML5
- CSS3 (gradients, glassmorphism, animations)
- JavaScript (Fetch API, async/await, DOM manipulation, Canvas, Geolocation, localStorage)
- [Open-Meteo API](https://open-meteo.com/) for geocoding and weather data (no API key needed for non-commercial use)

## Project Structure

```
├── index.html    # Page structure
├── style.css     # Themes, layout and animations
├── script.js     # API calls, validation, rendering and weather effects
└── README.md
```

## How to Run

1. Clone or download this repository.
2. Open `index.html` in a web browser.
3. Search for a city, pick a recent one, or click 📍 to use your location.

An internet connection is required.

## How It Works

1. The city name is validated.
2. The geocoding API converts it into latitude and longitude.
3. The forecast API returns current weather and daily data.
4. JavaScript builds the page elements, picks a theme from the weather code, and starts the matching rain or snow animation.

## What I Learned

- Fetching data with `fetch` and `async/await`
- Handling errors, loading states and invalid input
- Rendering live data dynamically in the DOM
- Using the Canvas API for animations
- Storing small amounts of data with `localStorage`

## Screenshot

Add a screenshot here:

<img width="1339" height="632" alt="Screenshot 2026-12-24 131943" src="https://github.com/user-attachments/assets/417ec54e-19be-430d-b075-8fcaa4c76b5a" />


## Author

**Mohamed Thoufic**
3rd-year B.E. Computer Science and Engineering student
