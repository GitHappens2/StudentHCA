import {supabase} from './supabaseClient.js';

/*
Commented for testing purposes, will go though it in our next meeting because I do not know what we still need. Many redunant/systems that aren't implemeted yet and were throwing errors. --WJF

//search clinics by city, shows provider, specialty, and category
async function searchClinics(city) {
    const { data, error } = await supabase
        .from('clinics')
        .select(`
            name,address,city,phone,
            providers(
                name,
                specialties(specialty_name,categories( name ))
            )
        `)
        .eq('city', city)
        .order('name');
    if (error) {
        console.error('supabase error:', error);
        return [];
    }
    return data;
}

//sets up results to be used in <div id="results"> in dashboard.html
function displayClinics(clinics) {
    const container = document.getElementById('results');
    container.innerHTML = ''; // Clear previous results
    
    if (clinics.length === 0) {
        container.textContent = 'No clinics found in this city.';
        return;
    }
    for(const clinic of clinics) {
        const card = document.createElement('div');
        card.className = 'clinic-card';

        const title = document.createElement('h3');
        title.textContent = clinic.name;

        const info = document.createElement('p');
        info.textContent = `Address: ${clinic.address}, ${clinic.city} | Phone: ${clinic.phone ?? 'N/A'}`;

        const list = document.createElement('ul');
        for(const p of clinic.providers) {
            const li = document.createElement('li');
            li.textContent = `${p.name} - ${p.specialties?.specialty_name ?? 'No specialty'}`;
            list.append(li);
        }
        card.append(title, info, list);
        container.appendChild(card);
    }
}

//when user submits the search form, get the city and search for clinics
const input = document.querySelector('.searchfunction input');
input.addEventListener('keydown', async (event) => {
    if (event.key === 'Enter') {
        const clinics = await searchClinics(input.value.trim());
        displayClinics(clinics);
    }
});
*/ 
const testMarkers = [
    { lat: 33.211945888598535,
      lng: -97.15258860651407, 
      title: 'UNT Student Health and Wellness Center', 
      address: '1800 Chestnut St, Denton, TX 76201',
      description: 'Located on the second floor of Chestnut Hall',
    },

    { lat: 33.217511721240896, 
      lng: -97.16557781794175,
      title: 'Texas Health Presbyterian Hospital Denton', 
      address: '3000 I-35, Denton, TX 76201',
      description: 'Texas Health Presbyterian Hospital/Emergency Room Denton',
    },

    { lat: 33.17976601103059, 
      lng: -97.09118817670017,
      title: 'Medical City Denton', 
      address: '3535 S Interstate 35, Denton, TX 76210',
      description: 'Medical City Denton',
    },
    ];

const hideDefaultPois = [
    {
        featureType: 'poi',
        stylers: [{ visibility: 'off' }],
    },
    {
        featureType: 'poi.park',
        elementType: 'labels',
        stylers: [{ visibility: 'off' }],
    },
];

function getMapsUrl(item) {
    const query = item.address?.trim()
        ? item.address.trim()
        : `${item.lat},${item.lng}`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

async function initDashboard() {
    await customElements.whenDefined('gmp-map');
    const { InfoWindow } = await google.maps.importLibrary('maps');

    const mapEl = document.querySelector('gmp-map');
    if (!mapEl) return;

    const infoWindow = new InfoWindow();

    for (const item of testMarkers) {
        const markerEl = document.createElement('gmp-advanced-marker');
        markerEl.position = { lat: item.lat, lng: item.lng };
        markerEl.title = item.title;
        markerEl.gmpClickable = true;

        markerEl.addEventListener('gmp-click', () => {
            const mapsUrl = getMapsUrl(item);

            infoWindow.setContent(`
                <div style="font-family: 'Kantumruy Pro', sans-serif; color: #222; max-width: 250px; padding: 4px;">
                    <h3 style="margin: 0 0 6px; font-size: 16px;">${item.title}</h3>
                    <p style="margin: 0 0 4px; font-size: 13px; color: #555;"><strong>Address:</strong> ${item.address}</p>
                    <p style="margin: 0 0 10px; font-size: 13px;">${item.description}</p>
                    <a
                        href="${mapsUrl}"
                        target="_blank"
                        rel="noopener noreferrer"
                        style="
                            display: inline-block;
                            padding: 6px 10px;
                            background-color: #1a73e8;
                            color: #ffffff;
                            text-decoration: none;
                            border-radius: 6px;
                            font-size: 13px;
                            font-weight: 500;
                        "
                    >
                        Open in Google Maps
                    </a>
                </div>
            `);

            infoWindow.open({
                anchor: markerEl,
                map: mapEl.innerMap,
            });
        });

        mapEl.appendChild(markerEl);
    }

    mapEl.innerMap.addListener('click', () => {
        infoWindow.close();
    });

    const placePicker = document.querySelector('gmpx-place-picker');
    placePicker?.addEventListener('gmpx-placechange', () => {
        const place = placePicker.value;
        if (!place?.location) return;

        mapEl.center = place.location;
        mapEl.zoom = 15;
    });
}

initDashboard();