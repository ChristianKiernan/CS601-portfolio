// Distance and time from Boston via the Geolocation API (not used on any page yet)

const BOSTON = { latitude: 42.3601, longitude: -71.0589 };
const EARTH_RADIUS_MILES = 3958.8;

// Keys are GeolocationPositionError codes: 1 = denied, 2 = unavailable, 3 = timeout
const ERROR_MESSAGES = {
    1: 'You have denied geolocation permission.',
    2: 'Location information unavailable.',
    3: 'Geolocation request timed out.',
};

// DOM references
const button = document.getElementById('show-geolocation');
const output = document.getElementById('location-info');

const toRadians = (degrees) => degrees * Math.PI / 180;

// Haversine formula: distance along the Earth's surface, in miles
function distanceMiles(lat1, long1, lat2, long2) {
    const dLat = toRadians(lat2 - lat1);
    const dLong = toRadians(long2 - long1);

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLong / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return EARTH_RADIUS_MILES * c;
}

// Geolocation callbacks
function onSuccess(position) {
    const { latitude, longitude } = position.coords;
    const miles = Math.round(distanceMiles(BOSTON.latitude, BOSTON.longitude, latitude, longitude) * 100) / 100;

    const now = new Date();
    const userTimeFormatter = new Intl.DateTimeFormat('en-US', { timeStyle: 'short' });
    const bostonTimeFormatter = new Intl.DateTimeFormat('en-US', {
        timeStyle: 'short',
        timeZone: 'America/New_York'
    });

    const userTime = userTimeFormatter.format(now);
    const bostonTime = bostonTimeFormatter.format(now);

    output.textContent = `You're about ${miles.toLocaleString()} miles from Boston. It's ${userTime} for you and ${bostonTime} in Boston.`;
    button.disabled = false;
}

function onError(error) {
    output.textContent = ERROR_MESSAGES[error.code] ?? 'An unknown error has occurred.';
    button.disabled = false;
}

// Event handler
function getLocation() {
    if (!('geolocation' in navigator)) {
        output.textContent = 'Geolocation is not supported by your browser.';
        return;
    }

    button.disabled = true; // prevents repeat clicks while waiting
    output.textContent = 'Locating… Please allow location access if prompted.';
    navigator.geolocation.getCurrentPosition(onSuccess, onError, {
        timeout: 10000,     // give up after 10 s
        maximumAge: 600000, // a reading up to 10 min old is fine
    });
}

// Setup
button.addEventListener('click', getLocation);