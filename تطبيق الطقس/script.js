const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const recentList = document.getElementById('recentList');
const statusMessage = document.getElementById('statusMessage');
const weatherCard = document.getElementById('weatherCard');

const cityNameEl = document.getElementById('cityName');
const temperatureEl = document.getElementById('temperature');
const weatherDescEl = document.getElementById('weatherDesc');
const windSpeedEl = document.getElementById('windSpeed');
const STORAGE_KEY = 'recent_weather_cities';
document.addEventListener('DOMContentLoaded', () => {
    renderRecentSearches();
});
searchBtn.addEventListener('click', () => handleSearch(cityInput.value));
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch(cityInput.value);
});

async function handleSearch(query) {
    const city = query.trim();
    if (!city) {
        statusMessage.textContent = 'الرجاء إدخال اسم المدينة أولاً.';
        return;
    }

    statusMessage.textContent = 'جاري جلب بيانات الطقس...';
    weatherCard.classList.add('hidden');

    try {
        const geoUrl = `https://open-meteo.com{encodeURIComponent(city)}&count=1&language=ar&format=json`;
        const geoRes = await fetch(geoUrl);
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
            statusMessage.textContent = 'لم يتم العثور على المدينة. تأكد من كتابة الاسم بشكل صحيح.';
            return;
        }

        const location = geoData.results[0];
        const { latitude, longitude, name, country } = location;
        const weatherUrl = `https://open-meteo.com{latitude}&longitude=${longitude}&current_weather=true`;
        const weatherRes = await fetch(weatherUrl);
        const weatherData = await weatherRes.json();
        const current = weatherData.current_weather;
        cityNameEl.textContent = `${name}${country ? '، ' + country : ''}`;
        temperatureEl.textContent = Math.round(current.temperature);
        windSpeedEl.textContent = current.windspeed;
        weatherDescEl.textContent = getWeatherDescription(current.weathercode);

        statusMessage.textContent = '';
        weatherCard.classList.remove('hidden');
        saveSearch(name);
        cityInput.value = '';

    } catch (error) {
        statusMessage.textContent = 'حدث خطأ أثناء الاتصال بالخادم. تحقق من اتصال الإنترنت.';
        console.error(error);
    }
} 
function saveSearch(city) {
    let searches = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    searches = searches.filter(item => item.toLowerCase() !== city.toLowerCase());
    searches.unshift(city);
    if (searches.length > 5) searches.pop();

    localStorage.setItem(STORAGE_KEY, JSON.stringify(searches));
    renderRecentSearches();
}
function renderRecentSearches() {
    const searches = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    recentList.innerHTML = '';

    searches.forEach(city => {
        const btn = document.createElement('button');
        btn.className = 'recent-item';
        btn.textContent = city;
        btn.addEventListener('click', () => handleSearch(city));
        recentList.appendChild(btn);
    });
}
function getWeatherDescription(code) {
    if (code === 0) return 'سماء صافية ☀️';
    if (code <= 3) return 'غائم جزئياً ⛅';
    if (code <= 48) return 'ضبابي 🌫️';
    if (code <= 67) return 'ممطر 🌧️';
    if (code <= 77) return 'ثلوج ❄️';
    if (code <= 82) return 'زخات مطر 🌦️';
    return 'عواصف رعدية ⛈️';
}

