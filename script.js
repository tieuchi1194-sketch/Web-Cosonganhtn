/* =====================================================
   1. CẤU HÌNH VÀ CÁC PHẦN TỬ HTML
===================================================== */

/* =====================================================
   1. CẤU HÌNH VÀ CÁC PHẦN TỬ HTML
===================================================== */

"use strict";

const API_KEY = "9cca8c43a455c5087bade2edc9f8913d";
const API_BASE = "https://api.openweathermap.org/data/2.5";
// API KEY dành cho Gemini AI
const GEMINI_API_KEY = "AQ.Ab8RN6I2b6gaQlnDm0LztPuSNCgmO6fDdN2d8M-xX3XNMEmcOA";

const $ = id => document.getElementById(id);

const form = $("weather-form");
const cityInput = $("city-input");
const message = $("message");
const result = $("weather-result");
const searchButton = $("search-button");

let currentWeatherData = null;
let currentForecastData = [];
let currentUVData = null;
let searchRequestId = 0;


/* =====================================================
   2. DANH SÁCH 34 TỈNH, THÀNH PHỐ
===================================================== */

const provinces = [
    { name: "An Giang", lat: 10.3864, lon: 105.4352, aliases: ["Long Xuyen"] },
    { name: "Bắc Ninh", lat: 21.1861, lon: 106.0763, aliases: ["Bac Giang"] },
    { name: "Cà Mau", lat: 9.1769, lon: 105.1524, aliases: [] },
    { name: "Cao Bằng", lat: 22.6667, lon: 106.2500, aliases: [] },
    { name: "Đắk Lắk", lat: 12.6667, lon: 108.0500, aliases: ["Buon Ma Thuot", "Dak Lak"] },
    { name: "Điện Biên", lat: 21.3860, lon: 103.0230, aliases: [] },
    { name: "Đồng Nai", lat: 10.9574, lon: 106.8426, aliases: ["Bien Hoa"] },
    { name: "Đồng Tháp", lat: 10.4600, lon: 105.6329, aliases: ["Cao Lanh", "Sa Dec"] },
    { name: "Gia Lai", lat: 13.9833, lon: 108.0000, aliases: ["Pleiku"] },
    { name: "Hà Tĩnh", lat: 18.3559, lon: 105.8877, aliases: [] },
    { name: "Hưng Yên", lat: 20.6464, lon: 106.0511, aliases: ["Thai Binh"] },
    { name: "Khánh Hòa", lat: 12.2388, lon: 109.1967, aliases: ["Nha Trang"] },
    { name: "Lai Châu", lat: 22.3864, lon: 103.4703, aliases: [] },
    { name: "Lạng Sơn", lat: 21.8537, lon: 106.7610, aliases: [] },
    { name: "Lào Cai", lat: 21.7168, lon: 104.8986, aliases: ["Yen Bai", "Sa Pa", "Sapa"] },
    { name: "Lâm Đồng", lat: 11.9404, lon: 108.4583, aliases: ["Da Lat", "Dalat"] },
    { name: "Nghệ An", lat: 18.6796, lon: 105.6813, aliases: ["Vinh"] },
    { name: "Ninh Bình", lat: 20.2506, lon: 105.9745, aliases: ["Nam Dinh", "Ha Nam"] },
    { name: "Phú Thọ", lat: 21.3089, lon: 105.4016, aliases: ["Viet Tri", "Hoa Binh", "Vinh Phuc"] },
    { name: "Quảng Ngãi", lat: 15.1205, lon: 108.7923, aliases: ["Kon Tum"] },
    { name: "Quảng Ninh", lat: 20.9712, lon: 107.0448, aliases: ["Ha Long"] },
    { name: "Quảng Trị", lat: 16.8163, lon: 107.1003, aliases: ["Dong Ha", "Quang Binh"] },
    { name: "Sơn La", lat: 21.3256, lon: 103.9188, aliases: [] },
    { name: "Tây Ninh", lat: 11.3100, lon: 106.0980, aliases: ["Tan An", "Long An"] },
    { name: "Thái Nguyên", lat: 21.5942, lon: 105.8482, aliases: ["Bac Kan"] },
    { name: "Thanh Hóa", lat: 19.8067, lon: 105.7852, aliases: [] },
    { name: "Tuyên Quang", lat: 21.8236, lon: 105.2142, aliases: ["Ha Giang"] },
    { name: "Hà Nội", lat: 21.0285, lon: 105.8542, aliases: ["Ha Noi", "Hanoi", "Thu Do"] },
    { name: "Hải Phòng", lat: 20.8449, lon: 106.6881, aliases: ["Hai Phong"] },
    { name: "Huế", lat: 16.4637, lon: 107.5909, aliases: ["Hue", "Thua Thien Hue"] },
    { name: "Đà Nẵng", lat: 16.0544, lon: 108.2022, aliases: ["Da Nang"] },
    { name: "TP. Hồ Chí Minh", lat: 10.8231, lon: 106.6297, aliases: ["Ho Chi Minh", "Ho Chi Minh City", "Saigon", "Sai Gon", "HCMC"] },
    { name: "Cần Thơ", lat: 10.0452, lon: 105.7469, aliases: ["Can Tho"] },
    { name: "Vĩnh Long", lat: 10.2537, lon: 105.9722, aliases: ["Tra Vinh", "Ben Tre", "Vinh Long"] }
];


/* =====================================================
   3. HÀM HỖ TRỢ
===================================================== */

function showMessage(text) {
    message.textContent = text;
}

function setText(id, value) {
    const element = $(id);

    if (element) {
        element.textContent = value;
    }
}

function normalizeText(text) {
    return String(text)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .replace(/Đ/g, "D")
        .toLowerCase()
        .trim();
}

function createURL(type, location) {
    const url = new URL(`${API_BASE}/${type}`);
    const params = {
        appid: API_KEY,
        units: "metric",
        lang: "vi"
    };

    // Ưu tiên tọa độ để tránh lỗi khi API không nhận diện tên tỉnh mới.
    if (location && Number.isFinite(Number(location.lat)) &&
        Number.isFinite(Number(location.lon))) {
        params.lat = location.lat;
        params.lon = location.lon;
    } else {
        params.q = `${String(location)},VN`;
    }

    url.search = new URLSearchParams(params);
    return url;
}

function findProvince(input) {
    const keyword = normalizeText(input)
        .replace(/^(thanh pho|tp\.?|tinh)\s*/i, "")
        .trim();

    return provinces.find(province => {
        const names = [province.name, ...(province.aliases || [])];
        return names.some(name => normalizeText(name) === keyword);
    }) || null;
}

// Tìm địa điểm trong danh sách 34 tỉnh/thành.
// Nếu không có, sử dụng Geocoding API và chỉ nhận kết quả ở Việt Nam.
async function resolveVietnamLocation(input) {
    const province = findProvince(input);
    if (province) return province;

    const url = new URL("https://api.openweathermap.org/geo/1.0/direct");
    url.search = new URLSearchParams({
        q: `${input},VN`,
        limit: "5",
        appid: API_KEY
    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Không thể tìm địa điểm. Vui lòng thử lại.");
    }

    const places = await response.json();
    const place = places.find(item => item.country === "VN");

    if (!place) {
        throw new Error(
            "Không tìm thấy địa điểm tại Việt Nam. Hãy kiểm tra lại tên tỉnh/thành phố."
        );
    }

    return {
        name: place.local_names?.vi || place.name || input,
        lat: place.lat,
        lon: place.lon
    };
}

function getWeatherIcon(code) {
    if (code >= 200 && code < 300) return "⛈️";
    if (code >= 300 && code < 600) return "🌧️";
    if (code >= 600 && code < 700) return "❄️";
    if (code >= 700 && code < 800) return "🌫️";
    if (code === 800) return "☀️";

    return "☁️";
}

function getWindDirection(degrees) {
    if (degrees === undefined || degrees === null) {
        return "Chưa có dữ liệu";
    }

    const directions = [
        "Bắc",
        "Đông Bắc",
        "Đông",
        "Đông Nam",
        "Nam",
        "Tây Nam",
        "Tây",
        "Tây Bắc"
    ];

    const index = Math.round(degrees / 45) % 8;

    return `${directions[index]} (${degrees}°)`;
}

function getHumidityDescription(value) {
    if (value < 30) {
        return "Độ ẩm thấp, không khí có thể khô.";
    }

    if (value < 60) {
        return "Độ ẩm ở khoảng thường dễ chịu.";
    }

    if (value < 80) {
        return "Độ ẩm khá cao, có thể gây cảm giác oi.";
    }

    return "Độ ẩm rất cao, không khí có thể ẩm và oi bức.";
}

function getUVDescription(value) {
    if (value < 3) {
        return "Thấp - nguy cơ từ tia UV thường thấp hơn.";
    }

    if (value < 6) {
        return "Trung bình - nên bảo vệ da khi ở ngoài trời lâu.";
    }

    if (value < 8) {
        return "Cao - nên tìm bóng râm và bảo vệ da.";
    }

    if (value < 11) {
        return "Rất cao - cần tăng cường bảo vệ da và mắt.";
    }

    return "Cực cao - nên hạn chế tiếp xúc nắng trực tiếp.";
}/* =====================================================
   4. HIỂN THỊ THỜI TIẾT HIỆN TẠI
===================================================== */

function displayWeather(data) {
    currentWeatherData = data;

    const weather = data.weather[0];

    setText(
        "city-name",
        data.name + (data.sys?.country ? `, ${data.sys.country}` : "")
    );

    setText("temperature", Math.round(data.main.temp));
    setText("description", weather.description);
    setText("weather-icon", getWeatherIcon(weather.id));

    setText("feels-like", Math.round(data.main.feels_like));
    setText("humidity", data.main.humidity);

    // OpenWeatherMap cung cấp tốc độ gió m/s.
    // Chuyển sang km/h để hiển thị.
    setText("wind", (data.wind.speed * 3.6).toFixed(1));

    setText("pressure", data.main.pressure);

    // Hiện phần kết quả.
    result.classList.remove("hidden");

    // Cập nhật các thông tin chi tiết.
    displayLiveDetails(data);

    // Cập nhật nội dung giải thích.
    updateWeatherExplanation();
}


/* =====================================================
   5. THÔNG TIN THỜI TIẾT CHI TIẾT HIỆN TẠI
===================================================== */

function displayLiveDetails(data) {
    const humidity = data.main.humidity;
    const windSpeed = data.wind.speed * 3.6;
    const windDirection = getWindDirection(data.wind.deg);
    const pressure = data.main.pressure;
    const visibility = data.visibility / 1000;
    const feelsLike = data.main.feels_like;

    setText("detail-humidity", `${humidity}%`);
    setText("detail-humidity-note", getHumidityDescription(humidity));

    setText("detail-wind-speed", `${windSpeed.toFixed(1)} km/h`);

    setText(
        "detail-wind-note",
        windSpeed < 10
            ? "Gió nhẹ"
            : windSpeed < 30
                ? "Gió khá rõ"
                : "Gió mạnh, hãy chú ý"
    );

    setText("detail-wind-direction", windDirection);

    setText("detail-pressure", `${pressure} hPa`);

    setText("detail-visibility", `${visibility.toFixed(1)} km`);

    setText(
        "detail-visibility-note",
        visibility < 1
            ? "Tầm nhìn rất hạn chế"
            : visibility < 5
                ? "Tầm nhìn có thể hạn chế"
                : "Tầm nhìn theo dữ liệu tương đối tốt"
    );

    setText("info-feels-value", `${Math.round(feelsLike)}°C`);

    loadUVIndex(data.coord.lat, data.coord.lon);
}


/* =====================================================
   6. TẢI CHỈ SỐ UV TỪ OPEN-METEO
===================================================== */

async function loadUVIndex(latitude, longitude) {
    const cityAtRequest = currentWeatherData?.name;

    setText("detail-uv", "Đang tải...");
    setText("detail-uv-note", "Đang lấy dữ liệu UV");
    setText("info-uv-value", "Đang tải...");

    try {
        const url = new URL(
            "https://api.open-meteo.com/v1/forecast"
        );

        url.search = new URLSearchParams({
            latitude,
            longitude,
            current: "uv_index",
            timezone: "auto"
        });

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Không tải được chỉ số UV.");
        }

        const data = await response.json();

        // Không để kết quả của địa điểm trước ghi đè địa điểm mới.
        if (currentWeatherData?.name !== cityAtRequest) {
            return;
        }

        const uv = data.current?.uv_index;

        if (uv === undefined || uv === null) {
            throw new Error("Nguồn dữ liệu chưa có UV.");
        }

        currentUVData = uv;

        setText("detail-uv", Number(uv).toFixed(1));
        setText("detail-uv-note", getUVDescription(uv));

        setText("info-uv-value", Number(uv).toFixed(1));
        setText("info-uv-explanation", getUVDescription(uv));

    } catch (error) {
        console.warn("Không lấy được chỉ số UV:", error);

        currentUVData = null;

        setText("detail-uv", "Chưa có dữ liệu");
        setText("detail-uv-note", "Không tải được UV");

        setText("info-uv-value", "Chưa có dữ liệu");
        setText(
            "info-uv-explanation",
            "Dịch vụ UV chưa trả về dữ liệu. Bạn có thể thử lại sau."
        );
    }
}


/* =====================================================
   7. CẬP NHẬT CÁC MỤC SỔ XUỐNG
===================================================== */

function updateWeatherExplanation() {
    if (!currentWeatherData) return;

    const data = currentWeatherData;

    const humidity = data.main.humidity;
    const windSpeed = data.wind.speed * 3.6;
    const windDirection = getWindDirection(data.wind.deg);
    const pressure = data.main.pressure;
    const visibility = data.visibility / 1000;
    const feelsLike = Math.round(data.main.feels_like);

    setText("info-humidity-value", `${humidity}%`);
    setText(
        "info-humidity-explanation",
        getHumidityDescription(humidity)
    );

    setText(
        "info-wind-value",
        `${windSpeed.toFixed(1)} km/h · ${windDirection}`
    );

    let windDescription;

    if (windSpeed < 10) {
        windDescription =
            "Gió hiện tại khá nhẹ. Điều kiện thực tế còn phụ thuộc vào địa hình và thời tiết tại chỗ.";
    } else if (windSpeed < 30) {
        windDescription =
            "Gió có thể cảm nhận rõ hơn khi đi bộ hoặc đi xe. Hãy chú ý khi tham gia giao thông.";
    } else {
        windDescription =
            "Gió khá mạnh theo giá trị hiển thị. Nên kiểm tra cảnh báo địa phương và thận trọng khi ra ngoài.";
    }

    setText(
        "info-wind-explanation",
        `${windDescription} Hướng gió: ${windDirection}.`
    );

    setText("info-pressure-value", `${pressure} hPa`);

    setText(
        "info-pressure-explanation",
        `Áp suất hiện tại là ${pressure} hPa. Nên theo dõi sự thay đổi theo thời gian cùng với mây, mưa và cảnh báo thời tiết. Một giá trị đơn lẻ không đủ để dự báo chắc chắn thời tiết.`
    );

    setText("info-visibility-value", `${visibility.toFixed(1)} km`);

    let visibilityDescription;

    if (visibility < 1) {
        visibilityDescription =
            "Tầm nhìn rất hạn chế theo dữ liệu hiện tại. Cần đặc biệt thận trọng khi di chuyển.";
    } else if (visibility < 5) {
        visibilityDescription =
            "Tầm nhìn có thể bị hạn chế. Hãy quan sát kỹ và giữ khoảng cách an toàn.";
    } else {
        visibilityDescription =
            "Tầm nhìn theo dữ liệu hiện tại tương đối tốt. Mưa lớn hoặc sương mù cục bộ vẫn có thể làm giảm tầm nhìn.";
    }

    setText("info-visibility-explanation", visibilityDescription);

    setText("info-feels-value", `${feelsLike}°C`);

    setText(
        "info-feels-explanation",
        `Nhiệt độ cảm nhận theo website là ${feelsLike}°C. Giá trị này có thể khác nhiệt độ không khí do ảnh hưởng của độ ẩm, gió và điều kiện môi trường.`
    );
}/* =====================================================
   8. DỰ BÁO THEO GIỜ
===================================================== */

function displayHourlyForecast(list) {
    $("hourly-forecast").innerHTML = list
        .slice(0, 8)
        .map(item => {
            const time = item.dt_txt.slice(11, 16);
            const temperature = Math.round(item.main.temp);
            const icon = getWeatherIcon(item.weather[0].id);
            const rainChance = Math.round((item.pop || 0) * 100);

            return `
                <div class="hour-card">
                    <span>${time}</span>

                    <div class="weather-symbol">
                        ${icon}
                    </div>

                    <strong>${temperature}°C</strong>

                    <div class="rain-chance">
                        ${rainChance}% khả năng mưa
                    </div>
                </div>
            `;
        })
        .join("");
}


/* =====================================================
   9. DỰ BÁO THEO NGÀY
===================================================== */

function displayDailyForecast(list) {
    const days = {};

    list.forEach(item => {
        const date = item.dt_txt.slice(0, 10);

        if (!days[date]) {
            days[date] = [];
        }

        days[date].push(item);
    });

    $("daily-forecast").innerHTML = Object
        .entries(days)
        .slice(0, 5)
        .map(([date, items]) => {
            const temperatures = items.map(item => item.main.temp);

            const representative = items.reduce((best, item) => {
                const itemHour = Number(item.dt_txt.slice(11, 13));
                const bestHour = Number(best.dt_txt.slice(11, 13));

                return Math.abs(itemHour - 12) <
                    Math.abs(bestHour - 12)
                    ? item
                    : best;
            });

            const dayName = new Date(`${date}T12:00:00`)
                .toLocaleDateString("vi-VN", {
                    weekday: "short"
                });

            return `
                <div class="day-card">
                    <span>${dayName} ${date.slice(5)}</span>

                    <span class="day-condition">
                        ${getWeatherIcon(representative.weather[0].id)}
                    </span>

                    <span class="day-temperatures">
                        ${Math.round(Math.max(...temperatures))}° /
                        ${Math.round(Math.min(...temperatures))}°C
                    </span>
                </div>
            `;
        })
        .join("");
}


/* =====================================================
   10. DỰ BÁO CHI TIẾT MƯA, GIÓ VÀ ĐỘ ẨM
===================================================== */

function createDetail(items, type) {
    return items.map(item => {
        const time = item.dt_txt.slice(11, 16);
        const rain = item.rain?.["3h"] || 0;
        const rainChance = Math.round((item.pop || 0) * 100);
        const humidity = item.main.humidity;
        const wind = (item.wind.speed * 3.6).toFixed(1);

        if (type === "rain") {
            return `
                <div class="hourly-item">
                    <span class="time">${time}</span>

                    <strong>${rainChance}%</strong>

                    <div class="rain-bar">
                        <span style="width:${rainChance}%"></span>
                    </div>

                    <span class="small-value">
                        ${rain.toFixed(1)} mm / 3 giờ
                    </span>
                </div>
            `;
        }

        if (type === "wind") {
            return `
                <div class="hourly-item">
                    <span class="time">${time}</span>
                    <strong>${wind}</strong>
                    <span class="small-value">km/h</span>
                </div>
            `;
        }

        return `
            <div class="hourly-item">
                <span class="time">${time}</span>

                <strong>${humidity}%</strong>

                <div class="rain-bar">
                    <span style="width:${humidity}%"></span>
                </div>

                <span class="small-value">Độ ẩm</span>
            </div>
        `;
    }).join("");
}

function displayDetailedForecast(list) {
    const items = list.slice(0, 6);

    if (!items.length) return;

    const totalRain = items.reduce(
        (sum, item) => sum + (item.rain?.["3h"] || 0),
        0
    );

    const averageWind = items.reduce(
        (sum, item) => sum + item.wind.speed * 3.6,
        0
    ) / items.length;

    const averageHumidity = Math.round(
        items.reduce(
            (sum, item) => sum + item.main.humidity,
            0
        ) / items.length
    );

    setText(
        "rain-summary",
        `Tổng lượng mưa trong các mốc đã chọn: ${totalRain.toFixed(1)} mm`
    );

    setText(
        "wind-summary",
        `Tốc độ gió trung bình: ${averageWind.toFixed(1)} km/h`
    );

    setText(
        "humidity-summary",
        `Độ ẩm trung bình: ${averageHumidity}%`
    );

    $("rain-hourly").innerHTML = createDetail(items, "rain");
    $("wind-hourly").innerHTML = createDetail(items, "wind");
    $("humidity-hourly").innerHTML = createDetail(items, "humidity");
}


/* =====================================================
   11. TẢI DỮ LIỆU DỰ BÁO
===================================================== */

async function loadForecast(location, requestId) {
    const response = await fetch(createURL("forecast", location));

    if (!response.ok) {
        throw new Error("Không tải được dữ liệu dự báo.");
    }

    const data = await response.json();

    // Bỏ qua dữ liệu cũ nếu người dùng vừa tìm địa điểm khác.
    if (requestId !== searchRequestId) return;

    currentForecastData = data.list || [];
    displayHourlyForecast(currentForecastData);
    displayDailyForecast(currentForecastData);
    displayDetailedForecast(currentForecastData);
}/* =====================================================
   12. TRA CỨU THỜI TIẾT
===================================================== */

async function searchWeather(city) {
    city = String(city || "").trim();

    if (!city) {
        showMessage("Vui lòng nhập tên tỉnh hoặc thành phố.");
        return;
    }

    const requestId = ++searchRequestId;
    searchButton.disabled = true;
    searchButton.textContent = "Đang tải...";
    showMessage("Đang tìm địa điểm và lấy dữ liệu thời tiết...");
    result.classList.add("hidden");

    try {
        // Tìm tọa độ từ danh sách 34 tỉnh/thành hoặc Geocoding Việt Nam.
        const location = await resolveVietnamLocation(city);
        if (requestId !== searchRequestId) return;

        const response = await fetch(createURL("weather", location));

        if (response.status === 401) {
            throw new Error("API Key OpenWeatherMap không hợp lệ hoặc chưa được kích hoạt.");
        }

        if (response.status === 404) {
            throw new Error("Chưa tìm thấy dữ liệu thời tiết cho địa điểm này.");
        }

        if (!response.ok) {
            throw new Error("Không lấy được dữ liệu thời tiết. Vui lòng thử lại.");
        }

        const data = await response.json();

        if (requestId !== searchRequestId) return;

        if (data.sys?.country !== "VN") {
            throw new Error("Website chỉ hỗ trợ tra cứu thời tiết tại Việt Nam.");
        }

        // Hiển thị tên tỉnh/thành do người dùng chọn.
        data.name = location.name || city;

        displayWeather(data);

        try {
            await loadForecast(location, requestId);

            if (requestId === searchRequestId) {
                showMessage(`Đã cập nhật thời tiết tại ${data.name}.`);
            }
        } catch (forecastError) {
            console.error(forecastError);

            if (requestId === searchRequestId) {
                showMessage(
                    `Đã tải thời tiết hiện tại tại ${data.name}, nhưng chưa tải được dự báo.`
                );
            }
        }

    } catch (error) {
        if (requestId === searchRequestId) {
            result.classList.add("hidden");
            showMessage(error.message || "Lỗi kết nối. Vui lòng thử lại.");
        }

    } finally {
        if (requestId === searchRequestId) {
            searchButton.disabled = false;
            searchButton.textContent = "Tra cứu";
        }
    }
}


/* =====================================================
   13. SỰ KIỆN TÌM KIẾM VÀ GỢI Ý ĐỊA ĐIỂM
===================================================== */

form.addEventListener("submit", event => {
    event.preventDefault();
    searchWeather(cityInput.value);
});

document.querySelectorAll(".city-btn").forEach(button => {
    button.addEventListener("click", () => {
        cityInput.value = button.dataset.city;
        searchWeather(button.dataset.city);
    });
});


/* =====================================================
   14. TÌM KIẾM TRONG DANH SÁCH 34 TỈNH, THÀNH PHỐ
===================================================== */

const provinceGrid = $("province-grid");
const provinceToggle = $("province-toggle");
const provinceContent = $("province-content");
const provinceSearchInput = $("province-search-input");

function renderProvinceList(keyword = "") {
    const normalizedKeyword = normalizeText(keyword);

    const filtered = provinces.filter(province => {
        const names = [province.name, ...(province.aliases || [])];

        return names.some(name =>
            normalizeText(name).includes(normalizedKeyword)
        );
    });

    provinceGrid.innerHTML = "";

    if (!filtered.length) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "no-provinces";
        emptyMessage.textContent = "Không tìm thấy tỉnh, thành phố phù hợp.";
        provinceGrid.appendChild(emptyMessage);
        return;
    }

    filtered.forEach(province => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "province-item";
        button.textContent = province.name;

        button.addEventListener("click", () => {
            cityInput.value = province.name;

            provinceContent.hidden = true;
            provinceToggle.setAttribute("aria-expanded", "false");
            $("province-arrow").textContent = "⌄";

            searchWeather(province.name);
        });

        provinceGrid.appendChild(button);
    });
}

renderProvinceList();

provinceToggle.addEventListener("click", () => {
    const willOpen = provinceContent.hidden;

    provinceContent.hidden = !willOpen;

    provinceToggle.setAttribute(
        "aria-expanded",
        String(willOpen)
    );

    $("province-arrow").textContent = willOpen ? "⌃" : "⌄";
});

provinceSearchInput.addEventListener("input", event => {
    renderProvinceList(event.target.value);
});/* =====================================================
   15. MỞ / ĐÓNG MENU BÊN TRÁI
===================================================== */

const sidebar = $("weather-sidebar");
const menuToggle = $("menu-toggle");
const sidebarOverlay = $("sidebar-overlay");

function closeSidebar() {
    sidebar.classList.remove("open");
    sidebarOverlay.classList.remove("open");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
}

menuToggle.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("open");

    sidebarOverlay.classList.toggle("open", isOpen);

    menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

    menuToggle.textContent = isOpen ? "✕" : "☰";
});

sidebarOverlay.addEventListener("click", closeSidebar);

function scrollToSection(id) {
    const target = $(id);

    if (!target) {
        showMessage("Không tìm thấy khu vực được chọn.");
        return;
    }

    target.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    document.querySelectorAll(".sidebar-link").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.target === id
        );
    });

    closeSidebar();
}

document.querySelectorAll(".sidebar-link").forEach(button => {
    button.addEventListener("click", () => {
        scrollToSection(button.dataset.target);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        scrollToSection(button.dataset.go);
    });
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 850) {
        closeSidebar();
    }
});


/* =====================================================
   16. MỞ / ĐÓNG CÁC MỤC GIẢI THÍCH THỜI TIẾT
===================================================== */

document.querySelectorAll(".weather-accordion-item")
    .forEach(item => {
        const button = item.querySelector(
            ".weather-accordion-button"
        );

        const content = item.querySelector(
            ".weather-accordion-content"
        );

        button.addEventListener("click", () => {
            const wasOpen =
                button.getAttribute("aria-expanded") === "true";

            // Đóng tất cả mục trước.
            document.querySelectorAll(".weather-accordion-item")
                .forEach(otherItem => {
                    const otherButton = otherItem.querySelector(
                        ".weather-accordion-button"
                    );

                    const otherContent = otherItem.querySelector(
                        ".weather-accordion-content"
                    );

                    otherButton.setAttribute("aria-expanded", "false");
                    otherContent.hidden = true;
                    otherItem.classList.remove("open");
                });

            // Nếu mục được bấm đang đóng, mở nó.
            if (!wasOpen) {
                button.setAttribute("aria-expanded", "true");
                content.hidden = false;
                item.classList.add("open");
            }

            updateWeatherExplanation();
        });
    });
/* =====================================================
   17. CHATBOT AI GEMINI - HỖ TRỢ NGƯỜI DÙNG
===================================================== */

/* =====================================================
   17. CHATBOT AI GEMINI - HỖ TRỢ NGƯỜI DÙNG
===================================================== */

/* =====================================================
   17. CHATBOT AI GEMINI - HỖ TRỢ NGƯỜI DÙNG
===================================================== */

// CÁC PHẦN TỬ HTML
const chatLaunch = $("chat-launch");
const chatWindow = $("chat-window");
const chatClose = $("chat-close");
const chatForm = $("chat-form");
const chatInput = $("chat-input");
const chatMessages = $("chat-messages");

// ĐƯỜNG DẪN GEMINI
const GEMINI_URL =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent";

// LƯU LỊCH SỬ CHAT
let chatHistory = [];
let isAIResponding = false;


// =====================================================
// 17.1. MỞ VÀ ĐÓNG CHATBOX
// =====================================================

chatLaunch.addEventListener("click", () => {
    chatWindow.hidden = !chatWindow.hidden;

    if (!chatWindow.hidden) {
        chatInput.focus();
    }
});

chatClose.addEventListener("click", () => {
    chatWindow.hidden = true;
});


// =====================================================
// 17.2. HIỂN THỊ TIN NHẮN
// =====================================================

function addChatMessage(text, sender) {
    const bubble = document.createElement("div");

    bubble.className = `chat-bubble ${sender}`;
    bubble.textContent = text;

    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return bubble;
}


// =====================================================
// 17.3. LẤY DỮ LIỆU THỜI TIẾT HIỆN TẠI
// =====================================================

function getWeatherContext() {

    if (!currentWeatherData) {
        return "Người dùng chưa tra cứu thời tiết.";
    }

    const data = currentWeatherData;
    const weather = data.weather?.[0] || {};

    return `
THÔNG TIN THỜI TIẾT HIỆN TẠI:

Địa điểm: ${data.name || "Chưa xác định"}
Nhiệt độ: ${data.main?.temp ?? "Chưa có"} độ C
Cảm giác như: ${data.main?.feels_like ?? "Chưa có"} độ C
Mô tả: ${weather.description || "Chưa có"}
Độ ẩm: ${data.main?.humidity ?? "Chưa có"}%
Tốc độ gió: ${
        data.wind?.speed != null
            ? (data.wind.speed * 3.6).toFixed(1) + " km/h"
            : "Chưa có"
    }
Áp suất: ${data.main?.pressure ?? "Chưa có"} hPa
Chỉ số UV: ${currentUVData ?? "Chưa có dữ liệu"}
`;
}


// =====================================================
// 17.4. HÀM CHỜ KHI GEMINI QUÁ TẢI
// =====================================================

function waitForRetry(seconds) {
    return new Promise(resolve => {
        setTimeout(resolve, seconds * 1000);
    });
}


// =====================================================
// 17.5. KẾT NỐI VÀ GỬI CÂU HỎI ĐẾN GEMINI
// =====================================================

async function askGeminiAI(question, loadingBubble) {

    const systemInstruction = `
Bạn là trợ lý AI của website Weather App.

Nhiệm vụ:
1. Trả lời bằng tiếng Việt.
2. Sử dụng ngôn ngữ đơn giản, thân thiện.
3. Hỗ trợ người dùng tìm hiểu về thời tiết.
4. Giải thích nhiệt độ, mưa, gió, độ ẩm và chỉ số UV.
5. Hướng dẫn người dùng sử dụng website.
6. Ưu tiên sử dụng dữ liệu thời tiết được cung cấp.
7. Không tự bịa số liệu thời tiết.
8. Nếu thiếu dữ liệu, hãy nói rõ.
9. Trả lời ngắn gọn, dễ hiểu, khoảng 2-5 câu.

${getWeatherContext()}
`;

    const contents = [
        ...chatHistory,
        {
            role: "user",
            parts: [{ text: question }]
        }
    ];

    const requestBody = {
        systemInstruction: {
            parts: [
                { text: systemInstruction }
            ]
        },

        contents: contents,

        generationConfig: {
            maxOutputTokens: 300
        }
    };

    let lastError;

    // GỬI YÊU CẦU VÀ THỬ LẠI TỐI ĐA 3 LẦN
    for (let attempt = 0; attempt <= 3; attempt++) {

        try {

            const response = await fetch(GEMINI_URL, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": GEMINI_API_KEY
                },

                body: JSON.stringify(requestBody)
            });

            const result = await response.json().catch(() => ({}));

            // KIỂM TRA LỖI TỪ GOOGLE
            if (!response.ok) {

                const apiMessage =
                    result.error?.message ||
                    "Không có thông tin chi tiết.";

                console.error(
                    "Gemini API:",
                    response.status,
                    result
                );

                const temporaryError = [
                    500, 502, 503, 504
                ].includes(response.status);

                const temporary429 =
                    response.status === 429 &&
                    /high demand|temporar|try again/i.test(apiMessage);

                // THỬ LẠI KHI MÁY CHỦ QUÁ TẢI
                if (
                    (temporaryError || temporary429) &&
                    attempt < 3
                ) {

                    const retrySeconds = [2, 4, 8][attempt];

                    loadingBubble.textContent =
                        `Gemini đang bận. Đang thử lại ` +
                        `lần ${attempt + 1}/3 sau ${retrySeconds} giây...`;

                    await waitForRetry(retrySeconds);

                    continue;
                }

                if (response.status === 400) {
                    throw new Error(
                        "Yêu cầu không hợp lệ: " + apiMessage
                    );
                }

                if (
                    response.status === 401 ||
                    response.status === 403
                ) {
                    throw new Error(
                        "API Key không hợp lệ hoặc chưa được cấp quyền."
                    );
                }

                if (response.status === 404) {
                    throw new Error(
                        "Không tìm thấy mô hình Gemini: " + apiMessage
                    );
                }

                if (response.status === 429) {
                    throw new Error(
                        "API đã vượt giới hạn sử dụng. " + apiMessage
                    );
                }

                throw new Error(
                    `Google Gemini trả về lỗi ${response.status}: ` +
                    apiMessage
                );
            }


            // LẤY NỘI DUNG TRẢ LỜI
            const answer = result.candidates?.[0]?.content?.parts
                ?.map(part => part.text || "")
                .join("")
                .trim();

            if (!answer) {
                throw new Error(
                    "Gemini chưa tạo được câu trả lời. Vui lòng thử lại."
                );
            }


            // LƯU LỊCH SỬ HỘI THOẠI
            chatHistory.push(
                {
                    role: "user",
                    parts: [{ text: question }]
                },
                {
                    role: "model",
                    parts: [{ text: answer }]
                }
            );

            // CHỈ GIỮ 4 TIN NHẮN GẦN NHẤT
            if (chatHistory.length > 4) {
                chatHistory = chatHistory.slice(-4);
            }

            return answer;

        } catch (error) {

            lastError = error;

            // THỬ LẠI NẾU LỖI KẾT NỐI MẠNG
            if (
                error instanceof TypeError &&
                attempt < 3
            ) {

                const retrySeconds = [2, 4, 8][attempt];

                loadingBubble.textContent =
                    `Kết nối mạng gặp sự cố. ` +
                    `Đang thử lại lần ${attempt + 1}/3...`;

                await waitForRetry(retrySeconds);

                continue;
            }

            throw error;
        }
    }

    throw lastError || new Error(
        "Gemini hiện không thể trả lời. Vui lòng thử lại sau."
    );
}


// =====================================================
// 17.6. XỬ LÝ KHI NGƯỜI DÙNG GỬI TIN NHẮN
// =====================================================

chatForm.addEventListener("submit", async event => {

    event.preventDefault();

    const question = chatInput.value.trim();

    // KHÔNG GỬI CÂU HỎI RỖNG HOẶC GỬI TRÙNG
    if (!question || isAIResponding) {
        return;
    }

    // KIỂM TRA API KEY
    if (
        !GEMINI_API_KEY ||
        GEMINI_API_KEY === "DAN_API_KEY_MOI_CUA_BAN"
    ) {

        addChatMessage(
            "Bạn chưa nhập API Key Gemini mới vào script.js.",
            "bot"
        );

        return;
    }

    // HIỂN THỊ CÂU HỎI
    addChatMessage(question, "user");

    chatInput.value = "";

    isAIResponding = true;

    const sendButton = chatForm.querySelector("button");

    sendButton.disabled = true;
    sendButton.textContent = "...";

    // HIỂN THỊ TRẠNG THÁI CHỜ
    const loadingBubble = addChatMessage(
        "🤖 Đang kết nối với Gemini...",
        "bot"
    );

    try {

        // GỌI GEMINI
        const answer = await askGeminiAI(
            question,
            loadingBubble
        );

        loadingBubble.textContent = answer;

    } catch (error) {

        console.error("Lỗi chatbot Gemini:", error);

        loadingBubble.textContent =
            "Xin lỗi, " + error.message;

    } finally {

        // MỞ LẠI NÚT GỬI
        isAIResponding = false;

        sendButton.disabled = false;
        sendButton.textContent = "Gửi";

        chatInput.focus();

        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
});


/* =====================================================
   18. TỰ ĐỘNG ĐỔI MÀU MENU THEO KHU VỰC ĐANG XEM
===================================================== */

if ("IntersectionObserver" in window) {
 const sectionIds = [
    "weather-current",
    "weather-daily",
    "weather-detail",
    "weather-map-section",
    "weather-monthly",
    "weather-trends",
    "weather-news",
    "weather-statistics"
];

    const observedSections = sectionIds
        .map(id => $(id))
        .filter(Boolean);

    const sectionObserver = new IntersectionObserver(entries => {
        const visibleSections = entries
            .filter(entry => entry.isIntersecting)
            .sort(
                (a, b) =>
                    b.intersectionRatio - a.intersectionRatio
            );

        if (!visibleSections.length) return;

        const activeId = visibleSections[0].target.id;

        document.querySelectorAll(".sidebar-link").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.target === activeId
            );
        });
    }, {
        root: null,
        rootMargin: "-15% 0px -65% 0px",
        threshold: [0, 0.15, 0.3, 0.5]
    });

    observedSections.forEach(section => {
        sectionObserver.observe(section);
    });
}


/* =====================================================
   19. TỰ ĐỘNG TRA CỨU VĨNH LONG KHI MỞ WEBSITE
===================================================== */

cityInput.value = "Vinh Long";
searchWeather("Vinh Long");

/* =====================================================
   20. THỐNG KÊ VÀ VẼ BIỂU ĐỒ THỜI TIẾT
===================================================== */

// LƯU BIỂU ĐỒ
let temperatureChart = null;
let stormChart = null;

let isLoadingStatistics = false;


// =====================================================
// 20.1. BIỂU ĐỒ TRÒN SỐ LƯỢNG BÃO
// =====================================================

function createStormChart() {

    const canvas = $("storm-chart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    // SỐ LIỆU MINH HỌA
    // Phải thay bằng số liệu bão thực tế trước khi báo cáo.
    const stormData = {
        labels: ["Miền Bắc", "Miền Trung", "Miền Nam"],
        values: [5, 12, 3]
    };

    if (stormChart) {
        stormChart.destroy();
    }

    stormChart = new Chart(canvas, {
        type: "pie",

        data: {
            labels: stormData.labels,

            datasets: [{
                label: "Số lượng bão",
                data: stormData.values,

                backgroundColor: [
                    "#e8b34c",
                    "#e47e55",
                    "#6da8ce"
                ],

                borderColor: "#fffdf7",
                borderWidth: 3
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom"
                },

                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + ": " +
                                context.raw + " cơn bão";
                        }
                    }
                }
            }
        }
    });
}


// =====================================================
// 20.2. LẤY NHIỆT ĐỘ CỦA 34 TỈNH, THÀNH PHỐ
// =====================================================

async function getAllProvinceTemperatures() {

    const weatherResults = [];

    // Chia thành từng nhóm 6 tỉnh để tránh gửi
    // quá nhiều yêu cầu API cùng một lúc.

    for (let i = 0; i < provinces.length; i += 6) {

        const provinceBatch = provinces.slice(i, i + 6);

        const batchResults = await Promise.allSettled(

            provinceBatch.map(async province => {

                const url = new URL(
                    `${API_BASE}/weather`
                );

                url.search = new URLSearchParams({
                    lat: province.lat,
                    lon: province.lon,
                    appid: API_KEY,
                    units: "metric",
                    lang: "vi"
                });

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error(
                        `Không tải được ${province.name}`
                    );
                }

                const data = await response.json();

                if (
                    typeof data.main?.temp !== "number"
                ) {
                    throw new Error(
                        `Thiếu nhiệt độ tại ${province.name}`
                    );
                }

                return {
                    name: province.name,
                    temperature: data.main.temp
                };
            })
        );

        batchResults.forEach(result => {

            if (result.status === "fulfilled") {
                weatherResults.push(result.value);
            } else {
                console.warn(
                    "Lỗi tải dữ liệu tỉnh:",
                    result.reason
                );
            }
        });
    }

    return weatherResults;
}


// =====================================================
// 20.3. VẼ BIỂU ĐỒ THANH NGANG 34 TỈNH
// =====================================================

function createTemperatureChart(weatherData) {

    const canvas = $("temperature-chart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    const labels = weatherData.map(item => item.name);

    const temperatures = weatherData.map(item =>
        Number(item.temperature.toFixed(1))
    );

    if (temperatureChart) {
        temperatureChart.destroy();
    }

    temperatureChart = new Chart(canvas, {

        type: "bar",

        data: {
            labels: labels,

            datasets: [{
                label: "Nhiệt độ hiện tại (°C)",

                data: temperatures,

                backgroundColor: "#e4a32d",

                borderColor: "#bd7b16",

                borderWidth: 1,

                borderRadius: 6
            }]
        },

        options: {
            indexAxis: "y",

            responsive: true,

            maintainAspectRatio: false,

            scales: {
                x: {
                    beginAtZero: false,

                    title: {
                        display: true,
                        text: "Nhiệt độ (°C)"
                    }
                },

                y: {
                    ticks: {
                        autoSkip: false,
                        font: {
                            size: 11
                        }
                    }
                }
            },

            plugins: {
                legend: {
                    display: true,
                    position: "top"
                },

                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.raw + "°C";
                        }
                    }
                }
            }
        }
    });
}


// =====================================================
// 20.4. CẬP NHẬT THÔNG TIN NHIỆT ĐỘ TRUNG BÌNH
// =====================================================

function updateStatisticsSummary(weatherData) {

    const averageElement = $("stats-average-temp");

    const countElement = $("stats-temperature-count");

    const cityCountElement = $("stats-city-count");

    const timeElement = $("stats-update-time");

    if (!weatherData.length) {
        averageElement.textContent = "--°C";
        countElement.textContent = "Không có dữ liệu";
        return;
    }

    const totalTemperature = weatherData.reduce(
        (sum, item) => sum + item.temperature,
        0
    );

    const averageTemperature =
        totalTemperature / weatherData.length;

    averageElement.textContent =
        averageTemperature.toFixed(1) + "°C";

    countElement.textContent =
        `Tính từ ${weatherData.length}/${provinces.length} tỉnh, thành phố`;

    cityCountElement.textContent =
        provinces.length;

    timeElement.textContent =
        new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit"
        });
}


// =====================================================
// 20.5. TẢI TOÀN BỘ BIỂU ĐỒ
// =====================================================

async function loadWeatherStatistics() {

    if (isLoadingStatistics) {
        return;
    }

    const status = $("stats-status");

    const refreshButton = $("stats-refresh");

    if (typeof Chart === "undefined") {

        status.textContent =
            "Không tải được thư viện biểu đồ Chart.js. Hãy kiểm tra Internet.";

        return;
    }

    isLoadingStatistics = true;

    refreshButton.disabled = true;

    refreshButton.textContent = "Đang cập nhật...";

    status.textContent =
        "Đang lấy dữ liệu nhiệt độ của 34 tỉnh, thành phố...";

    try {

        // VẼ BIỂU ĐỒ BÃO MINH HỌA
        createStormChart();

        // LẤY NHIỆT ĐỘ THỰC TẾ
        const weatherData =
            await getAllProvinceTemperatures();

        if (!weatherData.length) {
            throw new Error(
                "Không lấy được dữ liệu nhiệt độ. Hãy kiểm tra API Key và kết nối mạng."
            );
        }

        // VẼ BIỂU ĐỒ NHIỆT ĐỘ
        createTemperatureChart(weatherData);

        // CẬP NHẬT THẺ THỐNG KÊ
        updateStatisticsSummary(weatherData);

        if (weatherData.length === provinces.length) {

            status.textContent =
                "Đã cập nhật đầy đủ nhiệt độ của 34 tỉnh, thành phố.";

        } else {

            status.textContent =
                `Đã tải được ${weatherData.length}/${provinces.length} tỉnh, thành phố. Một số địa điểm chưa có dữ liệu.`;
        }

    } catch (error) {

        console.error(
            "Lỗi thống kê thời tiết:",
            error
        );

        status.textContent =
            error.message || "Không thể tải dữ liệu thống kê.";

    } finally {

        isLoadingStatistics = false;

        refreshButton.disabled = false;

        refreshButton.textContent =
            "🔄 Cập nhật biểu đồ";
    }
}


// =====================================================
// 20.6. SỰ KIỆN CẬP NHẬT BIỂU ĐỒ
// =====================================================

$("stats-refresh").addEventListener(
    "click",
    loadWeatherStatistics
);


// Khi nhấn mục Thống kê thời tiết trên menu
document.querySelectorAll(".sidebar-link").forEach(button => {

    if (button.dataset.target === "weather-statistics") {

        button.addEventListener(
            "click",
            loadWeatherStatistics
        );
    }
});


// TẠO BIỂU ĐỒ TRÒN MINH HỌA BAN ĐẦU
createStormChart();
