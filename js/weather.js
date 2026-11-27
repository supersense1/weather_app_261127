
// =============================
// 1. Lucide 아이콘 실행
// =============================

if (window.lucide) {
    lucide.createIcons();
}


// =============================
// 2. 현재 선택한 위치 저장
// =============================

// let은 나중에 값을 변경할 수 있는 변수입니다.

let currentLat = null;
let currentLng = null;

let locationMode = "auto";
let busy = false;


// =============================
// 3. HTML에 데이터 출력
// =============================

function show(id, value) {

    document.getElementById(id).textContent = value;

}


// =============================
// 4. 데이터에 단위 붙이기
// =============================

function formatValue(value, unit = "") {

    // 데이터가 없으면 -- 표시

    if (value == null) {
        return "--";
    }

    return value + unit;

}


// =============================
// 5. API 요청 함수
// =============================

async function requestData(url) {

    // 외부 API에 데이터 요청

    const response = await fetch(url);

    // API 요청 실패 확인

    if (!response.ok) {
        throw new Error("API 요청 실패: " + response.status);
    }

    // JSON 데이터를 JavaScript 객체로 변환

    const data = await response.json();

    return data;

}


// =============================
// 6. 오늘 날짜 표시
// =============================

function showDate(dateString) {

    // API 날짜가 없으면 현재 장치 날짜 사용

    const today = dateString
        ? new Date(dateString + "T00:00:00")
        : new Date();

    const date = today.toLocaleDateString("ko-KR", {

        month: "long",
        day: "numeric",
        weekday: "long"

    });

    show("today-date", date);

}


// =============================
// 7. 버튼 활성화 및 비활성화
// =============================

function setLoading(isLoading) {

    busy = isLoading;

    document.getElementById("refresh").disabled = isLoading;

    document.getElementById("location-btn").disabled = isLoading;

    document.getElementById("search-btn").disabled = isLoading;

    document.getElementById("search-input").disabled = isLoading;

}


// =============================
// 8. 기존 날씨 데이터 초기화
// =============================

function resetWeather() {

    show("temperature", "--°C");
    show("max-temp", "--°C");
    show("min-temp", "--°C");
    show("humidity", "--%");
    show("wind", "-- m/s");
    show("rain", "-- mm");
    show("pressure", "-- hPa");
    show("snow", "-- cm");
    show("visibility", "-- km");
    show("uv", "--");
    show("wave", "-- m");

    show("description", "날씨를 불러오는 중...");

    document.getElementById("weather-icon").innerHTML =
        '<i data-lucide="cloud"></i>';

    if (window.lucide) {
        lucide.createIcons();
    }

}


// =============================
// 9. 위치 정확도 메시지 표시
// =============================

function showAccuracy(message, warning = false) {

    show("accuracy", message);

    const info = document.querySelector(".location-info");

    if (warning) {

        info.classList.add("warning");

    } else {

        info.classList.remove("warning");

    }

}


// =============================
// 10. 위도와 경도를 지역명으로 변환
// =============================

async function getLocationName(lat, lng) {

    // BigDataCloud 역지오코딩 API

    const url =
        "https://api.bigdatacloud.net/data/reverse-geocode-client?"
        + "latitude=" + lat
        + "&longitude=" + lng
        + "&localityLanguage=ko";

    try {

        const data = await requestData(url);

        // 광역 행정구역

        const province = data.principalSubdivision || "";

        // 도시 이름

        const city = data.city || data.locality || "";

        let locationName = city || province || "현재 위치";

        // 경기도 안양시처럼 지역명 조합

        if (province && city && !city.includes(province)) {

            locationName = province + " " + city;

        }

        show("location-name", locationName);

        console.log("현재 지역:", locationName);

        // 지역명 API 전체 데이터 확인

        console.log("지역명 API 데이터:", data);

    } catch (error) {

        show("location-name", "현재 위치");

        console.error("지역명 확인 실패:", error);

    }

}


// =============================
// 11. 날씨 상태와 아이콘 변경
// =============================

function changeWeatherIcon(code, isDay) {

    let description = "날씨 정보 없음";

    let icon = "cloud";


    // 맑음

    if (code === 0) {

        description = "맑음";

        icon = isDay ? "sun" : "moon";

    }


    // 부분적으로 흐림

    else if (code === 1 || code === 2) {

        description = "부분적으로 흐림";

        icon = isDay ? "cloud-sun" : "cloud-moon";

    }


    // 흐림

    else if (code === 3) {

        description = "흐림";

        icon = "cloud";

    }


    // 안개

    else if (code === 45 || code === 48) {

        description = "안개";

        icon = "cloud-fog";

    }


    // 비

    else if (code >= 51 && code <= 67) {

        description = "비";

        icon = "cloud-rain";

    }


    // 눈

    else if (code >= 71 && code <= 77) {

        description = "눈";

        icon = "cloud-snow";

    }


    // 소나기

    else if (code >= 80 && code <= 82) {

        description = "소나기";

        icon = "cloud-rain";

    }


    // 눈 소나기

    else if (code === 85 || code === 86) {

        description = "눈 소나기";

        icon = "cloud-snow";

    }


    // 뇌우

    else if (code >= 95) {

        description = "뇌우";

        icon = "cloud-lightning";

    }


    // HTML에 날씨 상태 출력

    show("description", description);


    // HTML의 날씨 아이콘 변경

    document.getElementById("weather-icon").innerHTML =
        `<i data-lucide="${icon}"></i>`;


    // 변경된 Lucide 아이콘 다시 실행

    if (window.lucide) {
        lucide.createIcons();
    }

}


// =============================
// 12. 날씨 API 요청
// =============================

async function loadWeather(lat, lng) {

    show("update-time", "날씨 데이터를 가져오는 중...");


    // Open-Meteo 날씨 API 주소

    const weatherUrl =
        "https://api.open-meteo.com/v1/forecast?"
        + "latitude=" + lat
        + "&longitude=" + lng
        + "&current=temperature_2m,relative_humidity_2m,precipitation,pressure_msl,snowfall,wind_speed_10m,weather_code,is_day"
        + "&hourly=visibility,uv_index"
        + "&daily=temperature_2m_max,temperature_2m_min"
        + "&wind_speed_unit=ms"
        + "&timezone=auto"
        + "&forecast_days=1";


    // Open-Meteo 해양 API 주소

    const marineUrl =
        "https://marine-api.open-meteo.com/v1/marine?"
        + "latitude=" + lat
        + "&longitude=" + lng
        + "&current=wave_height"
        + "&timezone=auto";


    try {

        // 날씨 API 데이터 요청

        const data = await requestData(weatherUrl);


        // 현재 날씨 데이터

        const weather = data.current;


        // 일별 날씨 데이터

        const daily = data.daily;


        // API 기준 날짜 표시

        showDate(daily.time[0]);


        // 현재 시간에 해당하는 시간별 데이터 찾기

        const hour = weather.time.slice(0, 13) + ":00";

        const index = data.hourly.time.indexOf(hour);


        // 가시거리

        const visibility = data.hourly.visibility[index];


        // 자외선 지수

        const uv = data.hourly.uv_index[index];


        // 가시거리 단위를 m에서 km로 변경

        const visibilityKm = visibility == null

            ? null

            : (visibility / 1000).toFixed(1);


        // =============================
        // HTML에 날씨 데이터 출력
        // =============================

        show("temperature",
            formatValue(weather.temperature_2m, "°C"));

        show("max-temp",
            formatValue(daily.temperature_2m_max[0], "°C"));

        show("min-temp",
            formatValue(daily.temperature_2m_min[0], "°C"));

        show("humidity",
            formatValue(weather.relative_humidity_2m, "%"));

        show("wind",
            formatValue(weather.wind_speed_10m, " m/s"));

        show("rain",
            formatValue(weather.precipitation, " mm"));

        show("pressure",
            formatValue(weather.pressure_msl, " hPa"));

        show("snow",
            formatValue(weather.snowfall, " cm"));

        show("visibility",
            formatValue(visibilityKm, " km"));

        show("uv",
            formatValue(uv));


        // 날씨 상태 및 아이콘 변경

        changeWeatherIcon(
            weather.weather_code,
            weather.is_day
        );


        // 날씨 데이터 기준 시간 표시

        show(
            "update-time",
            "데이터 기준: " + weather.time.replace("T", " ")
        );


        // =============================
        // 파도 높이 데이터 요청
        // =============================

        let wave = null;

        try {

            const marineData = await requestData(marineUrl);

            wave = marineData.current?.wave_height;

        } catch (error) {

            console.warn("해양 데이터 없음:", error);

        }

        show("wave", formatValue(wave, " m"));


        // =============================
        // 콘솔에 데이터 표로 출력
        // =============================

        console.table({

            "기온": formatValue(weather.temperature_2m, "°C"),

            "최고 기온": formatValue(
                daily.temperature_2m_max[0], "°C"
            ),

            "최저 기온": formatValue(
                daily.temperature_2m_min[0], "°C"
            ),

            "습도": formatValue(
                weather.relative_humidity_2m, "%"
            ),

            "풍속": formatValue(
                weather.wind_speed_10m, " m/s"
            ),

            "강수량": formatValue(
                weather.precipitation, " mm"
            ),

            "기압": formatValue(
                weather.pressure_msl, " hPa"
            ),

            "강설량": formatValue(
                weather.snowfall, " cm"
            ),

            "가시거리": formatValue(
                visibilityKm, " km"
            ),

            "UV 지수": formatValue(uv),

            "파도 높이": formatValue(wave, " m")

        });

    } catch (error) {

        console.error("날씨 API 오류:", error);

        resetWeather();

        show("description", "날씨 정보를 가져오지 못했습니다.");

        show("update-time", "잠시 후 다시 시도해 주세요.");

    }

}


// =============================
// 13. 현재 위치 자동 확인
// =============================

function getWeather() {

    // 이미 데이터를 요청 중이면 중복 실행 방지

    if (busy) {
        return;
    }

    setLoading(true);

    resetWeather();

    currentLat = null;
    currentLng = null;

    locationMode = "auto";

    show("location-name", "위치 확인 중...");

    show("location-mode", "현재 위치");

    showAccuracy("현재 위치를 확인하고 있습니다.");

    show("update-time", "위치 정보를 가져오는 중...");


    // 기존 지역 검색 결과 숨기기

    document.getElementById("search-results")
        .classList.remove("active");


    // 브라우저의 위치 정보 기능 확인

    if (!navigator.geolocation) {

        show("location-name", "위치 확인 불가");

        show("description", "지역을 직접 검색해 주세요.");

        showAccuracy(
            "현재 브라우저에서 위치 확인을 지원하지 않습니다.",
            true
        );

        show("update-time", "위치 확인 실패");

        setLoading(false);

        return;

    }


    // 브라우저에서 현재 위치 요청

    navigator.geolocation.getCurrentPosition(


        // 위치 확인 성공

        async function(position) {

            // 현재 위도

            const lat = position.coords.latitude;


            // 현재 경도

            const lng = position.coords.longitude;


            // 위치 정확도 (단위: m)

            const accuracy = position.coords.accuracy;


            // 현재 위치 저장

            currentLat = lat;

            currentLng = lng;


            // 콘솔에 위치 정보 출력

            console.log("현재 위도:", lat);

            console.log("현재 경도:", lng);

            console.log("위치 오차 범위:", accuracy, "m");


            // =============================
            // 위치 정확도 확인
            // =============================

            if (accuracy > 5000) {

                const km = (accuracy / 1000).toFixed(1);

                showAccuracy(

                    "위치 오차 범위가 약 " + km
                    + "km입니다. 다른 지역으로 표시될 수 있으니 "
                    + "지역을 직접 검색해 주세요.",

                    true

                );

            } else if (accuracy > 1000) {

                const km = (accuracy / 1000).toFixed(1);

                showAccuracy(

                    "위치 오차 범위: 약 " + km
                    + "km. 실제 위치와 다를 수 있습니다.",

                    true

                );

            } else {

                showAccuracy(

                    "위치 오차 범위: 약 "
                    + Math.round(accuracy) + "m"

                );

            }


            // 지역명 및 날씨 데이터 동시 요청

            try {

                await Promise.all([

                    getLocationName(lat, lng),

                    loadWeather(lat, lng)

                ]);

            } finally {

                setLoading(false);

            }

        },


        // 위치 확인 실패

        function(error) {

            console.error("위치 확인 오류:", error.message);

            show("location-name", "위치 확인 실패");

            show("description", "지역을 직접 검색해 주세요.");

            show("update-time", "위치 확인 실패");


            // 위치 권한을 거부한 경우

            if (error.code === 1) {

                showAccuracy(

                    "위치 권한이 거부되었습니다. "
                    + "브라우저 설정에서 위치 권한을 허용하거나 "
                    + "지역을 직접 검색해 주세요.",

                    true

                );

            } else {

                showAccuracy(

                    "현재 위치를 확인하지 못했습니다. "
                    + "지역을 직접 검색해 주세요.",

                    true

                );

            }

            setLoading(false);

        },


        // 위치 확인 옵션

        {

            // 가능한 정확한 위치 요청

            enableHighAccuracy: true,


            // 최대 20초 동안 위치 확인

            timeout: 20000,


            // 이전에 저장한 위치 정보 사용하지 않음

            maximumAge: 0

        }

    );

}


// =============================
// 14. 지역 검색 기능
// =============================

async function searchLocation() {

    if (busy) {
        return;
    }

    // 검색창에 입력한 값 가져오기

    const input = document.getElementById("search-input");

    const keyword = input.value.trim();

    const results = document.getElementById("search-results");


    // 검색어가 없는 경우

    if (!keyword) {

        results.classList.add("active");

        results.innerHTML =
            '<p class="search-message">지역명을 입력해 주세요.</p>';

        return;

    }

    setLoading(true);


    // 검색 결과 영역 표시

    results.classList.add("active");

    results.innerHTML =
        '<p class="search-message">지역 검색 중...</p>';


    // Open-Meteo 지역 검색 API

    const url =
        "https://geocoding-api.open-meteo.com/v1/search?"
        + "name=" + encodeURIComponent(keyword)
        + "&count=10"
        + "&language=ko"
        + "&format=json"
        + "&countryCode=KR";


    try {

        const data = await requestData(url);


        // 검색 결과가 없는 경우

        if (!data.results || data.results.length === 0) {

            results.innerHTML =
                '<p class="search-message">검색 결과가 없습니다. '
                + '안양 또는 Anyang처럼 입력해 보세요.</p>';

            return;

        }


        // 기존 검색 결과 제거

        results.innerHTML = "";


        // 검색 결과 개수만큼 버튼 생성

        data.results.forEach(function(place) {

            const button = document.createElement("button");

            button.className = "search-result";


            // 지역 이름

            const name = document.createElement("strong");

            name.textContent = place.name;


            // 지역의 상세 행정구역

            const detail = document.createElement("span");

            detail.textContent = [
                place.admin1,
                place.admin2,
                place.country
            ].filter(Boolean).join(" · ");


            // 버튼 내부에 지역명 추가

            button.appendChild(name);

            button.appendChild(detail);


            // 검색 결과를 클릭하면 해당 지역 선택

            button.addEventListener("click", function() {

                selectLocation(place);

            });


            // 검색 결과 영역에 버튼 추가

            results.appendChild(button);

        });

    } catch (error) {

        console.error("지역 검색 오류:", error);

        results.innerHTML =
            '<p class="search-message">지역 검색에 실패했습니다.</p>';

    } finally {

        setLoading(false);

    }

}


// =============================
// 15. 검색한 지역 선택
// =============================

async function selectLocation(place) {

    if (busy) {
        return;
    }

    setLoading(true);

    resetWeather();


    // 선택한 지역의 위도와 경도 저장

    currentLat = place.latitude;

    currentLng = place.longitude;


    // 수동 위치 선택 모드

    locationMode = "manual";


    // 선택한 지역 이름 조합

    const name = place.admin1
        && !place.name.includes(place.admin1)

        ? place.admin1 + " " + place.name

        : place.name;


    // HTML에 지역명 출력

    show("location-name", name);

    show("location-mode", "선택 지역");


    // 위치 정보 메시지 변경

    showAccuracy("직접 선택한 지역의 날씨를 표시합니다.");


    // 검색 결과 숨기기

    document.getElementById("search-results")
        .classList.remove("active");


    // 검색창 비우기

    document.getElementById("search-input").value = "";


    // 콘솔에 선택 지역 정보 출력

    console.log("선택 지역:", name);

    console.log("위도:", currentLat);

    console.log("경도:", currentLng);


    try {

        // 선택한 지역의 날씨 요청

        await loadWeather(currentLat, currentLng);

    } finally {

        setLoading(false);

    }

}


// =============================
// 16. 날씨 새로고침
// =============================

async function refreshWeather() {

    if (busy) {
        return;
    }


    // 수동으로 지역을 선택한 경우
    // 선택한 지역의 날씨만 다시 요청

    if (
        locationMode === "manual"
        && currentLat !== null
        && currentLng !== null
    ) {

        setLoading(true);

        try {

            await loadWeather(currentLat, currentLng);

        } finally {

            setLoading(false);

        }

    } else {

        // 자동 위치 모드인 경우 현재 위치 다시 확인

        getWeather();

    }

}


// =============================
// 17. 버튼 클릭 이벤트
// =============================


// 현재 위치 확인 버튼

document.getElementById("location-btn")
    .addEventListener("click", getWeather);


// 지역 검색 버튼

document.getElementById("search-btn")
    .addEventListener("click", searchLocation);


// 날씨 새로고침 버튼

document.getElementById("refresh")
    .addEventListener("click", refreshWeather);


// 검색창에서 Enter를 누르면 검색

document.getElementById("search-input")
    .addEventListener("keydown", function(event) {

        if (event.key === "Enter") {

            searchLocation();

        }

    });


// =============================
// 18. 웹사이트 접속 시 자동 실행
// =============================

// 오늘 날짜 표시

showDate();


// 현재 위치 및 날씨 확인

getWeather();
