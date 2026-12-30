const DB_NAME = 'salvaMarDB';
const STORE_NAME = 'records';
const DRIVER_STORE_NAME = 'drivers';
const TRUCK_STORE_NAME = 'trucks';
const DAMAGE_STORE_NAME = 'damages';
const PERSONNEL_STORE_NAME = 'responsibles';
const ROUTE_STORE_NAME = 'routes';
const ROUTE_INIT_MARKER = '__routes_initialized';
const WEEKLY_REPORT_KEY = 'salvaMarWeeklyReports';
const DEFAULT_DESTINATIONS = [
    'Panamá',
    'Chiriquí',
    'Aeropuerto',
    'Playas Centrales',
    'Azuero',
    'Santiago',
    'Puerto Mutis',
    'Puerto Mensabe',
    'Puerto Coquiera',
    'Puerto Playa el banco'
];

let records = [];
let drivers = [];
let trucks = [];
let damageRecords = [];
let responsiblePersons = [];
let routes = [];
let damageImagePreviewRenderId = 0;
let weeklyReports = loadWeeklyReports();
let generatedReportData = [];

const tableBody = document.getElementById('tableBody');
const searchInput = document.getElementById('searchInput');
const focusSearchBtn = document.getElementById('focusSearchBtn');
const dialog = document.getElementById('fleetDialog');
const form = document.getElementById('fleetForm');
const departureDateInput = document.getElementById('departureDate');
const movementEntryDateInput = document.getElementById('movementEntryDate');
const vehicleConditionImagesInput = document.getElementById('vehicleConditionImages');
const damageImagesInput = document.getElementById('damageImages');
const vehicleConditionImagePreviews = document.getElementById('vehicleConditionImagePreviews');
const damageImagePreviews = document.getElementById('damageImagePreviews');
const movementImageMessage = document.getElementById('movementImageMessage');
const damageHistory = document.getElementById('damageHistory');
const damageRecordForm = document.getElementById('damageRecordForm');
const damageRecordTruckSelect = document.getElementById('damageRecordTruck');
const damageResponsibleSelect = document.getElementById('damageRecordResponsible');
const damageDriverSelect = document.getElementById('damageRecordDriver');
const damageDriverGroup = document.getElementById('damageDriverGroup');
const damageResponsibleNameInput = document.getElementById('damageRecordResponsibleName');
const damageResponsibleNameGroup = document.getElementById('damageResponsibleNameGroup');
const responsibleSearchInput = document.getElementById('responsibleSearchInput');
const responsibleList = document.getElementById('responsibleList');
const responsibleDialog = document.getElementById('responsibleDialog');
const responsibleForm = document.getElementById('responsibleForm');
const responsibleFormMessage = document.getElementById('responsibleFormMessage');
const responsibleTypeSelect = document.getElementById('responsibleType');
const responsibleNameInput = document.getElementById('responsibleName');
const damageTruckFilter = document.getElementById('damageTruckFilter');
const damageRecordImagesInput = document.getElementById('damageRecordImages');
const damageRecordImagePreviews = document.getElementById('damageRecordImagePreviews');
const damageRecordFormMessage = document.getElementById('damageRecordFormMessage');
const damageHistorySearch = document.getElementById('damageHistorySearch');
const supportsDialog = typeof HTMLDialogElement !== 'undefined';

const weeklyReportForm = document.getElementById('weeklyReportForm');
const weeklyReportList = document.getElementById('weeklyReportList');
const movementWeekList = document.getElementById('movementWeekList');
const movementWeekLabel = document.getElementById('movementWeekLabel');
const reportTruckSelect = document.getElementById('reportTruck');
const reportRangeType = document.getElementById('reportRangeType');
const reportStart = document.getElementById('reportStart');
const reportEnd = document.getElementById('reportEnd');
const reportSummary = document.getElementById('reportSummary');
const generatedReport = document.getElementById('generatedReport');
const exportReportBtn = document.getElementById('exportReportBtn');
const themeToggle = document.getElementById('themeToggle');
const recordDetailDialog = document.getElementById('recordDetailDialog');
const recordDetailContent = document.getElementById('recordDetailContent');
const lightboxDialog = document.getElementById('lightboxDialog');
const lightboxImage = document.getElementById('lightboxImage');
const closeLightboxBtn = document.getElementById('closeLightboxBtn');
const driverList = document.getElementById('driverList');
const driverSearchInput = document.getElementById('driverSearchInput');
const driverDialog = document.getElementById('driverDialog');
const driverForm = document.getElementById('driverForm');
const driverDocumentPreviews = document.getElementById('driverDocumentPreviews');
const driverFormMessage = document.getElementById('driverFormMessage');
const driverIdPhotoInput = document.getElementById('driverIdPhoto');
const driverLicensePhotoInput = document.getElementById('driverLicensePhoto');
let driverPreviewRenderId = 0;
const truckList = document.getElementById('truckList');
const truckSearchInput = document.getElementById('truckSearchInput');
const truckDialog = document.getElementById('truckDialog');
const truckForm = document.getElementById('truckForm');
const truckFormMessage = document.getElementById('truckFormMessage');
const truckPhotoInput = document.getElementById('truckPhoto');
const truckPhotoPreview = document.getElementById('truckPhotoPreview');
const routeSearchInput = document.getElementById('routeSearchInput');
const routeForm = document.getElementById('routeForm');
const routeNameInput = document.getElementById('routeName');
const originalRouteNameInput = document.getElementById('originalRouteName');
const routeFormMessage = document.getElementById('routeFormMessage');
const routeList = document.getElementById('routeList');
const saveRouteBtn = document.getElementById('saveRouteBtn');
const cancelRouteEditBtn = document.getElementById('cancelRouteEdit');
const exportDataBtn = document.getElementById('exportDataBtn');
const importDataBtn = document.getElementById('importDataBtn');
const importDataInput = document.getElementById('importDataInput');
const dataStatus = document.getElementById('dataStatus');
const movementTruckSelect = document.getElementById('truck');
const movementDriverSelect = document.getElementById('driver');
const destinationSelect = document.getElementById('destination');
const customDestinationInput = document.getElementById('customDestination');
const customDestinationGroup = document.getElementById('customDestinationGroup');
const viewPanels = document.querySelectorAll('.view-panel');
const viewButtons = document.querySelectorAll('[data-view-target]');

function showView(viewName) {
    viewPanels.forEach(panel => {
        panel.hidden = panel.dataset.view !== viewName;
    });
    viewButtons.forEach(button => {
        const isActive = button.dataset.viewTarget === viewName;
        button.classList.toggle('is-active', isActive);
        if (isActive) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
    });
}

function syncDamageResponsibleFields() {
    const type = damageResponsibleSelect.value;
    const isDriver = type === 'driver';
    const isNamedPerson = type === 'plant' || type === 'other';
    damageDriverGroup.hidden = !isDriver;
    damageResponsibleNameGroup.hidden = !isNamedPerson;
    damageDriverSelect.required = isDriver;
    damageResponsibleNameInput.required = isNamedPerson;

    damageResponsibleNameInput.replaceChildren(
        new Option('Selecciona una persona', '', true, !isNamedPerson)
    );
    if (isNamedPerson) {
        responsiblePersons
            .filter(person => person.type === type)
            .sort((first, second) => first.name.localeCompare(second.name, 'es'))
            .forEach(person => {
                damageResponsibleNameInput.add(new Option(person.name, String(person.id)));
            });
    }

    syncDamageDriverOptions();
}

function getResponsibleLabel(incident) {
    if (!incident.responsibleType) return 'Responsable no registrado';
    if (incident.responsibleType === 'driver') {
        return `Chofer: ${incident.responsibleName || 'Sin nombre'}`;
    }
    if (incident.responsibleType === 'plant') {
        return `Personal de planta: ${incident.responsibleName || 'Sin nombre'}`;
    }
    return `Otra persona: ${incident.responsibleName || 'Sin nombre'}`;
}

viewButtons.forEach(button => {
    button.addEventListener('click', () => showView(button.dataset.viewTarget));
});

function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 7);

        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains(DRIVER_STORE_NAME)) {
                db.createObjectStore(DRIVER_STORE_NAME, { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains(TRUCK_STORE_NAME)) {
                db.createObjectStore(TRUCK_STORE_NAME, { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains(DAMAGE_STORE_NAME)) {
                db.createObjectStore(DAMAGE_STORE_NAME, { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains(ROUTE_STORE_NAME)) {
                db.createObjectStore(ROUTE_STORE_NAME, { keyPath: 'name' });
            }
            if (!db.objectStoreNames.contains(PERSONNEL_STORE_NAME)) {
                db.createObjectStore(PERSONNEL_STORE_NAME, { keyPath: 'id' });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function loadRoutesFromDB() {
    if (!('indexedDB' in window)) {
        try {
            const saved = JSON.parse(localStorage.getItem('salvaMarRoutes') || '[]');
            if (localStorage.getItem('salvaMarRoutesInitialized') === 'true') return saved;
            const merged = [...new Map(
                [...DEFAULT_DESTINATIONS.map(name => ({ name })), ...saved]
                    .map(route => [route.name.toLocaleLowerCase(), route])
            ).values()];
            localStorage.setItem('salvaMarRoutes', JSON.stringify(merged));
            localStorage.setItem('salvaMarRoutesInitialized', 'true');
            return merged;
        } catch {
            return [];
        }
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(ROUTE_STORE_NAME, 'readonly');
        const request = tx.objectStore(ROUTE_STORE_NAME).getAll();
        request.onsuccess = async () => {
            const records = request.result || [];
            const initialized = records.some(route => route.name === ROUTE_INIT_MARKER);
            const savedRoutes = records.filter(route => route.name !== ROUTE_INIT_MARKER);
            if (initialized) {
                db.close();
                resolve(savedRoutes);
                return;
            }

            const routeMap = new Map(
                savedRoutes.map(route => [route.name.toLocaleLowerCase(), route])
            );
            DEFAULT_DESTINATIONS.forEach(name => {
                const key = name.toLocaleLowerCase();
                if (!routeMap.has(key)) routeMap.set(key, { name });
            });
            routeMap.set(ROUTE_INIT_MARKER, { name: ROUTE_INIT_MARKER });

            const writeTx = db.transaction(ROUTE_STORE_NAME, 'readwrite');
            routeMap.forEach(route => writeTx.objectStore(ROUTE_STORE_NAME).put(route));
            writeTx.oncomplete = () => {
                db.close();
                resolve([...routeMap.values()].filter(route => route.name !== ROUTE_INIT_MARKER));
            };
            writeTx.onerror = () => {
                db.close();
                reject(writeTx.error);
            };
        };
        request.onerror = () => {
            db.close();
            reject(request.error);
        };
    });
}

async function saveRouteToDB(route) {
    if (!('indexedDB' in window)) {
        const saved = JSON.parse(localStorage.getItem('salvaMarRoutes') || '[]');
        if (!saved.some(item => item.name.toLocaleLowerCase() === route.name.toLocaleLowerCase())) {
            saved.push(route);
            localStorage.setItem('salvaMarRoutes', JSON.stringify(saved));
        }
        queueSupabasePush();
        return;
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(ROUTE_STORE_NAME, 'readwrite');
        tx.objectStore(ROUTE_STORE_NAME).put(route);
        tx.oncomplete = () => {
            db.close();
            queueSupabasePush();
            resolve();
        };
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
        tx.onabort = () => {
            db.close();
            reject(tx.error || new Error('No se pudo guardar la ruta.'));
        };
    });
}

async function updateRouteInDB(oldName, newName) {
    if (!('indexedDB' in window)) {
        const saved = JSON.parse(localStorage.getItem('salvaMarRoutes') || '[]');
        const updated = saved.filter(route =>
            route.name.toLocaleLowerCase() !== oldName.toLocaleLowerCase()
        );
        updated.push({ name: newName });
        localStorage.setItem('salvaMarRoutes', JSON.stringify(updated));
        queueSupabasePush();
        return;
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(ROUTE_STORE_NAME, 'readwrite');
        const store = tx.objectStore(ROUTE_STORE_NAME);
        store.delete(oldName);
        store.put({ name: newName });
        tx.oncomplete = () => {
            db.close();
            queueSupabasePush();
            resolve();
        };
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
        tx.onabort = () => {
            db.close();
            reject(tx.error || new Error('No se pudo editar la ruta.'));
        };
    });
}

async function deleteRouteFromDB(name) {
    if (!('indexedDB' in window)) {
        const saved = JSON.parse(localStorage.getItem('salvaMarRoutes') || '[]');
        localStorage.setItem('salvaMarRoutes', JSON.stringify(
            saved.filter(route => route.name.toLocaleLowerCase() !== name.toLocaleLowerCase())
        ));
        queueSupabasePush();
        return;
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(ROUTE_STORE_NAME, 'readwrite');
        tx.objectStore(ROUTE_STORE_NAME).delete(name);
        tx.oncomplete = () => {
            db.close();
            queueSupabasePush();
            resolve();
        };
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
        tx.onabort = () => {
            db.close();
            reject(tx.error || new Error('No se pudo eliminar la ruta.'));
        };
    });
}

async function saveRecordsToDB(list) {
    if (!('indexedDB' in window)) {
        try {
            localStorage.setItem('salvaMarRecords', JSON.stringify(list));
            queueSupabasePush();
            return true;
        } catch {
            return false;
        }
    }

    try {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            const store = tx.objectStore(STORE_NAME);

            store.clear();
            list.forEach(item => store.put(item));

            tx.oncomplete = () => {
                db.close();
                queueSupabasePush();
                resolve(true);
            };
            tx.onerror = () => {
                db.close();
                reject(tx.error);
            };
            tx.onabort = () => {
                db.close();
                reject(tx.error || new Error('No se pudo guardar el historial.'));
            };
        });
    } catch (error) {
        console.error('Error guardando registros:', error);
        return false;
    }
}

async function loadRecordsFromDB() {
    if (!('indexedDB' in window)) {
        try {
            const saved = localStorage.getItem('salvaMarRecords');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    }

    try {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const store = tx.objectStore(STORE_NAME);
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result || []);
            request.onerror = () => {
                db.close();
                reject(request.error);
            };
            tx.oncomplete = () => db.close();
            tx.onerror = () => {
                db.close();
                reject(tx.error);
            };
        });
    } catch (error) {
        console.error('Error cargando registros:', error);
        return [];
    }
}

async function loadDamageRecordsFromDB() {
    if (!('indexedDB' in window)) {
        const saved = localStorage.getItem('salvaMarDamages');
        return saved ? JSON.parse(saved) : [];
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(DAMAGE_STORE_NAME, 'readonly');
        const request = tx.objectStore(DAMAGE_STORE_NAME).getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
        tx.oncomplete = () => db.close();
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
    });
}

async function saveDamageRecordToDB(damageRecord) {
    if (!('indexedDB' in window)) {
        const saved = JSON.parse(localStorage.getItem('salvaMarDamages') || '[]');
        const index = saved.findIndex(item => item.id === damageRecord.id);
        if (index >= 0) saved[index] = damageRecord;
        else saved.unshift(damageRecord);
        localStorage.setItem('salvaMarDamages', JSON.stringify(saved));
        queueSupabasePush();
        return;
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(DAMAGE_STORE_NAME, 'readwrite');
        tx.objectStore(DAMAGE_STORE_NAME).put(damageRecord);
        tx.oncomplete = () => {
            db.close();
            queueSupabasePush();
            resolve();
        };
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
        tx.onabort = () => {
            db.close();
            reject(tx.error || new Error('No se pudo guardar el incidente.'));
        };
    });
}

async function deleteDamageRecordFromDB(id) {
    if (!('indexedDB' in window)) {
        const saved = JSON.parse(localStorage.getItem('salvaMarDamages') || '[]');
        localStorage.setItem('salvaMarDamages', JSON.stringify(
            saved.filter(item => item.id !== id)
        ));
        queueSupabasePush();
        return;
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(DAMAGE_STORE_NAME, 'readwrite');
        tx.objectStore(DAMAGE_STORE_NAME).delete(id);
        tx.oncomplete = () => {
            db.close();
            queueSupabasePush();
            resolve();
        };
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
        tx.onabort = () => {
            db.close();
            reject(tx.error || new Error('No se pudo eliminar el incidente.'));
        };
    });
}

async function syncDamageFromMovement(record) {
    const description = [record.condition, record.entryCondition]
        .filter((value, index, values) => value && value.trim() && values.indexOf(value) === index)
        .join(' · ');
    const images = getDamageImagesForRecord(record);
    const existing = damageRecords.find(item => item.sourceMovementId === record.id);
    const hasIncident = hasDamage(description) || images.length > 0;

    if (!hasIncident) {
        if (existing) {
            await deleteDamageRecordFromDB(existing.id);
            damageRecords = damageRecords.filter(item => item.id !== existing.id);
        }
        return;
    }

    let id = existing?.id;
    if (!id) {
        id = Date.now();
        while (damageRecords.some(item => item.id === id)) id += 1;
    }

    const damageRecord = {
        ...(existing || {}),
        id,
        truckId: record.truckId,
        truck: record.truck,
        date: record.entryDate || record.date,
        location: record.destination || '',
        zone: existing?.zone || 'Zona no especificada',
        responsible: 'Responsable no registrado',
        status: existing?.status || 'pending',
        responsibleType: record.driverId ? 'driver' : '',
        responsibleName: record.driver || '',
        responsibleDriverId: record.driverId || null,
        responsiblePersonId: null,
        description: description || 'Incidente con imágenes adjuntas.',
        images,
        updates: existing?.updates || [],
        sourceMovementId: record.id,
        updatedAt: Date.now()
    };

    await saveDamageRecordToDB(damageRecord);
    damageRecords = damageRecords.some(item => item.id === id)
        ? damageRecords.map(item => item.id === id ? damageRecord : item)
        : [damageRecord, ...damageRecords];
}

async function loadDriversFromDB() {
    if (!('indexedDB' in window)) {
        try {
            const saved = localStorage.getItem('salvaMarDrivers');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error cargando choferes:', error);
            return [];
        }
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(DRIVER_STORE_NAME, 'readonly');
        const request = tx.objectStore(DRIVER_STORE_NAME).getAll();

        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
        tx.oncomplete = () => db.close();
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
    });
}

async function saveDriverToDB(driver) {
    if (!('indexedDB' in window)) {
        const saved = JSON.parse(localStorage.getItem('salvaMarDrivers') || '[]');
        const index = saved.findIndex(item => item.id === driver.id);
        if (index >= 0) saved[index] = driver;
        else saved.push(driver);
        localStorage.setItem('salvaMarDrivers', JSON.stringify(saved));
        queueSupabasePush();
        return;
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(DRIVER_STORE_NAME, 'readwrite');
        tx.objectStore(DRIVER_STORE_NAME).put(driver);
        tx.oncomplete = () => {
            db.close();
            queueSupabasePush();
            resolve();
        };
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
        tx.onabort = () => {
            db.close();
            reject(tx.error || new Error('No se pudo guardar el chofer.'));
        };
    });
}

async function loadResponsiblePersonsFromDB() {
    if (!('indexedDB' in window)) {
        try {
            return JSON.parse(localStorage.getItem('salvaMarResponsibles') || '[]');
        } catch (error) {
            console.error('Error cargando responsables:', error);
            return [];
        }
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(PERSONNEL_STORE_NAME, 'readonly');
        const request = tx.objectStore(PERSONNEL_STORE_NAME).getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
        tx.oncomplete = () => db.close();
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
    });
}

async function saveResponsiblePersonToDB(person) {
    if (!('indexedDB' in window)) {
        const saved = JSON.parse(localStorage.getItem('salvaMarResponsibles') || '[]');
        const index = saved.findIndex(item => item.id === person.id);
        if (index >= 0) saved[index] = person;
        else saved.push(person);
        localStorage.setItem('salvaMarResponsibles', JSON.stringify(saved));
        queueSupabasePush();
        return;
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(PERSONNEL_STORE_NAME, 'readwrite');
        tx.objectStore(PERSONNEL_STORE_NAME).put(person);
        tx.oncomplete = () => {
            db.close();
            queueSupabasePush();
            resolve();
        };
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
        tx.onabort = () => {
            db.close();
            reject(tx.error || new Error('No se pudo guardar la persona.'));
        };
    });
}

async function deleteResponsiblePersonFromDB(id) {
    if (!('indexedDB' in window)) {
        const saved = JSON.parse(localStorage.getItem('salvaMarResponsibles') || '[]');
        localStorage.setItem('salvaMarResponsibles', JSON.stringify(
            saved.filter(item => item.id !== id)
        ));
        queueSupabasePush();
        return;
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(PERSONNEL_STORE_NAME, 'readwrite');
        tx.objectStore(PERSONNEL_STORE_NAME).delete(id);
        tx.oncomplete = () => {
            db.close();
            queueSupabasePush();
            resolve();
        };
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
        tx.onabort = () => {
            db.close();
            reject(tx.error || new Error('No se pudo eliminar la persona.'));
        };
    });
}

async function loadTrucksFromDB() {
    if (!('indexedDB' in window)) {
        try {
            return JSON.parse(localStorage.getItem('salvaMarTrucks') || '[]');
        } catch (error) {
            console.error('Error cargando camiones:', error);
            return [];
        }
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(TRUCK_STORE_NAME, 'readonly');
        const request = tx.objectStore(TRUCK_STORE_NAME).getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
        tx.oncomplete = () => db.close();
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
    });
}

async function saveTruckToDB(truck) {
    if (!('indexedDB' in window)) {
        const saved = JSON.parse(localStorage.getItem('salvaMarTrucks') || '[]');
        const index = saved.findIndex(item => item.id === truck.id);
        if (index >= 0) saved[index] = truck;
        else saved.push(truck);
        localStorage.setItem('salvaMarTrucks', JSON.stringify(saved));
        queueSupabasePush();
        return;
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(TRUCK_STORE_NAME, 'readwrite');
        tx.objectStore(TRUCK_STORE_NAME).put(truck);
        tx.oncomplete = () => {
            db.close();
            queueSupabasePush();
            resolve();
        };
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
        tx.onabort = () => {
            db.close();
            reject(tx.error || new Error('No se pudo guardar el camión.'));
        };
    });
}

function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result || '');
        reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
        reader.readAsDataURL(file);
    });
}

function getLocalDateTimeValue(date = new Date()) {
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

damageHistorySearch.addEventListener('input', renderDamageHistory);
damageTruckFilter.addEventListener('change', renderDamageHistory);
damageResponsibleSelect.addEventListener('change', syncDamageResponsibleFields);
damageRecordForm.addEventListener('input', () => {
    damageRecordFormMessage.hidden = true;
    damageRecordFormMessage.textContent = '';
});
damageRecordImagesInput.addEventListener('change', async () => {
    const renderId = ++damageImagePreviewRenderId;
    damageRecordImagePreviews.replaceChildren();
    damageRecordFormMessage.hidden = true;
    damageRecordFormMessage.textContent = '';

    for (const file of Array.from(damageRecordImagesInput.files || [])) {
        if (file.size > 8 * 1024 * 1024) {
            damageRecordFormMessage.textContent = 'Cada imagen debe pesar menos de 8 MB.';
            damageRecordFormMessage.hidden = false;
            continue;
        }

        try {
            const imageUrl = await readFileAsDataURL(file);
            if (renderId !== damageImagePreviewRenderId) return;
            const image = document.createElement('img');
            image.src = imageUrl;
            image.alt = `Vista previa: ${file.name}`;
            image.addEventListener('click', () => openLightbox(imageUrl, image.alt));
            damageRecordImagePreviews.appendChild(image);
        } catch (error) {
            console.error('No se pudo mostrar la vista previa de la imagen del daño.', error);
            damageRecordFormMessage.textContent = 'No se pudo leer una de las imágenes seleccionadas.';
            damageRecordFormMessage.hidden = false;
        }
    }
});
damageRecordForm.addEventListener('reset', () => {
    setTimeout(() => {
        damageRecordTruckSelect.value = '';
        document.getElementById('damageRecordDate').value = getLocalDateTimeValue();
        document.getElementById('damageRecordStatus').value = 'pending';
        damageResponsibleSelect.value = '';
        syncDamageResponsibleFields();
        damageRecordImagePreviews.replaceChildren();
        damageRecordFormMessage.hidden = true;
        damageRecordFormMessage.textContent = '';
    }, 0);
});
damageRecordForm.addEventListener('submit', async event => {
    event.preventDefault();
    damageRecordFormMessage.hidden = true;
    damageRecordFormMessage.textContent = '';

    const data = new FormData(damageRecordForm);
    const truck = trucks.find(item => String(item.id) === data.get('truckId')?.toString());
    const files = Array.from(damageRecordImagesInput.files || []);
    if (!truck) {
        damageRecordFormMessage.textContent = 'Selecciona un camión registrado antes de guardar el incidente.';
        damageRecordFormMessage.hidden = false;
        return;
    }
    if (files.some(file => file.size > 8 * 1024 * 1024)) {
        damageRecordFormMessage.textContent = 'Cada imagen debe pesar menos de 8 MB.';
        damageRecordFormMessage.hidden = false;
        return;
    }
    const date = new Date(data.get('date').toString()).getTime();
    const description = data.get('description').toString().trim();
    const zone = data.get('zone').toString().trim();
    const responsibleType = data.get('responsibleType').toString();
    const driverId = data.get('driverId')?.toString();
    const responsibleId = data.get('responsibleId')?.toString();
    const responsiblePerson = responsiblePersons.find(item => String(item.id) === responsibleId);
    const responsibleDriver = drivers.find(item => String(item.id) === driverId);
    if (!responsibleType) {
        damageRecordFormMessage.textContent = 'Selecciona quién provocó el daño.';
        damageRecordFormMessage.hidden = false;
        return;
    }
    if (responsibleType === 'driver' && !responsibleDriver) {
        damageRecordFormMessage.textContent = 'Selecciona el chofer responsable.';
        damageRecordFormMessage.hidden = false;
        return;
    }
    if ((responsibleType === 'plant' || responsibleType === 'other') && !responsiblePerson) {
        damageRecordFormMessage.textContent = 'Selecciona la persona responsable.';
        damageRecordFormMessage.hidden = false;
        return;
    }
    if (!Number.isFinite(date) || !description || !zone) {
        damageRecordFormMessage.textContent = 'Ingresa una fecha válida, la zona exacta y describe el incidente.';
        damageRecordFormMessage.hidden = false;
        return;
    }

    try {
        const images = [];
        for (const file of files) {
            const imageUrl = await readFileAsDataURL(file);
            if (imageUrl) images.push(imageUrl);
        }

        let id = Date.now();
        while (damageRecords.some(record => record.id === id)) id += 1;
        const damageRecord = {
            id,
            truckId: truck.id,
            truck: getTruckLabel(truck),
            date,
            location: data.get('location').toString().trim(),
            zone,
            responsible: 'Responsable no registrado',
            status: data.get('status').toString(),
            responsibleType,
            responsibleName: responsibleType === 'driver'
                ? responsibleDriver.fullName
                : responsiblePerson.name,
            responsibleDriverId: responsibleType === 'driver' ? responsibleDriver.id : null,
            responsiblePersonId: responsibleType === 'driver' ? null : responsiblePerson.id,
            description,
            images,
            updates: []
        };

        await saveDamageRecordToDB(damageRecord);
        damageRecords.unshift(damageRecord);
        damageRecordForm.reset();
        render();
    } catch (error) {
        console.error('Error guardando el daño o incidente:', error);
        damageRecordFormMessage.textContent = 'No se pudo guardar el incidente. Verifica el espacio disponible e inténtalo de nuevo.';
        damageRecordFormMessage.hidden = false;
    }
});

const hasDamage = (text) =>
    /(dañ|golpe|raspad|ray|raj|grieta|incidente|aver[ií]a|desgaste)/i.test(text) &&
    !/sin novedades/i.test(text);

function formatDate(timestamp) {
    if (!timestamp) return 'Sin fecha';

    return new Intl.DateTimeFormat('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(new Date(timestamp));
}

function toDateTimeLocalValue(timestamp) {
    const date = new Date(timestamp);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function getImagesForRecord(record) {
    return [...new Set([
        ...getVehicleConditionImages(record),
        ...getDamageImagesForRecord(record)
    ])];
}

function getVehicleConditionImages(record) {
    return Array.isArray(record.vehicleConditionImages) ? [...record.vehicleConditionImages] : [];
}

function getDamageImagesForRecord(record) {
    const list = Array.isArray(record.damageImages) ? [...record.damageImages] : [];
    const legacyImages = Array.isArray(record.images) ? record.images : [];
    const legacyImage = record.image || '';
    return [...new Set([...list, ...legacyImages, ...(legacyImage ? [legacyImage] : [])])];
}

vehicleConditionImagesInput.addEventListener('change', () => {
    renderMovementImagePreviews(
        vehicleConditionImagesInput,
        vehicleConditionImagePreviews,
        'estado del vehículo'
    );
});
damageImagesInput.addEventListener('change', () => {
    renderMovementImagePreviews(damageImagesInput, damageImagePreviews, 'daños');
});

async function renderMovementImagePreviews(input, container, categoryLabel) {
    container.replaceChildren();
    movementImageMessage.hidden = true;
    movementImageMessage.textContent = '';

    for (const file of Array.from(input.files || [])) {
        if (file.size > 8 * 1024 * 1024) {
            movementImageMessage.textContent = `Cada foto de ${categoryLabel} debe pesar menos de 8 MB.`;
            movementImageMessage.hidden = false;
            continue;
        }

        try {
            const imageUrl = await readFileAsDataURL(file);
            const image = document.createElement('img');
            image.src = imageUrl;
            image.alt = `Vista previa: ${file.name}`;
            image.addEventListener('click', () => openLightbox(imageUrl, image.alt));
            container.appendChild(image);
        } catch (error) {
            console.error(`No se pudo mostrar una foto de ${categoryLabel}.`, error);
            movementImageMessage.textContent = 'No se pudo leer una de las fotos seleccionadas.';
            movementImageMessage.hidden = false;
        }
    }
}

function openLightbox(src, alt = 'Imagen ampliada') {
    if (!src) return;

    lightboxImage.src = src;
    lightboxImage.alt = alt;

    if (lightboxDialog && supportsDialog && typeof lightboxDialog.showModal === 'function') {
        lightboxDialog.showModal();
    } else if (lightboxDialog) {
        lightboxDialog.setAttribute('open', 'open');
    }
}

function closeLightbox() {
    if (lightboxDialog && supportsDialog && lightboxDialog instanceof HTMLDialogElement && lightboxDialog.open) {
        lightboxDialog.close();
    } else if (lightboxDialog) {
        lightboxDialog.removeAttribute('open');
    }

    lightboxImage.src = '';
}

function getDamageStatusLabel(status) {
    return {
        pending: 'Pendiente de reparación',
        repaired: 'Reparado',
        'not-repaired': 'No reparado',
        'new-hit': 'Nuevo golpe en la misma zona'
    }[status] || 'Pendiente de reparación';
}

function createDamageUpdateForm(incident) {
    const form = document.createElement('form');
    form.className = 'damage-update-form';

    const statusLabel = document.createElement('label');
    statusLabel.textContent = 'Estado / tipo de actualización';
    const status = document.createElement('select');
    status.required = true;
    [
        ['pending', 'Pendiente de reparación'],
        ['repaired', 'Reparado'],
        ['not-repaired', 'No reparado'],
        ['new-hit', 'Nuevo golpe en la misma zona']
    ].forEach(([value, label]) => status.add(new Option(label, value)));
    status.value = incident.status || 'pending';
    statusLabel.appendChild(status);

    const dateLabel = document.createElement('label');
    dateLabel.textContent = 'Fecha y hora';
    const date = document.createElement('input');
    date.type = 'datetime-local';
    date.required = true;
    date.value = getLocalDateTimeValue();
    dateLabel.appendChild(date);

    const descriptionLabel = document.createElement('label');
    descriptionLabel.textContent = 'Detalle de la actualización';
    const description = document.createElement('textarea');
    description.rows = 2;
    description.maxLength = 1000;
    description.required = true;
    description.placeholder = 'Ej.: Se reparó la zona / se volvió a golpear en el mismo lugar';
    descriptionLabel.appendChild(description);

    const imageLabel = document.createElement('label');
    imageLabel.textContent = 'Fotos nuevas (opcional)';
    const images = document.createElement('input');
    images.type = 'file';
    images.accept = 'image/*';
    images.setAttribute('capture', 'environment');
    images.multiple = true;
    imageLabel.appendChild(images);

    const message = document.createElement('p');
    message.className = 'form-message';
    message.hidden = true;

    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'btn-primary';
    submit.textContent = 'Guardar actualización';

    form.append(statusLabel, dateLabel, descriptionLabel, imageLabel, message, submit);
    form.addEventListener('submit', async event => {
        event.preventDefault();
        message.hidden = true;
        message.textContent = '';

        const timestamp = new Date(date.value).getTime();
        const detail = description.value.trim();
        const files = Array.from(images.files || []);
        if (!Number.isFinite(timestamp) || !detail) {
            message.textContent = 'Ingresa una fecha válida y el detalle de la actualización.';
            message.hidden = false;
            return;
        }
        if (files.some(file => file.size > 8 * 1024 * 1024)) {
            message.textContent = 'Cada imagen debe pesar menos de 8 MB.';
            message.hidden = false;
            return;
        }

        try {
            const updateImages = [];
            for (const file of files) {
                const imageUrl = await readFileAsDataURL(file);
                if (imageUrl) updateImages.push(imageUrl);
            }

            let updateId = Date.now();
            while ((incident.updates || []).some(update => update.id === updateId)) updateId += 1;
            const update = {
                id: updateId,
                date: timestamp,
                status: status.value,
                description: detail,
                images: updateImages
            };
            const updatedIncident = {
                ...incident,
                status: status.value,
                updatedAt: timestamp,
                updates: [...(incident.updates || []), update]
            };

            await saveDamageRecordToDB(updatedIncident);
            const index = damageRecords.findIndex(record => record.id === incident.id);
            if (index >= 0) damageRecords[index] = updatedIncident;
            renderDamageHistory();
        } catch (error) {
            console.error('Error guardando la actualización del daño:', error);
            message.textContent = 'No se pudo guardar la actualización. Inténtalo de nuevo.';
            message.hidden = false;
        }
    });

    return form;
}

if (closeLightboxBtn) {
    closeLightboxBtn.addEventListener('click', closeLightbox);
}

if (lightboxDialog) {
    lightboxDialog.addEventListener('click', (event) => {
        if (event.target === lightboxDialog) closeLightbox();
    });
}

function renderDamageHistory() {
    const query = damageHistorySearch.value.trim().toLocaleLowerCase();
    const truckFilter = damageTruckFilter.value;
    const manualIncidents = damageRecords.map(incident => ({
        id: incident.sourceMovementId || incident.id,
        truckId: incident.truckId,
        truck: incident.truck,
        date: incident.date,
        description: incident.description,
        zone: incident.zone || incident.location || 'Zona sin especificar',
        status: incident.status || 'pending',
        responsible: getResponsibleLabel(incident),
        updates: incident.updates || [],
        meta: incident.location ? `Lugar: ${incident.location}` : 'Registro manual',
        images: incident.images || [],
        type: incident.sourceMovementId ? 'movement' : 'manual'
    }));
    const movementIncidents = records
        .map(record => {
            const description = [record.condition, record.entryCondition]
                .filter((value, index, values) => value && values.indexOf(value) === index)
                .join(' · ');
            const images = getDamageImagesForRecord(record);
            if (!hasDamage(record.condition) && !hasDamage(record.entryCondition) && !images.length) return null;
            if (damageRecords.some(item => item.sourceMovementId === record.id)) return null;
            return {
                id: record.id,
                truckId: record.truckId,
                truck: record.truck,
                date: record.entryDate || record.date,
                description: description || 'Incidente con imágenes adjuntas.',
                zone: 'Zona no especificada',
                status: 'pending',
                updates: [],
                meta: [record.driver, record.destination].filter(Boolean).join(' · ') || 'Movimiento de flota',
                images,
                type: 'movement'
            };
        })
        .filter(Boolean);
    const incidents = [...manualIncidents, ...movementIncidents]
        .filter(incident => !truckFilter || String(incident.truckId) === truckFilter)
        .filter(incident => [
            incident.truck,
            incident.description,
            incident.zone,
            incident.responsible,
            getDamageStatusLabel(incident.status),
            incident.meta,
            formatDate(incident.date)
        ].join(' ').toLocaleLowerCase().includes(query))
        .sort((first, second) => Number(second.date) - Number(first.date));

    damageHistory.replaceChildren();
    if (!incidents.length) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.textContent = query
            ? 'No hay daños o incidentes que coincidan con la búsqueda.'
            : 'No hay daños o incidentes registrados aún.';
        damageHistory.appendChild(emptyState);
        return;
    }

    incidents.forEach(incident => {
        const item = document.createElement('article');
        item.className = 'damage-item';
        item.dataset.damageType = incident.type;
        if (incident.type === 'movement') item.dataset.recordId = incident.id;

        const heading = document.createElement('div');
        heading.className = 'damage-item__heading';
        const truckName = document.createElement('strong');
        truckName.textContent = incident.truck || 'Camión sin identificar';
        const date = document.createElement('span');
        date.textContent = formatDate(incident.date);
        heading.append(truckName, date);

        const meta = document.createElement('div');
        meta.className = 'damage-meta';
        meta.textContent = `${incident.meta} · ${incident.type === 'manual' ? 'Registro de daños' : 'Movimiento'}`;

        const zone = document.createElement('div');
        zone.className = 'damage-zone';
        const zoneStrong = document.createElement('strong');
        zoneStrong.textContent = 'Zona: ';
        zone.append(zoneStrong, document.createTextNode(incident.zone));

        const responsible = document.createElement('div');
        responsible.className = 'damage-responsible';
        const responsibleStrong = document.createElement('strong');
        responsibleStrong.textContent = 'Responsable: ';
        responsible.append(responsibleStrong, document.createTextNode(incident.responsible));

        const status = document.createElement('span');
        status.className = `damage-status damage-status--${incident.status}`;
        status.textContent = getDamageStatusLabel(incident.status);

        const description = document.createElement('div');
        description.className = 'damage-text';
        description.textContent = incident.description;

        item.append(heading, meta, zone, responsible, status, description);
        if (incident.images.length) {
            const gallery = document.createElement('div');
            gallery.className = 'damage-gallery';
            incident.images.forEach((src, index) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'image-preview-button';
                button.setAttribute('aria-label', `Ampliar imagen ${index + 1} de ${incident.truck}`);
                const image = document.createElement('img');
                image.src = src;
                image.alt = `Imagen ${index + 1} del incidente de ${incident.truck}`;
                button.appendChild(image);
                button.addEventListener('click', event => {
                    event.stopPropagation();
                    openLightbox(src, image.alt);
                });
                gallery.appendChild(button);
            });
            item.appendChild(gallery);
        }

        if (incident.type === 'manual') {
            const originalIncident = damageRecords.find(record => record.id === incident.id);
            if (originalIncident) {
                const updateHeading = document.createElement('h4');
                updateHeading.className = 'damage-update-heading';
                updateHeading.textContent = 'Actualizaciones';
                item.appendChild(updateHeading);

                if (incident.updates.length) {
                    const timeline = document.createElement('div');
                    timeline.className = 'damage-update-timeline';
                    incident.updates
                        .slice()
                        .sort((first, second) => Number(second.date) - Number(first.date))
                        .forEach(update => {
                            const entry = document.createElement('div');
                            entry.className = 'damage-update-entry';
                            const updateStatus = document.createElement('strong');
                            updateStatus.textContent = getDamageStatusLabel(update.status);
                            const updateDate = document.createElement('span');
                            updateDate.textContent = formatDate(update.date);
                            const updateDescription = document.createElement('p');
                            updateDescription.textContent = update.description;
                            entry.append(updateStatus, updateDate, updateDescription);
                            if (update.images?.length) {
                                const updateGallery = document.createElement('div');
                                updateGallery.className = 'damage-gallery damage-gallery--small';
                                update.images.forEach((src, index) => {
                                    const button = document.createElement('button');
                                    button.type = 'button';
                                    button.className = 'image-preview-button';
                                    button.setAttribute('aria-label', `Ampliar imagen ${index + 1} de la actualización`);
                                    const image = document.createElement('img');
                                    image.src = src;
                                    image.alt = `Imagen ${index + 1} de la actualización`;
                                    button.appendChild(image);
                                    button.addEventListener('click', event => {
                                        event.stopPropagation();
                                        openLightbox(src, image.alt);
                                    });
                                    updateGallery.appendChild(button);
                                });
                                entry.appendChild(updateGallery);
                            }
                            timeline.appendChild(entry);
                        });
                    item.appendChild(timeline);
                } else {
                    const noUpdates = document.createElement('p');
                    noUpdates.className = 'damage-update-empty';
                    noUpdates.textContent = 'Sin actualizaciones.';
                    item.appendChild(noUpdates);
                }

                item.appendChild(createDamageUpdateForm(originalIncident));
            }
        }

        damageHistory.appendChild(item);
    });
}

function renderDrivers() {
    const query = driverSearchInput.value.trim().toLowerCase();
    const filteredDrivers = drivers.filter(driver =>
        `${driver.fullName} ${driver.cedula} ${driver.licenseNumber}`.toLowerCase().includes(query)
    );

    driverList.replaceChildren();

    if (!filteredDrivers.length) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.textContent = query
            ? 'No hay choferes que coincidan con la búsqueda.'
            : 'Aún no hay choferes registrados.';
        driverList.appendChild(emptyState);
    }

    function getResponsibleTypeLabel(type) {
        return type === 'plant' ? 'Personal de planta' : 'Otro';
    }

    function showResponsibleFormMessage(message) {
        responsibleFormMessage.textContent = message;
        responsibleFormMessage.hidden = !message;
    }

    function closeResponsibleDialog() {
        if (responsibleDialog && supportsDialog && responsibleDialog instanceof HTMLDialogElement && responsibleDialog.open) {
            responsibleDialog.close();
        } else if (responsibleDialog) {
            responsibleDialog.removeAttribute('open');
        }
    }

    function openResponsibleForm(person = null) {
        responsibleForm.reset();
        showResponsibleFormMessage('');
        document.getElementById('responsibleRecordId').value = person ? person.id : '';
        document.getElementById('responsibleDialogTitle').textContent = person
            ? 'Editar persona responsable'
            : 'Nueva persona responsable';
        responsibleForm.querySelector('button[type="submit"]').textContent = person
            ? 'Guardar cambios'
            : 'Guardar persona';

        if (person) {
            responsibleTypeSelect.value = person.type;
            responsibleNameInput.value = person.name;
        }

        if (responsibleDialog && supportsDialog && typeof responsibleDialog.showModal === 'function') {
            responsibleDialog.showModal();
        } else if (responsibleDialog) {
            responsibleDialog.setAttribute('open', 'open');
        }
    }

    function renderResponsiblePersons() {
        const query = responsibleSearchInput.value.trim().toLocaleLowerCase();
        const filtered = responsiblePersons
            .filter(person =>
                `${person.name} ${getResponsibleTypeLabel(person.type)}`
                    .toLocaleLowerCase()
                    .includes(query)
            )
            .sort((first, second) => first.name.localeCompare(second.name, 'es'));

        responsibleList.replaceChildren();
        if (!filtered.length) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.textContent = query
                ? 'No hay personas que coincidan con la búsqueda.'
                : 'Aún no hay personas registradas.';
            responsibleList.appendChild(emptyState);
            return;
        }

        filtered.forEach(person => {
            const card = document.createElement('article');
            card.className = 'responsible-card';

            const name = document.createElement('h3');
            name.textContent = person.name;

            const type = document.createElement('p');
            type.textContent = getResponsibleTypeLabel(person.type);

            const actions = document.createElement('div');
            actions.className = 'responsible-card-actions';

            const editButton = document.createElement('button');
            editButton.type = 'button';
            editButton.className = 'btn-secondary';
            editButton.textContent = 'Editar';
            editButton.addEventListener('click', () => openResponsibleForm(person));

            const deleteButton = document.createElement('button');
            deleteButton.type = 'button';
            deleteButton.className = 'btn-secondary';
            deleteButton.textContent = 'Eliminar';
            deleteButton.addEventListener('click', async () => {
                if (!confirm(`¿Eliminar a "${person.name}" del directorio?`)) return;
                try {
                    await deleteResponsiblePersonFromDB(person.id);
                    responsiblePersons = responsiblePersons.filter(item => item.id !== person.id);
                    renderResponsiblePersons();
                    syncDamageResponsibleFields();
                } catch (error) {
                    console.error('Error eliminando persona responsable:', error);
                    showResponsibleFormMessage('No se pudo eliminar la persona. Inténtalo de nuevo.');
                }
            });

            actions.append(editButton, deleteButton);
            card.append(name, type, actions);
            responsibleList.appendChild(card);
        });
    }

    function showDriverTab(tabName) {
        document.querySelectorAll('[data-driver-tab]').forEach(button => {
            const active = button.dataset.driverTab === tabName;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('[data-driver-panel]').forEach(panel => {
            panel.hidden = panel.dataset.driverPanel !== tabName;
        });
    }

    if (!window.__responsibleEventsBound) {
        document.querySelectorAll('[data-driver-tab]').forEach(button => {
            button.addEventListener('click', () => showDriverTab(button.dataset.driverTab));
        });
        responsibleSearchInput.addEventListener('input', renderResponsiblePersons);
        document.getElementById('addResponsibleBtn').addEventListener('click', () => openResponsibleForm());
        document.getElementById('cancelResponsibleBtn').addEventListener('click', closeResponsibleDialog);
        responsibleForm.addEventListener('input', () => showResponsibleFormMessage(''));
        responsibleForm.addEventListener('submit', async event => {
        event.preventDefault();
        showResponsibleFormMessage('');

        const data = new FormData(responsibleForm);
        const id = Number(data.get('responsibleRecordId'));
        const name = data.get('name').toString().trim();
        const type = data.get('type').toString();
        const duplicate = responsiblePersons.some(person =>
            person.id !== id &&
            person.type === type &&
            person.name.toLocaleLowerCase('es') === name.toLocaleLowerCase('es')
        );

        if (!name) {
            showResponsibleFormMessage('Ingresa el nombre de la persona.');
            return;
        }
        if (duplicate) {
            showResponsibleFormMessage('Esta persona ya está registrada en esa categoría.');
            return;
        }

        try {
            const person = {
                id: id || Date.now(),
                name,
                type
            };
            await saveResponsiblePersonToDB(person);
            const updatedDamageRecords = damageRecords.map(record =>
                record.responsiblePersonId === person.id
                    ? { ...record, responsibleName: person.name }
                    : record
            );
            if (id) {
                await Promise.all(
                    updatedDamageRecords
                        .filter(record => record.responsiblePersonId === person.id)
                        .map(record => saveDamageRecordToDB(record))
                );
            }
            damageRecords = updatedDamageRecords;
            responsiblePersons = responsiblePersons.some(item => item.id === person.id)
                ? responsiblePersons.map(item => item.id === person.id ? person : item)
                : [...responsiblePersons, person];
            renderResponsiblePersons();
            renderDamageHistory();
            syncDamageResponsibleFields();
            closeResponsibleDialog();
        } catch (error) {
            console.error('Error guardando persona responsable:', error);
            showResponsibleFormMessage('No se pudo guardar la persona. Inténtalo de nuevo.');
        }
        });
        window.__responsibleEventsBound = true;
    }

    window.__renderResponsiblePersons = renderResponsiblePersons;

    filteredDrivers.forEach(driver => {
        const card = document.createElement('article');
        card.className = 'driver-card';
        card.dataset.driverId = driver.id;

        const header = document.createElement('div');
        header.className = 'driver-card-header';

        const name = document.createElement('h3');
        name.textContent = driver.fullName;

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'btn-secondary';
        editButton.dataset.driverEdit = driver.id;
        editButton.textContent = 'Editar';
        header.append(name, editButton);

        const details = document.createElement('div');
        details.className = 'driver-details';
        [
            ['Cédula', driver.cedula],
            ['Licencia', driver.licenseNumber],
            ['Teléfono', driver.phone || 'Sin dato']
        ].forEach(([label, value]) => {
            const line = document.createElement('p');
            const strong = document.createElement('strong');
            strong.textContent = `${label}: `;
            line.append(strong, document.createTextNode(value));
            details.appendChild(line);
        });

        const documents = document.createElement('div');
        documents.className = 'driver-documents';
        [
            ['Cédula', driver.idPhoto],
            ['Licencia', driver.licensePhoto]
        ].forEach(([label, photo]) => {
            const item = document.createElement('div');
            item.className = 'driver-document';
            const title = document.createElement('h4');
            title.textContent = `Foto de ${label.toLowerCase()}`;
            item.appendChild(title);

            if (photo) {
                const image = document.createElement('img');
                image.src = photo;
                image.alt = `Foto de ${label.toLowerCase()} de ${driver.fullName}`;
                image.addEventListener('click', () => openLightbox(image.src, image.alt));
                item.appendChild(image);
            } else {
                const missing = document.createElement('div');
                missing.className = 'document-empty';
                missing.textContent = 'Sin foto';
                item.appendChild(missing);
            }

            documents.appendChild(item);
        });

        card.append(header, details, documents);
        driverList.appendChild(card);
    });
}

function renderResponsiblePersons() {
    if (typeof window.__renderResponsiblePersons === 'function') {
        window.__renderResponsiblePersons();
    }
}

function getTruckLabel(truck) {
    return `${truck.plate} · ${truck.alias}`;
}

function syncDamageTruckOptions() {
    const currentValue = damageRecordTruckSelect.value;
    const currentFilterValue = damageTruckFilter.value;
    damageRecordTruckSelect.replaceChildren(new Option('Selecciona un camión', '', true, !currentValue));
    damageTruckFilter.replaceChildren(new Option('Todos los camiones', ''));
    trucks
        .slice()
        .sort((first, second) => first.plate.localeCompare(second.plate, 'es'))
        .forEach(truck => {
            damageRecordTruckSelect.add(new Option(getTruckLabel(truck), String(truck.id)));
            damageTruckFilter.add(new Option(getTruckLabel(truck), String(truck.id)));
        });
    damageRecordTruckSelect.value = trucks.some(truck => String(truck.id) === currentValue)
        ? currentValue
        : '';
    damageTruckFilter.value = trucks.some(truck => String(truck.id) === currentFilterValue)
        ? currentFilterValue
        : '';
}

function syncDamageDriverOptions() {
    const currentValue = damageDriverSelect.value;
    damageDriverSelect.replaceChildren(new Option('Selecciona un chofer', '', true, !currentValue));
    drivers
        .slice()
        .sort((first, second) => first.fullName.localeCompare(second.fullName, 'es'))
        .forEach(driver => {
            damageDriverSelect.add(new Option(driver.fullName, String(driver.id)));
        });
    damageDriverSelect.value = drivers.some(driver => String(driver.id) === currentValue)
        ? currentValue
        : '';
}

function syncMovementOptions(record = null) {
    const selectedTruck = record?.truckId
        ? String(record.truckId)
        : trucks.find(truck => getTruckLabel(truck) === record?.truck)?.id.toString() ||
            (record?.truck ? `legacy:${record.truck}` : '');
    const selectedDriver = record?.driverId
        ? String(record.driverId)
        : drivers.find(driver => driver.fullName === record?.driver)?.id.toString() ||
            (record?.driver ? `legacy:${record.driver}` : '');

    movementTruckSelect.replaceChildren(new Option('Selecciona un camión', '', true, !record));
    movementDriverSelect.replaceChildren(new Option('Selecciona un chofer', '', true, !record));

    trucks
        .slice()
        .sort((a, b) => a.plate.localeCompare(b.plate, 'es'))
        .forEach(truck => movementTruckSelect.add(new Option(getTruckLabel(truck), String(truck.id))));
    drivers
        .slice()
        .sort((a, b) => a.fullName.localeCompare(b.fullName, 'es'))
        .forEach(driver => movementDriverSelect.add(new Option(driver.fullName, String(driver.id))));

    if (record && selectedTruck && !trucks.some(truck => String(truck.id) === selectedTruck)) {
        movementTruckSelect.add(new Option(record.truck, `legacy:${record.truck}`));
    }
    if (record && selectedDriver && !drivers.some(driver => String(driver.id) === selectedDriver)) {
        movementDriverSelect.add(new Option(record.driver, `legacy:${record.driver}`));
    }

    movementTruckSelect.value = selectedTruck || '';
    movementDriverSelect.value = selectedDriver || '';
}

function renderTrucks() {
    const query = truckSearchInput.value.trim().toLowerCase();
    const filteredTrucks = trucks.filter(truck =>
        `${truck.plate} ${truck.alias}`.toLowerCase().includes(query)
    );

    truckList.replaceChildren();
    if (!filteredTrucks.length) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.textContent = query
            ? 'No hay camiones que coincidan con la búsqueda.'
            : 'Aún no hay camiones registrados. Agrega un camión para poder asignarlo a un movimiento.';
        truckList.appendChild(emptyState);
        return;
    }

    filteredTrucks.forEach(truck => {
        const card = document.createElement('article');
        card.className = 'truck-card';
        card.dataset.truckId = truck.id;

        const information = document.createElement('div');
        information.className = 'truck-card-info';
        const plate = document.createElement('h3');
        plate.textContent = truck.plate;
        const alias = document.createElement('p');
        alias.textContent = truck.alias;
        information.append(plate, alias);

        const dimensionValues = [truck.lengthM, truck.widthM, truck.heightM];
        const hasDimensions = dimensionValues.some(value => value !== null && value !== undefined && value !== '');
        const specifications = [
            ['Peso', truck.weightKg, 'kg'],
            ['Capacidad', truck.capacityKg, 'kg'],
            ['Largo × ancho × alto', hasDimensions
                ? `${dimensionValues.map(value => value === null || value === undefined || value === ''
                    ? '—'
                    : Number(value).toLocaleString('es', { maximumFractionDigits: 2 })).join(' × ')} m`
                : null],
            ['Kilometraje', truck.mileageKm, 'km'],
            ['Año de adquisición', truck.acquisitionYear]
        ].filter(([, value]) => value !== null && value !== undefined && value !== '');
        let details = null;
        if (specifications.length) {
            card.classList.add('truck-card--with-details');
            details = document.createElement('dl');
            details.className = 'truck-card-details';
            specifications.forEach(([label, value, unit]) => {
                const item = document.createElement('div');
                item.className = 'truck-spec-item';
                const term = document.createElement('dt');
                term.textContent = label;
                const description = document.createElement('dd');
                const formattedValue = typeof value === 'number'
                    ? value.toLocaleString('es', { maximumFractionDigits: 2 })
                    : String(value);
                description.textContent = unit ? `${formattedValue} ${unit}` : formattedValue;
                item.append(term, description);
                details.appendChild(item);
            });
        }

        let truckPhotoButton = null;
        if (truck.photo) {
            card.classList.add('truck-card--with-photo');
            truckPhotoButton = document.createElement('button');
            truckPhotoButton.type = 'button';
            truckPhotoButton.className = 'image-preview-button truck-photo-button';
            truckPhotoButton.setAttribute('aria-label', `Ampliar foto de ${truck.plate}`);
            const image = document.createElement('img');
            image.src = truck.photo;
            image.alt = `Foto del camión ${truck.plate}`;
            truckPhotoButton.appendChild(image);
            truckPhotoButton.addEventListener('click', () => openLightbox(truck.photo, image.alt));
        }

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'btn-secondary';
        editButton.dataset.truckEdit = truck.id;
        editButton.textContent = 'Editar';
        const actions = document.createElement('div');
        actions.className = 'truck-card-actions';
        actions.append(editButton);
        card.append(information);
        if (details) card.appendChild(details);
        card.appendChild(actions);
        if (truckPhotoButton) card.appendChild(truckPhotoButton);
        truckList.appendChild(card);
    });
}

function resetRouteForm() {
    routeForm.reset();
    originalRouteNameInput.value = '';
    saveRouteBtn.textContent = 'Agregar ruta';
    cancelRouteEditBtn.hidden = true;
    routeFormMessage.hidden = true;
    routeFormMessage.textContent = '';
}

function renderRoutes() {
    const query = routeSearchInput.value.trim().toLocaleLowerCase();
    const filteredRoutes = routes
        .filter(route => route.name.toLocaleLowerCase().includes(query))
        .sort((first, second) => first.name.localeCompare(second.name, 'es'));

    routeList.replaceChildren();
    if (!filteredRoutes.length) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.textContent = query
            ? 'No hay rutas que coincidan con la búsqueda.'
            : 'No hay rutas registradas.';
        routeList.appendChild(emptyState);
        return;
    }

    filteredRoutes.forEach(route => {
        const card = document.createElement('article');
        card.className = 'route-card';

        const name = document.createElement('h3');
        name.textContent = route.name;

        const actions = document.createElement('div');
        actions.className = 'route-card-actions';

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'btn-secondary';
        editButton.textContent = 'Editar';
        editButton.addEventListener('click', () => {
            originalRouteNameInput.value = route.name;
            routeNameInput.value = route.name;
            saveRouteBtn.textContent = 'Guardar cambios';
            cancelRouteEditBtn.hidden = false;
            routeFormMessage.hidden = true;
            routeNameInput.focus();
        });

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'btn-secondary';
        deleteButton.textContent = 'Eliminar';
        deleteButton.addEventListener('click', async () => {
            if (!confirm(`¿Eliminar la ruta "${route.name}"?`)) return;
            try {
                await deleteRouteFromDB(route.name);
                routes = routes.filter(item =>
                    item.name.toLocaleLowerCase() !== route.name.toLocaleLowerCase()
                );
                renderRoutes();
                syncDestinationOptions();
                resetRouteForm();
            } catch (error) {
                console.error('Error eliminando ruta:', error);
                routeFormMessage.textContent = 'No se pudo eliminar la ruta. Inténtalo de nuevo.';
                routeFormMessage.hidden = false;
            }
        });

        actions.append(editButton, deleteButton);
        card.append(name, actions);
        routeList.appendChild(card);
    });
}

routeSearchInput.addEventListener('input', renderRoutes);
cancelRouteEditBtn.addEventListener('click', resetRouteForm);
routeNameInput.addEventListener('input', () => {
    routeFormMessage.hidden = true;
    routeFormMessage.textContent = '';
});
routeForm.addEventListener('submit', async event => {
    event.preventDefault();
    routeFormMessage.hidden = true;
    routeFormMessage.textContent = '';

    const originalName = originalRouteNameInput.value;
    const newName = routeNameInput.value.trim();
    if (!newName) {
        routeFormMessage.textContent = 'Ingresa el nombre de la ruta.';
        routeFormMessage.hidden = false;
        return;
    }

    const duplicate = routes.some(route =>
        route.name.toLocaleLowerCase() === newName.toLocaleLowerCase() &&
        route.name.toLocaleLowerCase() !== originalName.toLocaleLowerCase()
    );
    if (duplicate) {
        routeFormMessage.textContent = 'Ya existe una ruta con ese nombre.';
        routeFormMessage.hidden = false;
        return;
    }

    try {
        if (originalName) {
            await updateRouteInDB(originalName, newName);
            routes = routes.filter(route =>
                route.name.toLocaleLowerCase() !== originalName.toLocaleLowerCase()
            );
            routes.push({ name: newName });
            records = records.map(record =>
                record.destination?.toLocaleLowerCase() === originalName.toLocaleLowerCase()
                    ? { ...record, destination: newName }
                    : record
            );
            const saved = await saveRecordsToDB(records);
            if (!saved) {
                throw new Error('No se pudo guardar el historial actualizado.');
            }
            render();
        } else {
            await saveRouteToDB({ name: newName });
            routes.push({ name: newName });
        }

        renderRoutes();
        syncDestinationOptions();
        resetRouteForm();
    } catch (error) {
        console.error('Error guardando ruta:', error);
        routeFormMessage.textContent = 'No se pudo guardar la ruta. Inténtalo de nuevo.';
        routeFormMessage.hidden = false;
    }
});

function render() {
    const query = searchInput.value.trim().toLowerCase();
    const filtered = records.filter((r) =>
        `${r.truck} ${r.driver} ${r.event} ${r.condition} ${r.entryCondition || ''} ${r.destination || ''}`.toLowerCase().includes(query)
    );
    const latestByTruck = new Map();
    records.forEach(record => {
        const key = record.truckId != null
            ? `id:${record.truckId}`
            : `name:${(record.truck || '').toLocaleLowerCase()}`;
        if (!key || key === 'name:') return;
        const previous = latestByTruck.get(key);
        const timestamp = Number(record.entryDate || record.date || 0);
        if (!previous || timestamp >= Number(previous.entryDate || previous.date || 0)) {
            latestByTruck.set(key, record);
        }
    });

    tableBody.replaceChildren();

    filtered.forEach(record => {
        const row = document.createElement('tr');
        row.className = 'record-row';
        row.dataset.recordId = record.id;

        const truckCell = document.createElement('td');
        const truckName = document.createElement('span');
        truckName.className = 'truck-name';
        truckName.textContent = record.truck;

        const conditionText = document.createElement('span');
        conditionText.className = 'condition';
        conditionText.textContent = record.condition || 'Sin novedades';

        truckCell.append(truckName, conditionText);

        const driverCell = document.createElement('td');
        driverCell.textContent = record.driver;

        const eventCell = document.createElement('td');
        const eventBadge = document.createElement('span');
        eventBadge.className = `event ${record.event === 'Salida' ? 'out' : 'in'}`;
        eventBadge.textContent = record.event;
        eventCell.append(eventBadge);

        const stateCell = document.createElement('td');
        const stateBadge = document.createElement('span');
        const truckKey = record.truckId != null
            ? `id:${record.truckId}`
            : `name:${(record.truck || '').toLocaleLowerCase()}`;
        const latestRecord = latestByTruck.get(truckKey);
        const isOnRoute = latestRecord?.event === 'Salida' && !latestRecord.entryDate;

        stateBadge.className = `vehicle-state ${isOnRoute ? 'out' : 'in'}`;
        stateBadge.textContent = isOnRoute ? 'En ruta' : 'En predio';
        stateCell.append(stateBadge);

        const dateCell = document.createElement('td');
        dateCell.textContent = formatDate(record.entryDate || record.date);

        row.append(truckCell, driverCell, eventCell, stateCell, dateCell);
        tableBody.appendChild(row);
    });

    const emptyState = document.getElementById('emptyState');
    emptyState.hidden = filtered.length > 0;

    const latestByTruck = new Map();
    records.forEach(record => {
        const key = record.truckId != null
            ? `id:${record.truckId}`
            : `name:${(record.truck || '').toLocaleLowerCase()}`;
        if (!key || key === 'name:') return;
        const previous = latestByTruck.get(key);
        const timestamp = Number(record.entryDate || record.date || 0);
        if (!previous || timestamp >= Number(previous.entryDate || previous.date || 0)) {
            latestByTruck.set(key, record);
        }
    });

    const truckKeys = new Set([
        ...trucks.map(truck => `id:${truck.id}`),
        ...latestByTruck.keys()
    ]);
    const trucksOnRoute = [...latestByTruck.values()].filter(record =>
        record.event === 'Salida' && !record.entryDate
    ).length;
    const trucksInYard = Math.max(0, truckKeys.size - trucksOnRoute);

    document.getElementById('statTotal').textContent = truckKeys.size;
    document.getElementById('statOut').textContent = trucksOnRoute;
    document.getElementById('statIn').textContent = trucksInYard;

    const damageKeys = new Set();
    damageRecords.forEach(record => {
        damageKeys.add(record.sourceMovementId
            ? `movement:${record.sourceMovementId}`
            : `manual:${record.id}`);
    });
    records.forEach(record => {
        if (damageRecords.some(damage => damage.sourceMovementId === record.id)) return;
        if (
            hasDamage(record.condition) ||
            hasDamage(record.entryCondition) ||
            getDamageImagesForRecord(record).length > 0
        ) {
            damageKeys.add(`movement:${record.id}`);
        }
    });
    document.getElementById('statDamages').textContent = damageKeys.size;

    renderDamageHistory();
}

searchInput.addEventListener('input', render);
driverSearchInput.addEventListener('input', renderDrivers);
truckSearchInput.addEventListener('input', renderTrucks);

function closeDriverDialog() {
    if (driverDialog && supportsDialog && driverDialog instanceof HTMLDialogElement && driverDialog.open) {
        driverDialog.close();
    } else if (driverDialog) {
        driverDialog.removeAttribute('open');
    }
}

function showDriverFormMessage(message) {
    driverFormMessage.textContent = message;
    driverFormMessage.hidden = !message;
}

async function renderDriverDocumentPreviews(driver = null) {
    const renderId = ++driverPreviewRenderId;
    driverDocumentPreviews.replaceChildren();

    const documents = [
        ['Cédula', driverIdPhotoInput, driver?.idPhoto || ''],
        ['Licencia', driverLicensePhotoInput, driver?.licensePhoto || '']
    ];

    for (const [label, input, savedPhoto] of documents) {
        const selectedFile = input.files[0];
        const photo = selectedFile ? await readFileAsDataURL(selectedFile) : savedPhoto;
        if (renderId !== driverPreviewRenderId || !photo || (selectedFile && input.files[0] !== selectedFile)) continue;

        const preview = document.createElement('div');
        preview.className = 'driver-document';

        const title = document.createElement('h4');
        title.textContent = selectedFile
            ? `Vista previa de ${label.toLowerCase()}`
            : `Foto actual de ${label.toLowerCase()}`;

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'image-preview-button';
        button.setAttribute('aria-label', `Ampliar foto de ${label.toLowerCase()}`);

        const image = document.createElement('img');
        image.src = photo;
        image.alt = `Vista previa de ${label.toLowerCase()}`;
        button.appendChild(image);
        button.addEventListener('click', () => openLightbox(photo, image.alt));

        preview.append(title, button);
        driverDocumentPreviews.appendChild(preview);
    }
}

function openDriverForm(driver = null) {
    driverForm.reset();
    showDriverFormMessage('');
    document.getElementById('driverRecordId').value = driver ? driver.id : '';
    document.getElementById('driverDialogTitle').textContent = driver ? 'Editar chofer' : 'Nuevo chofer';
    driverForm.querySelector('button[type="submit"]').textContent = driver ? 'Guardar cambios' : 'Guardar chofer';

    if (driver) {
        document.getElementById('driverFullName').value = driver.fullName;
        document.getElementById('driverCedula').value = driver.cedula;
        document.getElementById('driverLicenseNumber').value = driver.licenseNumber;
        document.getElementById('driverPhone').value = driver.phone || '';
    }

    renderDriverDocumentPreviews(driver);

    if (driverDialog && supportsDialog && typeof driverDialog.showModal === 'function') {
        driverDialog.showModal();
    } else if (driverDialog) {
        driverDialog.setAttribute('open', 'open');
    }
}

document.getElementById('addDriverBtn').addEventListener('click', () => openDriverForm());
document.getElementById('cancelDriverBtn').addEventListener('click', closeDriverDialog);
driverIdPhotoInput.addEventListener('change', () => {
    const driver = drivers.find(item => item.id === Number(document.getElementById('driverRecordId').value));
    renderDriverDocumentPreviews(driver);
});
driverLicensePhotoInput.addEventListener('change', () => {
    const driver = drivers.find(item => item.id === Number(document.getElementById('driverRecordId').value));
    renderDriverDocumentPreviews(driver);
});
driverList.addEventListener('click', event => {
    const button = event.target.closest('[data-driver-edit]');
    if (!button) return;
    const driver = drivers.find(item => item.id === Number(button.dataset.driverEdit));
    if (driver) openDriverForm(driver);
});
driverForm.addEventListener('input', () => showDriverFormMessage(''));

driverForm.addEventListener('submit', async event => {
    event.preventDefault();
    showDriverFormMessage('');

    const data = new FormData(driverForm);
    const driverId = Number(data.get('driverRecordId'));
    const existingDriver = driverId ? drivers.find(item => item.id === driverId) : null;
    const fullName = data.get('fullName').toString().trim();
    const cedula = data.get('cedula').toString().trim();
    const licenseNumber = data.get('licenseNumber').toString().trim();
    const duplicateCedula = Boolean(cedula) && drivers.some(driver =>
        driver.id !== driverId &&
        (driver.cedula || '').toLocaleLowerCase('es') === cedula.toLocaleLowerCase('es')
    );

    if (driverId && !existingDriver) {
        showDriverFormMessage('No se encontró el chofer que intentas editar. Cierra y vuelve a abrir el formulario.');
        return;
    }
    if (duplicateCedula) {
        showDriverFormMessage('Ya existe un chofer registrado con esa cédula.');
        return;
    }

    const idPhotoFile = driverIdPhotoInput.files[0];
    const licensePhotoFile = driverLicensePhotoInput.files[0];
    const maxPhotoSize = 8 * 1024 * 1024;
    if ([idPhotoFile, licensePhotoFile].some(file => file && file.size > maxPhotoSize)) {
        showDriverFormMessage('Cada imagen debe pesar menos de 8 MB.');
        return;
    }

    try {
        const driver = {
            id: driverId || Date.now(),
            fullName,
            cedula,
            licenseNumber,
            phone: data.get('phone').toString().trim(),
            idPhoto: idPhotoFile
                ? await readFileAsDataURL(idPhotoFile)
                : existingDriver?.idPhoto || '',
            licensePhoto: licensePhotoFile
                ? await readFileAsDataURL(licensePhotoFile)
                : existingDriver?.licensePhoto || ''
        };

        await saveDriverToDB(driver);
        if (existingDriver) {
            drivers = drivers.map(item => item.id === driver.id ? driver : item);
        } else {
            drivers.push(driver);
        }

        renderDrivers();
        syncMovementOptions();
        closeDriverDialog();
    } catch (error) {
        console.error('Error guardando chofer:', error);
        showDriverFormMessage('No se pudo guardar el chofer. Verifica el espacio disponible en el navegador e inténtalo de nuevo.');
    }
});

function closeTruckDialog() {
    if (truckDialog && supportsDialog && truckDialog instanceof HTMLDialogElement && truckDialog.open) {
        truckDialog.close();
    } else if (truckDialog) {
        truckDialog.removeAttribute('open');
    }
}

let truckPhotoPreviewRenderId = 0;

async function renderTruckPhotoPreview(truck = null) {
    const renderId = ++truckPhotoPreviewRenderId;
    truckPhotoPreview.replaceChildren();

    const selectedFile = truckPhotoInput.files[0];
    const photo = selectedFile ? await readFileAsDataURL(selectedFile) : truck?.photo || '';
    if (renderId !== truckPhotoPreviewRenderId || !photo) return;

    const preview = document.createElement('div');
    preview.className = 'driver-document';
    const title = document.createElement('h4');
    title.textContent = selectedFile ? 'Vista previa del camión' : 'Foto actual del camión';

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'image-preview-button';
    button.setAttribute('aria-label', 'Ampliar foto del camión');
    const image = document.createElement('img');
    image.src = photo;
    image.alt = 'Vista previa del camión';
    button.appendChild(image);
    button.addEventListener('click', () => openLightbox(photo, image.alt));

    preview.append(title, button);
    truckPhotoPreview.appendChild(preview);
}

function openTruckForm(truck = null) {
    truckForm.reset();
    truckPhotoPreview.replaceChildren();
    truckFormMessage.hidden = true;
    truckFormMessage.textContent = '';
    document.getElementById('truckAcquisitionYear').max = String(new Date().getFullYear());
    document.getElementById('truckRecordId').value = truck ? truck.id : '';
    document.getElementById('truckDialogTitle').textContent = truck ? 'Editar camión' : 'Nuevo camión';
    truckForm.querySelector('button[type="submit"]').textContent = truck ? 'Guardar cambios' : 'Guardar camión';
    if (truck) {
        document.getElementById('truckPlate').value = truck.plate;
        document.getElementById('truckAlias').value = truck.alias;
        document.getElementById('truckWeight').value = truck.weightKg ?? '';
        document.getElementById('truckCapacity').value = truck.capacityKg ?? '';
        document.getElementById('truckLength').value = truck.lengthM ?? '';
        document.getElementById('truckWidth').value = truck.widthM ?? '';
        document.getElementById('truckHeight').value = truck.heightM ?? '';
        document.getElementById('truckMileage').value = truck.mileageKm ?? '';
        document.getElementById('truckAcquisitionYear').value = truck.acquisitionYear ?? '';
    }

    renderTruckPhotoPreview(truck);

    if (truckDialog && supportsDialog && typeof truckDialog.showModal === 'function') {
        truckDialog.showModal();
    } else if (truckDialog) {
        truckDialog.setAttribute('open', 'open');
    }
}

document.getElementById('addTruckBtn').addEventListener('click', () => openTruckForm());
document.getElementById('cancelTruckBtn').addEventListener('click', closeTruckDialog);
truckPhotoInput.addEventListener('change', () => {
    const truck = trucks.find(item => item.id === Number(document.getElementById('truckRecordId').value));
    renderTruckPhotoPreview(truck);
});
truckList.addEventListener('click', event => {
    const button = event.target.closest('[data-truck-edit]');
    if (!button) return;
    const truck = trucks.find(item => item.id === Number(button.dataset.truckEdit));
    if (truck) openTruckForm(truck);
});
truckForm.addEventListener('input', () => {
    truckFormMessage.hidden = true;
    truckFormMessage.textContent = '';
});
truckForm.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(truckForm);
    const truckId = Number(data.get('truckRecordId'));
    const existingTruck = truckId ? trucks.find(item => item.id === truckId) : null;
    const plate = data.get('plate').toString().trim().toUpperCase();
    const alias = data.get('alias').toString().trim();
    const numericFields = ['weightKg', 'capacityKg', 'lengthM', 'widthM', 'heightM', 'mileageKm', 'acquisitionYear'];
    const truckNumbers = Object.fromEntries(numericFields.map(name => {
        const value = data.get(name).toString().trim();
        return [name, value ? Number(value) : null];
    }));
    const duplicatePlate = trucks.some(truck =>
        truck.id !== truckId && truck.plate.toLowerCase() === plate.toLowerCase()
    );

    if (truckId && !existingTruck) {
        truckFormMessage.textContent = 'No se encontró el camión que intentas editar. Cierra y vuelve a abrir el formulario.';
        truckFormMessage.hidden = false;
        return;
    }
    if (duplicatePlate) {
        truckFormMessage.textContent = 'Ya existe un camión registrado con esa placa.';
        truckFormMessage.hidden = false;
        return;
    }

    if (Object.values(truckNumbers).some(value => value !== null && !Number.isFinite(value))) {
        truckFormMessage.textContent = 'Revisa los valores numéricos ingresados.';
        truckFormMessage.hidden = false;
        return;
    }
    if (truckNumbers.acquisitionYear !== null && truckNumbers.acquisitionYear > new Date().getFullYear()) {
        truckFormMessage.textContent = 'El año de adquisición no puede ser posterior al año actual.';
        truckFormMessage.hidden = false;
        return;
    }

    const photoFile = truckPhotoInput.files[0];
    if (photoFile && photoFile.size > 8 * 1024 * 1024) {
        truckFormMessage.textContent = 'La imagen debe pesar menos de 8 MB.';
        truckFormMessage.hidden = false;
        return;
    }

    try {
        const truck = {
            id: truckId || Date.now(),
            plate,
            alias,
            ...truckNumbers,
            photo: photoFile ? await readFileAsDataURL(photoFile) : existingTruck?.photo || ''
        };

        await saveTruckToDB(truck);
        if (existingTruck) trucks = trucks.map(item => item.id === truck.id ? truck : item);
        else trucks.push(truck);

        renderTrucks();
        syncMovementOptions();
        syncDamageTruckOptions();
        syncDamageDriverOptions();
        closeTruckDialog();
    } catch (error) {
        console.error('Error guardando camión:', error);
        truckFormMessage.textContent = 'No se pudo guardar el camión. Inténtalo de nuevo.';
        truckFormMessage.hidden = false;
    }
});

focusSearchBtn.addEventListener('click', () => {
    showView('history');
    searchInput.focus();
    searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

[departureDateInput, movementEntryDateInput].forEach(input => {
    input.addEventListener('input', () => movementEntryDateInput.setCustomValidity(''));
});

function toggleCustomDestination() {
    const isOther = destinationSelect.value === '__other__';
    customDestinationGroup.hidden = !isOther;
    customDestinationInput.required = isOther;
    if (!isOther) customDestinationInput.value = '';
}

function syncDestinationOptions(currentDestination = '') {
    const routeNames = routes
        .map(route => route.name)
        .filter(Boolean);
    const options = [...routeNames];
    if (currentDestination && !options.some(name =>
        name.toLocaleLowerCase() === currentDestination.toLocaleLowerCase()
    )) {
        options.push(currentDestination);
    }

    destinationSelect.replaceChildren(new Option('Selecciona una ruta', '', true, !currentDestination));
    [...new Set(options)].forEach(name => {
        destinationSelect.add(new Option(name, name));
    });
    destinationSelect.add(new Option('Otra (especificar)', '__other__'));

    const knownDestination = options.some(name =>
        name.toLocaleLowerCase() === currentDestination.toLocaleLowerCase()
    );
    if (currentDestination && knownDestination) {
        destinationSelect.value = currentDestination;
        customDestinationInput.value = '';
    } else if (currentDestination) {
        destinationSelect.value = '__other__';
        customDestinationInput.value = currentDestination;
    } else {
        destinationSelect.value = '';
        customDestinationInput.value = '';
    }
    toggleCustomDestination();
}

destinationSelect.addEventListener('change', toggleCustomDestination);

function openDialog() {
    if (dialog && supportsDialog && typeof dialog.showModal === 'function') {
        dialog.showModal();
        return;
    }
    if (dialog) {
        dialog.setAttribute('open', 'open');
    }
}

function closeDialog() {
    if (dialog && supportsDialog && dialog instanceof HTMLDialogElement && dialog.open) {
        dialog.close();
        return;
    }
    if (dialog) {
        dialog.removeAttribute('open');
    }
}

document.getElementById('openModalBtn').addEventListener('click', () => {
    showView('history');
    form.reset();
    document.getElementById('editRecordId').value = '';
    vehicleConditionImagePreviews.replaceChildren();
    damageImagePreviews.replaceChildren();
    movementImageMessage.hidden = true;
    movementImageMessage.textContent = '';
    syncMovementOptions();
    syncDestinationOptions();
    document.getElementById('departureDate').value = toDateTimeLocalValue(Date.now());
    document.getElementById('dialogTitle').textContent = 'Registrar movimiento';
    form.querySelector('button[type="submit"]').textContent = 'Registrar movimiento';
    openDialog();
});
document.getElementById('closeModalBtn').addEventListener('click', closeDialog);

if (dialog) {
    dialog.addEventListener('click', (event) => {
        if (event.target === dialog) closeDialog();
    });
}

function closeDetailDialog() {
    if (recordDetailDialog && supportsDialog && recordDetailDialog instanceof HTMLDialogElement && recordDetailDialog.open) {
        recordDetailDialog.close();
        return;
    }
    if (recordDetailDialog) {
        recordDetailDialog.removeAttribute('open');
    }
}

if (recordDetailDialog) {
    recordDetailDialog.addEventListener('click', (event) => {
        if (event.target === recordDetailDialog) closeDetailDialog();
    });
}

function openRecordDetail(record) {
    const vehicleImages = getVehicleConditionImages(record);
    const damageImages = getDamageImagesForRecord(record);
    const canCloseEntry = record.event === 'Salida' && !record.entryDate;

    const renderImageGroup = (title, images) => images.length
        ? `<h4>${title}</h4><div class="detail-images">${images.map(img => `
            <img src="${img}" alt="${title}: ${record.truck}" data-zoom="${img}">
          `).join('')}</div>`
        : '';
    const imagesMarkup = vehicleImages.length || damageImages.length
        ? `${renderImageGroup('Estado del vehículo al salir', vehicleImages)}
           ${renderImageGroup('Daños e incidentes', damageImages)}`
        : '<div class="empty-state">Sin imágenes asociadas.</div>';

    const entryForm = canCloseEntry
        ? `
            <section class="detail-section detail-entry-section">
                <div class="detail-section-heading">
                    <div>
                        <span class="detail-section-kicker">Cierre del movimiento</span>
                        <h4>Registrar entrada</h4>
                    </div>
                </div>
                <form id="entryForm" class="detail-entry-form">
                    <input type="hidden" name="recordId" value="${record.id}">
                    <div class="form-group">
                        <label for="detailEntryDate">Fecha y hora de entrada</label>
                        <input type="datetime-local" id="detailEntryDate" name="entryDate" required>
                    </div>
                    <div class="form-group">
                        <label for="entryCondition">Novedades al ingresar</label>
                        <textarea name="entryCondition" id="entryCondition" rows="3" placeholder="Ej.: Retorno sin novedades, revisión del motor..."></textarea>
                    </div>
                    <div class="form-group">
                        <label for="entryDamageImages">Imágenes de daños o incidentes (opcional)</label>
                        <input class="file-input" type="file" id="entryDamageImages" name="entryDamageImages" accept="image/*" multiple>
                        <small class="form-hint">Puedes adjuntar varias imágenes de hasta 8 MB cada una.</small>
                        <div class="movement-images" id="entryDamageImagePreviews"></div>
                        <p class="form-message" id="entryFormMessage" role="alert" hidden></p>
                    </div>
                    <div class="modal-actions detail-entry-actions">
                        <button type="submit" class="btn-primary">Guardar entrada</button>
                    </div>
                </form>
            </section>
        `
        : `
            <section class="detail-section detail-entry-section">
                <div class="detail-section-heading">
                    <div>
                        <span class="detail-section-kicker">Cierre del movimiento</span>
                        <h4>Entrada registrada</h4>
                    </div>
                </div>
                <div class="detail-entry-summary">
                    <div><strong>Hora de entrada</strong><span>${record.entryDate ? formatDate(new Date(record.entryDate).getTime()) : 'Sin entrada registrada'}</span></div>
                    <div><strong>Novedades</strong><span>${record.entryCondition || 'Sin información'}</span></div>
                </div>
            </section>
        `;

    recordDetailContent.innerHTML = `
        <div class="detail-view">
            <div class="detail-header">
                <div class="detail-header-main">
                    <span class="detail-section-kicker">Movimiento registrado</span>
                    <div class="detail-title-row">
                        <h3 id="recordDetailTitle">${record.truck}</h3>
                        <span class="event ${record.event === 'Salida' ? 'out' : 'in'}">${record.event}</span>
                    </div>
                </div>
                <div class="detail-header-actions">
                    <button type="button" class="btn-secondary detail-edit-btn" id="editRecordBtn">Editar movimiento</button>
                    <button type="button" class="detail-close-icon" id="detailCloseBtn" aria-label="Cerrar detalle">✕</button>
                </div>
            </div>

            <section class="detail-section">
                <div class="detail-section-heading">
                    <div>
                        <span class="detail-section-kicker">Información principal</span>
                        <h4>Datos del recorrido</h4>
                    </div>
                </div>
                <div class="detail-meta detail-meta--cards">
                    <div><strong>Chofer</strong><span>${record.driver}</span></div>
                    <div><strong>Destino</strong><span>${record.destination || 'Sin destino'}</span></div>
                    <div><strong>Hora de salida</strong><span>${formatDate(record.date)}</span></div>
                    <div><strong>Estado</strong><span>${record.condition || 'Sin novedades'}</span></div>
                </div>
            </section>

            ${entryForm}

            <section class="detail-section detail-photos-section">
                <div class="detail-section-heading">
                    <div>
                        <span class="detail-section-kicker">Evidencia adjunta</span>
                        <h4>Fotos del movimiento</h4>
                    </div>
                </div>
                ${imagesMarkup}
            </section>
        </div>
    `;

    document.getElementById('detailCloseBtn').addEventListener('click', closeDetailDialog);

    document.getElementById('editRecordBtn').addEventListener('click', () => {
        form.reset();
        vehicleConditionImagePreviews.replaceChildren();
        damageImagePreviews.replaceChildren();
        movementImageMessage.hidden = true;
        movementImageMessage.textContent = '';
        document.getElementById('editRecordId').value = record.id;
        syncMovementOptions(record);
        syncDestinationOptions(record.destination || '');
        document.getElementById('departureDate').value = toDateTimeLocalValue(record.date);
        document.getElementById('movementEntryDate').value = record.entryDate
            ? toDateTimeLocalValue(record.entryDate)
            : '';
        document.getElementById('condition').value = record.condition || '';
        document.getElementById('dialogTitle').textContent = 'Editar movimiento';
        form.querySelector('button[type="submit"]').textContent = 'Guardar cambios';
        closeDetailDialog();
        openDialog();
    });

    const entryFormElement = document.getElementById('entryForm');
    if (entryFormElement) {
        const detailEntryDateInput = document.getElementById('detailEntryDate');
        const entryDamageImagesInput = document.getElementById('entryDamageImages');
        const entryDamageImagePreviews = document.getElementById('entryDamageImagePreviews');
        const entryFormMessage = document.getElementById('entryFormMessage');
        detailEntryDateInput.addEventListener('input', () => detailEntryDateInput.setCustomValidity(''));
        entryDamageImagesInput.addEventListener('change', async () => {
            entryDamageImagePreviews.replaceChildren();
            entryFormMessage.hidden = true;
            entryFormMessage.textContent = '';

            for (const file of Array.from(entryDamageImagesInput.files || [])) {
                try {
                    const imageUrl = await readFileAsDataURL(file);
                    const image = document.createElement('img');
                    image.src = imageUrl;
                    image.alt = `Vista previa: ${file.name}`;
                    image.addEventListener('click', () => openLightbox(imageUrl, image.alt));
                    entryDamageImagePreviews.appendChild(image);
                } catch (error) {
                    console.error('No se pudo mostrar la vista previa de la imagen del incidente.', error);
                    entryFormMessage.textContent = 'No se pudo leer una de las imágenes seleccionadas.';
                    entryFormMessage.hidden = false;
                }
            }
        });

        entryFormElement.addEventListener('submit', async (event) => {
            event.preventDefault();

            const formData = new FormData(entryFormElement);
            const recordId = Number(formData.get('recordId'));
            const entryDate = formData.get('entryDate');
            const entryCondition = formData.get('entryCondition').toString().trim();
            const files = Array.from(entryDamageImagesInput.files || []);

            const current = records.find(item => item.id === recordId);
            if (!current) return;

            entryFormMessage.hidden = true;
            entryFormMessage.textContent = '';
            if (files.some(file => file.size > 8 * 1024 * 1024)) {
                entryFormMessage.textContent = 'Cada imagen debe pesar menos de 8 MB.';
                entryFormMessage.hidden = false;
                return;
            }

            const entryTimestamp = new Date(entryDate).getTime();
            detailEntryDateInput.setCustomValidity('');
            if (entryTimestamp <= Number(current.date)) {
                detailEntryDateInput.setCustomValidity('La hora de entrada debe ser posterior a la hora de salida.');
                detailEntryDateInput.reportValidity();
                return;
            }

            try {
                const damageImages = getDamageImagesForRecord(current);
                for (const file of files) {
                    const imageUrl = await readFileAsDataURL(file);
                    if (imageUrl) damageImages.push(imageUrl);
                }

                const updatedRecord = {
                    ...current,
                    event: 'Entrada',
                    entryDate: entryTimestamp,
                    entryCondition: entryCondition || current.condition || 'Sin novedades',
                    condition: entryCondition || current.condition || 'Sin novedades',
                    damageImages,
                    images: [],
                    image: ''
                };
                const updatedRecords = records.map(record =>
                    record.id === recordId ? updatedRecord : record
                );

                const saved = await saveRecordsToDB(updatedRecords);
                if (!saved) {
                    entryFormMessage.textContent = 'No se pudo guardar la entrada y sus imágenes. Verifica el espacio disponible e inténtalo de nuevo.';
                    entryFormMessage.hidden = false;
                    return;
                }

                records = updatedRecords;
                await syncDamageFromMovement(updatedRecord);
                render();
                renderWeekMovements();
                closeDetailDialog();
                openRecordDetail(updatedRecord);
            } catch (error) {
                console.error('Error guardando la entrada y sus imágenes:', error);
                entryFormMessage.textContent = 'No se pudo procesar una imagen. Inténtalo de nuevo.';
                entryFormMessage.hidden = false;
            }
        });
    }

    const detailImages = recordDetailContent.querySelectorAll('img[data-zoom]');
    detailImages.forEach((img) => {
        img.addEventListener('click', () => {
            openLightbox(img.dataset.zoom, `Imagen de ${record.truck}`);
        });
    });

    if (recordDetailDialog && supportsDialog && typeof recordDetailDialog.showModal === 'function') {
        recordDetailDialog.showModal();
    } else if (recordDetailDialog) {
        recordDetailDialog.setAttribute('open', 'open');
    }
}

tableBody.addEventListener('click', (event) => {
    const row = event.target.closest('.record-row');
    if (!row) return;

    const recordId = Number(row.dataset.recordId);
    const record = records.find(item => item.id === recordId);
    if (record) openRecordDetail(record);
});

damageHistory.addEventListener('click', (event) => {
    const item = event.target.closest('.damage-item');
    if (!item) return;

    const recordId = Number(item.dataset.recordId);
    const record = records.find(entry => entry.id === recordId);
    if (record) openRecordDetail(record);
});

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const departureDate = new Date(data.get('departureDate').toString()).getTime();
    const entryDateValue = data.get('entryDate').toString();
    const entryDate = entryDateValue ? new Date(entryDateValue).getTime() : '';
    movementEntryDateInput.setCustomValidity('');
    if (entryDate && entryDate <= departureDate) {
        movementEntryDateInput.setCustomValidity('La hora de entrada debe ser posterior a la hora de salida.');
        movementEntryDateInput.reportValidity();
        return;
    }

    const vehicleConditionFiles = Array.from(vehicleConditionImagesInput.files || []);
    const damageFiles = Array.from(damageImagesInput.files || []);
    const files = [...vehicleConditionFiles, ...damageFiles];
    movementImageMessage.hidden = true;
    movementImageMessage.textContent = '';
    if (files.some(file => file.size > 8 * 1024 * 1024)) {
        movementImageMessage.textContent = 'Cada foto debe pesar menos de 8 MB.';
        movementImageMessage.hidden = false;
        return;
    }

    const editRecordId = Number(data.get('editRecordId'));
    const recordToEdit = editRecordId ? records.find(record => record.id === editRecordId) : null;
    const truckValue = data.get('truck').toString();
    const driverValue = data.get('driver').toString();
    const truck = trucks.find(item => String(item.id) === truckValue);
    const driver = drivers.find(item => String(item.id) === driverValue);
    const truckLabel = truck ? getTruckLabel(truck) : truckValue.replace(/^legacy:/, '');
    const driverName = driver ? driver.fullName : driverValue.replace(/^legacy:/, '');
    const condition = data.get('condition').toString().trim() || 'Sin novedades';
    const selectedDestination = data.get('destination').toString();
    const customDestination = data.get('customDestination').toString().trim();
    const destination = selectedDestination === '__other__'
        ? customDestination
        : selectedDestination;
    if (!destination) {
        destinationSelect.reportValidity();
        return;
    }
    if (selectedDestination === '__other__' && !customDestination) {
        customDestinationInput.reportValidity();
        return;
    }
    const vehicleConditionImages = recordToEdit
        ? getVehicleConditionImages(recordToEdit)
        : [];
    const damageImages = recordToEdit
        ? getDamageImagesForRecord(recordToEdit)
        : [];

    try {
        for (const file of vehicleConditionFiles) {
            const imageUrl = await readFileAsDataURL(file);
            if (imageUrl) vehicleConditionImages.push(imageUrl);
        }
        for (const file of damageFiles) {
            const imageUrl = await readFileAsDataURL(file);
            if (imageUrl) damageImages.push(imageUrl);
        }
    } catch (error) {
        console.error('No se pudieron procesar las fotos del movimiento.', error);
        movementImageMessage.textContent = 'No se pudieron procesar las fotos. Inténtalo de nuevo.';
        movementImageMessage.hidden = false;
        return;
    }

    const recordData = {
        truck: truckLabel,
        truckId: truck ? truck.id : null,
        driver: driverName,
        driverId: driver ? driver.id : null,
        destination,
        event: entryDate || (recordToEdit && recordToEdit.event === 'Entrada' && !recordToEdit.entryDate)
            ? 'Entrada'
            : 'Salida',
        date: departureDate,
        entryDate,
        entryCondition: entryDate ? condition : (recordToEdit ? recordToEdit.entryCondition || '' : ''),
        condition,
        vehicleConditionImages,
        damageImages,
        images: [],
        image: '',
    };

    if (editRecordId && !recordToEdit) {
        console.error(`No se encontró el registro ${editRecordId} para editar.`);
        return;
    }

    let savedMovement = recordToEdit;
    if (recordToEdit) {
        Object.assign(recordToEdit, recordData);
    } else {
        savedMovement = {
            id: Date.now(),
            ...recordData,
            entryCondition: ''
        };
        records.unshift(savedMovement);
    }

    const saved = await saveRecordsToDB(records);
    if (!saved) {
        alert('No se pudo guardar el movimiento. Verifica el espacio disponible e inténtalo de nuevo.');
        return;
    }

    await syncDamageFromMovement(savedMovement);

    if (selectedDestination === '__other__') {
        const routeName = customDestination;
        const existingRoute = routes.some(route =>
            route.name.toLocaleLowerCase() === routeName.toLocaleLowerCase()
        );
        if (!existingRoute) {
            const route = { name: routeName };
            await saveRouteToDB(route);
            routes.push(route);
            syncDestinationOptions(routeName);
        }
    }

    form.reset();
    closeDialog();
    searchInput.value = '';
    render();
    syncReportTruckOptions();
    renderRoutes();
    renderWeekMovements();
    if (recordToEdit) {
        const updatedRecord = records.find(record => record.id === editRecordId);
        if (updatedRecord) openRecordDetail(updatedRecord);
    }
    if (reportStart.value && reportEnd.value) renderGeneratedReport();
});

function loadWeeklyReports() {
    try {
        const stored = localStorage.getItem(WEEKLY_REPORT_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
}

function saveWeeklyReports() {
    localStorage.setItem(WEEKLY_REPORT_KEY, JSON.stringify(weeklyReports));
    queueSupabasePush();
}

function showDataStatus(message, isError = false) {
    dataStatus.textContent = message;
    dataStatus.hidden = !message;
    dataStatus.classList.toggle('is-error', isError);
}

function queueSupabasePush() {
    if (window.SalvaMarSupabaseSync) {
        window.SalvaMarSupabaseSync.queuePush(() => exportAppData());
    }
}

window.exportAppData = exportAppData;

function validateImportedData(data) {
    const requiredArrays = ['records', 'drivers', 'trucks', 'damages', 'routes', 'weeklyReports'];
    if (!data || data.schemaVersion !== 1 || requiredArrays.some(key => !Array.isArray(data[key]))) {
        throw new Error('La copia no tiene el formato esperado.');
    }
    if (!Array.isArray(data.responsiblePersons)) data.responsiblePersons = [];
}

async function exportAppData() {
    if (!('indexedDB' in window)) {
        return {
            schemaVersion: 1,
            exportedAt: new Date().toISOString(),
            records,
            drivers,
            trucks,
            damages: damageRecords,
            routes,
            responsiblePersons,
            weeklyReports
        };
    }

    const db = await openDB();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(
            [STORE_NAME, DRIVER_STORE_NAME, TRUCK_STORE_NAME, DAMAGE_STORE_NAME, ROUTE_STORE_NAME, PERSONNEL_STORE_NAME],
            'readonly'
        );
        const requests = {
            records: tx.objectStore(STORE_NAME).getAll(),
            drivers: tx.objectStore(DRIVER_STORE_NAME).getAll(),
            trucks: tx.objectStore(TRUCK_STORE_NAME).getAll(),
            damages: tx.objectStore(DAMAGE_STORE_NAME).getAll(),
            routes: tx.objectStore(ROUTE_STORE_NAME).getAll(),
            responsiblePersons: tx.objectStore(PERSONNEL_STORE_NAME).getAll()
        };

        tx.oncomplete = () => {
            db.close();
            resolve({
                schemaVersion: 1,
                exportedAt: new Date().toISOString(),
                records: requests.records.result || [],
                drivers: requests.drivers.result || [],
                trucks: requests.trucks.result || [],
                damages: requests.damages.result || [],
                routes: (requests.routes.result || []).filter(route => route.name !== ROUTE_INIT_MARKER),
                responsiblePersons: requests.responsiblePersons.result || [],
                weeklyReports
            });
        };
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
        tx.onabort = () => {
            db.close();
            reject(tx.error || new Error('No se pudo leer la copia.'));
        };
    });
}

async function replaceAppData(data) {
    if (!('indexedDB' in window)) {
        localStorage.setItem('salvaMarRecords', JSON.stringify(data.records));
        localStorage.setItem('salvaMarDrivers', JSON.stringify(data.drivers));
        localStorage.setItem('salvaMarTrucks', JSON.stringify(data.trucks));
        localStorage.setItem('salvaMarDamages', JSON.stringify(data.damages));
        localStorage.setItem('salvaMarRoutes', JSON.stringify(data.routes));
        localStorage.setItem('salvaMarRoutesInitialized', 'true');
        localStorage.setItem('salvaMarResponsibles', JSON.stringify(data.responsiblePersons));
        localStorage.setItem(WEEKLY_REPORT_KEY, JSON.stringify(data.weeklyReports));
        return;
    }

    const db = await openDB();
    await new Promise((resolve, reject) => {
        const tx = db.transaction(
            [STORE_NAME, DRIVER_STORE_NAME, TRUCK_STORE_NAME, DAMAGE_STORE_NAME, ROUTE_STORE_NAME, PERSONNEL_STORE_NAME],
            'readwrite'
        );
        const stores = {
            records: tx.objectStore(STORE_NAME),
            drivers: tx.objectStore(DRIVER_STORE_NAME),
            trucks: tx.objectStore(TRUCK_STORE_NAME),
            damages: tx.objectStore(DAMAGE_STORE_NAME),
            routes: tx.objectStore(ROUTE_STORE_NAME),
            responsiblePersons: tx.objectStore(PERSONNEL_STORE_NAME)
        };

        Object.values(stores).forEach(store => store.clear());
        data.records.forEach(item => stores.records.put(item));
        data.drivers.forEach(item => stores.drivers.put(item));
        data.trucks.forEach(item => stores.trucks.put(item));
        data.damages.forEach(item => stores.damages.put(item));
        data.routes.forEach(item => stores.routes.put(item));
        data.responsiblePersons.forEach(item => stores.responsiblePersons.put(item));
        stores.routes.put({ name: ROUTE_INIT_MARKER });

        tx.oncomplete = () => {
            db.close();
            resolve();
        };
        tx.onerror = () => {
            db.close();
            reject(tx.error);
        };
        tx.onabort = () => {
            db.close();
            reject(tx.error || new Error('No se pudo restaurar la copia.'));
        };
    });
}

function downloadJson(data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `salva-mar-copia-${date}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
}

exportDataBtn.addEventListener('click', async () => {
    exportDataBtn.disabled = true;
    showDataStatus('');
    try {
        const data = await exportAppData();
        downloadJson(data);
        showDataStatus('Copia exportada correctamente.');
    } catch (error) {
        console.error('Error exportando datos:', error);
        showDataStatus('No se pudo exportar la copia. Inténtalo de nuevo.', true);
    } finally {
        exportDataBtn.disabled = false;
    }
});

importDataBtn.addEventListener('click', () => importDataInput.click());
importDataInput.addEventListener('change', async () => {
    const file = importDataInput.files[0];
    if (!file) return;

    importDataBtn.disabled = true;
    showDataStatus('');
    try {
        const data = JSON.parse(await file.text());
        validateImportedData(data);
        if (!confirm('Restaurar esta copia reemplazará todos los datos actuales. ¿Continuar?')) return;

        await replaceAppData(data);
        records = data.records;
        drivers = data.drivers;
        trucks = data.trucks;
        damageRecords = data.damages;
        routes = data.routes;
        responsiblePersons = data.responsiblePersons;
        weeklyReports = data.weeklyReports;
        localStorage.setItem(WEEKLY_REPORT_KEY, JSON.stringify(weeklyReports));

        syncReportTruckOptions();
        syncDamageTruckOptions();
        syncDamageResponsibleFields();
        syncDestinationOptions();
        syncMovementOptions();
        for (const record of records) {
            try {
                await syncDamageFromMovement(record);
            } catch (error) {
                console.error('No se pudo sincronizar el movimiento restaurado con daños e incidencias:', error);
            }
        }
        render();
        renderDrivers();
        renderTrucks();
        renderRoutes();
        renderResponsiblePersons();
        renderWeeklyReports();
        renderWeekMovements();
        renderGeneratedReport();
        showDataStatus('Copia restaurada correctamente.');
    } catch (error) {
        console.error('Error restaurando datos:', error);
        showDataStatus(error instanceof SyntaxError
            ? 'El archivo no contiene JSON válido.'
            : error.message || 'No se pudo restaurar la copia.', true);
    } finally {
        importDataBtn.disabled = false;
        importDataInput.value = '';
    }
});

const syncNowBtn = document.getElementById('syncNowBtn');
syncNowBtn?.addEventListener('click', async () => {
    syncNowBtn.disabled = true;
    try {
        await window.SalvaMarSupabaseSync?.syncNow();
    } finally {
        syncNowBtn.disabled = false;
    }
});

window.addEventListener('salva-mar:remote-data', async event => {
    const data = event.detail;
    if (!data) return;
    try {
        validateImportedData(data);
        await replaceAppData(data);
        records = data.records;
        drivers = data.drivers;
        trucks = data.trucks;
        damageRecords = data.damages;
        routes = data.routes;
        responsiblePersons = data.responsiblePersons;
        weeklyReports = data.weeklyReports;
        localStorage.setItem(WEEKLY_REPORT_KEY, JSON.stringify(weeklyReports));

        syncReportTruckOptions();
        syncDamageTruckOptions();
        syncDamageResponsibleFields();
        syncDestinationOptions();
        syncMovementOptions();
        render();
        renderDrivers();
        renderTrucks();
        renderRoutes();
        renderResponsiblePersons();
        renderWeeklyReports();
        renderWeekMovements();
        renderGeneratedReport();
    } catch (error) {
        console.error('No se pudo aplicar datos remotos:', error);
    }
});

function formatDateTimeLocal(value) {
    if (!value) return 'Sin dato';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date);
}

function getDurationMinutes(inicio, fin) {
    if (!inicio || !fin) return null;

    const start = new Date(inicio);
    const end = new Date(fin);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;

    const diff = end.getTime() - start.getTime();
    if (diff < 0) return null;

    return Math.round(diff / 60000);
}

function formatDuration(minutes) {
    if (minutes === null || minutes === undefined) return 'N/A';

    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

function getTimeFromDatetimeRange(start, end) {
    if (!start || !end) return '';

    const startDate = new Date(start);
    const endDate = new Date(end);

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return '';

    const diff = endDate.getTime() - startDate.getTime();
    if (diff <= 0) return '';

    const totalMinutes = Math.round(diff / 60000);
    const horas = Math.floor(totalMinutes / 60);
    const minutos = totalMinutes % 60;

    return `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}`;
}

function formatMetric(value, unit) {
    if (value === null || value === undefined || value === '') return 'N/A';

    const n = Number(value);
    if (Number.isNaN(n)) return String(value).trim();

    if (unit === 'km') {
        return `${n.toFixed(n % 1 === 0 ? 0 : 2)} km`;
    }

    if (unit === 'kmh') {
        return `${n.toFixed(n % 1 === 0 ? 0 : 1)} Km/h`;
    }

    if (unit === 'time') {
        return String(value).slice(0, 5);
    }

    return String(value);
}

function syncReportTruckOptions() {
    const trucks = [...new Set(records.map(r => r.truck).filter(Boolean))].sort();

    reportTruckSelect.innerHTML = '<option value="">Selecciona un vehículo</option>' +
        trucks.map(truck => `<option value="${truck}">${truck}</option>`).join('');

    const currentValue = reportTruckSelect.dataset.value;
    if (currentValue && trucks.includes(currentValue)) {
        reportTruckSelect.value = currentValue;
        delete reportTruckSelect.dataset.value;
    }
}

function getWeekBounds(dateValue) {
    const now = dateValue ? new Date(dateValue) : new Date();
    const day = now.getDay();
    const diffToMonday = (day === 0 ? -6 : 1 - day);
    const start = new Date(now);
    start.setDate(now.getDate() + diffToMonday);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    return { start, end };
}

function renderWeekMovements() {
    const selectedTruck = reportTruckSelect.value;
    const salidaValue = document.getElementById('reportSalida').value;
    const entradaValue = document.getElementById('reportEntrada').value;

    let { start, end } = getWeekBounds(salidaValue || entradaValue || new Date());

    if (!selectedTruck) {
        movementWeekList.innerHTML = '<div class="empty-state">Selecciona un vehículo para ver los movimientos de la semana.</div>';
        movementWeekLabel.textContent = 'Selecciona un vehículo';
        return;
    }

    const filtered = records.filter(record => {
        if (record.truck !== selectedTruck) return false;

        const t = new Date(record.date);
        return t >= start && t <= end;
    }).sort((a, b) => new Date(a.date) - new Date(b.date));

    movementWeekLabel.textContent = `Semana: ${start.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })} - ${end.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}`;

    if (!filtered.length) {
        movementWeekList.innerHTML = '<div class="empty-state">No hay movimientos para este vehículo en la semana seleccionada.</div>';
        return;
    }

    movementWeekList.innerHTML = filtered.map(record => {
        const images = getImagesForRecord(record);
        const imagesMarkup = images.length ? `
            <div class="movement-images">
                ${images.slice(0, 3).map(img => `<img src="${img}" alt="Movimiento ${record.truck}" data-zoom="${img}">`).join('')}
            </div>
        ` : '';

        return `
            <article class="movement-week-item" data-record-id="${record.id}">
                <div class="movement-week-item-header">
                    <strong>${record.event}</strong>
                    <span class="event ${record.event === 'Salida' ? 'out' : 'in'}">${record.event}</span>
                </div>

                <div class="meta">
                    <span>📍 ${record.destination || 'Sin destino'}</span>
                    <span>👤 ${record.driver}</span>
                    <span>🕒 ${formatDate(record.date)}</span>
                </div>

                <div class="meta">
                    <span>Estado: ${record.condition || 'Sin novedades'}</span>
                </div>

                ${imagesMarkup}
            </article>
        `;
    }).join('');

    movementWeekList.querySelectorAll('img[data-zoom]').forEach(img => {
        img.addEventListener('click', () => openLightbox(img.dataset.zoom, 'Imagen del movimiento'));
    });

    movementWeekList.querySelectorAll('.movement-week-item').forEach(item => {
        item.addEventListener('click', () => {
            const id = Number(item.dataset.recordId);
            const record = records.find(r => r.id === id);
            if (record) openRecordDetail(record);
        });
    });
}

document.getElementById('reportSalida').addEventListener('change', renderWeekMovements);
document.getElementById('reportEntrada').addEventListener('change', renderWeekMovements);
reportTruckSelect.addEventListener('change', renderWeekMovements);

function renderWeeklyReports() {
    weeklyReportList.innerHTML = '';

    if (!weeklyReports.length) {
        weeklyReportList.innerHTML = '<div class="empty-state">No hay informes semanales guardados aún.</div>';
        return;
    }

    weeklyReports.forEach((report) => {
        const autoTime = report.horometro || getTimeFromDatetimeRange(report.salida, report.entrada);

        const totalMinutes = getDurationMinutes(report.salida, report.entrada);
        const durationText = formatDuration(totalMinutes);
        const compareText = totalMinutes !== null
            ? `Comparación salida vs entrada: ${durationText} de duración`
            : 'Sin comparación disponible';

        const card = document.createElement('article');
        card.className = 'weekly-card';

        card.innerHTML = `
            <div class="weekly-head">
                <h3>${report.route || 'Ruta sin nombre'}</h3>
                <button type="button" class="btn-secondary" data-action="edit-report" data-id="${report.id}">Editar</button>
            </div>

            <div class="weekly-meta">
                <span>Vehículo: <strong>${report.truck || 'Sin vehículo'}</strong></span>
                <span>Chofer: <strong>${report.driver || 'Sin conductor'}</strong></span>
                <span>Salida: ${formatDateTimeLocal(report.salida)}</span>
                <span>Entrada: ${formatDateTimeLocal(report.entrada)}</span>
            </div>

            <div class="weekly-metrics">
                <div class="weekly-metric">
                    <span>Tiempo recorrido</span>
                    <strong>${formatMetric(autoTime, 'time')}</strong>
                </div>
                <div class="weekly-metric">
                    <span>Distancia</span>
                    <strong>${formatMetric(report.distancia, 'km')}</strong>
                </div>
                <div class="weekly-metric">
                    <span>Máx. velocidad</span>
                    <strong>${formatMetric(report.maxVelocidad, 'kmh')}</strong>
                </div>
                <div class="weekly-metric">
                    <span>Excesos 90+</span>
                    <strong>${report.excesosVelocidad ?? 0} veces</strong>
                </div>
                <div class="weekly-metric">
                    <span>Frenada fuerte</span>
                    <strong>${report.frenadaFuerte ?? 0}</strong>
                </div>
                <div class="weekly-metric">
                    <span>Aceleración fuerte</span>
                    <strong>${report.aceleracionFuerte ?? 0}</strong>
                </div>
            </div>

            <div class="compare-box">
                <strong>Comparación:</strong> ${compareText}
            </div>

            <div class="compare-box" style="margin-top:10px;">
                <strong>Daños / observaciones:</strong> ${report.damageNotes || 'Sin observaciones'}
            </div>
        `;

        const editBtn = card.querySelector('[data-action="edit-report"]');
        editBtn.addEventListener('click', () => fillWeeklyReportForm(report.id));

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-secondary';
        deleteBtn.textContent = 'Eliminar';
        deleteBtn.style.marginTop = '12px';
        deleteBtn.addEventListener('click', () => {
            weeklyReports = weeklyReports.filter(item => item.id !== report.id);
            saveWeeklyReports();
            renderWeeklyReports();
        });

        card.appendChild(deleteBtn);
        weeklyReportList.appendChild(card);
    });
}

function fillWeeklyReportForm(id) {
    const report = weeklyReports.find(item => item.id === id);
    if (!report) return;

    document.getElementById('reportId').value = String(report.id);
    document.getElementById('reportTruck').dataset.value = report.truck || '';
    syncReportTruckOptions();
    document.getElementById('reportRoute').value = report.route || '';
    document.getElementById('reportDriver').value = report.driver || '';
    document.getElementById('reportSalida').value = report.salida || '';
    document.getElementById('reportEntrada').value = report.entrada || '';
    document.getElementById('reportHorometro').value = report.horometro || '';
    document.getElementById('reportDistancia').value = report.distancia || '';
    document.getElementById('reportMaxVelocidad').value = report.maxVelocidad || '';
    document.getElementById('reportExcesosVelocidad').value = report.excesosVelocidad || '';
    document.getElementById('reportFrenadaFuerte').value = report.frenadaFuerte || '';
    document.getElementById('reportAceleracionFuerte').value = report.aceleracionFuerte || '';
    document.getElementById('reportDamageNotes').value = report.damageNotes || '';

    renderWeekMovements();
}

weeklyReportForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const salida = document.getElementById('reportSalida').value;
    const entrada = document.getElementById('reportEntrada').value;

    const payload = {
        id: Number(document.getElementById('reportId').value) || Date.now(),
        truck: document.getElementById('reportTruck').value,
        route: document.getElementById('reportRoute').value.trim(),
        driver: document.getElementById('reportDriver').value.trim(),
        salida,
        entrada,
        horometro: document.getElementById('reportHorometro').value || getTimeFromDatetimeRange(salida, entrada),
        distancia: document.getElementById('reportDistancia').value.trim(),
        maxVelocidad: document.getElementById('reportMaxVelocidad').value.trim(),
        excesosVelocidad: Number(document.getElementById('reportExcesosVelocidad').value || 0),
        frenadaFuerte: Number(document.getElementById('reportFrenadaFuerte').value || 0),
        aceleracionFuerte: Number(document.getElementById('reportAceleracionFuerte').value || 0),
        damageNotes: document.getElementById('reportDamageNotes').value.trim()
    };

    if (!payload.truck) {
        alert('Debes seleccionar un vehículo para guardar el informe semanal.');
        return;
    }

    const existingIndex = weeklyReports.findIndex(item => item.id === payload.id);
    if (existingIndex >= 0) {
        weeklyReports[existingIndex] = payload;
    } else {
        weeklyReports.unshift(payload);
    }

    saveWeeklyReports();
    renderWeeklyReports();

    weeklyReportForm.reset();
    document.getElementById('reportId').value = '';
    syncReportTruckOptions();
    renderWeekMovements();
});

function getPeriodLabel(date, type) {
    const newDate = new Date(date);

    if (type === 'weekly') {
        const day = newDate.getDay();
        const diffToMonday = (day === 0 ? -6 : 1 - day);
        const startOfWeek = new Date(newDate);
        startOfWeek.setDate(newDate.getDate() + diffToMonday);
        startOfWeek.setHours(0, 0, 0, 0);

        return `Semana: ${startOfWeek.toISOString().slice(0, 10)}`;
    }

    const monthLabel = new Intl.DateTimeFormat('es-ES', {
        month: 'long',
        year: 'numeric'
    }).format(newDate);

    return monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1);
}

function getGroupedReports(items, type) {
    const groups = new Map();

    items.forEach((item) => {
        const date = new Date(item.date);

        if (type === 'weekly') {
            const day = date.getDay();
            const diffToMonday = (day === 0 ? -6 : 1 - day);
            const startOfWeek = new Date(date);
            startOfWeek.setDate(date.getDate() + diffToMonday);
            startOfWeek.setHours(0, 0, 0, 0);

            const key = startOfWeek.toISOString().slice(0, 10);
            const label = `Semana: ${key}`;
            if (!groups.has(key)) groups.set(key, { label, items: [] });
            groups.get(key).items.push(item);
        } else {
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            const label = getPeriodLabel(date, 'monthly');
            if (!groups.has(key)) groups.set(key, { label, items: [] });
            groups.get(key).items.push(item);
        }
    });

    return [...groups.values()];
}

function buildSummary(filtered) {
    const salida = filtered.filter(item => item.event === 'Salida').length;
    const entrada = filtered.filter(item => item.event === 'Entrada').length;
    const daños = filtered.filter(item => hasDamage(item.condition)).length;

    return {
        total: filtered.length,
        salida,
        entrada,
        daños
    };
}

function escapeCSV(value) {
    const text = String(value ?? '');
    return `"${text.replace(/"/g, '""')}"`;
}

function renderGeneratedReport() {
    const start = reportStart.value;
    const end = reportEnd.value;
    const type = reportRangeType.value;

    if (!start || !end) {
        reportSummary.innerHTML = '';
        generatedReport.innerHTML = '<div class="empty-state">Selecciona un rango de fechas.</div>';
        exportReportBtn.hidden = true;
        return;
    }

    const startDate = new Date(`${start}T00:00:00`);
    const endDate = new Date(`${end}T23:59:59`);
    const filtered = records.filter((item) => {
        const itemDate = new Date(item.date);
        return itemDate >= startDate && itemDate <= endDate;
    });

    generatedReportData = filtered;

    const summary = buildSummary(filtered);

    reportSummary.innerHTML = `
        <div class="summary-card">
            <div class="label">Total</div>
            <div class="value">${summary.total}</div>
        </div>
        <div class="summary-card">
            <div class="label">Salidas</div>
            <div class="value">${summary.salida}</div>
        </div>
        <div class="summary-card">
            <div class="label">Entradas</div>
            <div class="value">${summary.entrada}</div>
        </div>
        <div class="summary-card">
            <div class="label">Daños</div>
            <div class="value">${summary.daños}</div>
        </div>
    `;

    if (!filtered.length) {
        generatedReport.innerHTML = '<div class="empty-state">No hay registros para este período.</div>';
        exportReportBtn.hidden = true;
        return;
    }

    const groups = getGroupedReports(filtered, type);

    generatedReport.innerHTML = groups.map((group) => {
        const rows = group.items.map((item) => `
            <tr>
                <td>${formatDate(item.date)}</td>
                <td>${item.truck}</td>
                <td>${item.driver}</td>
                <td>${item.event}</td>
                <td>${item.destination || 'Sin destino'}</td>
                <td>${item.condition || 'Sin novedades'}</td>
            </tr>
        `).join('');

        return `
            <div class="report-group">
                <h4 class="report-group-title">${group.label}</h4>
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Camión</th>
                            <th>Chofer</th>
                            <th>Evento</th>
                            <th>Destino</th>
                            <th>Observación</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows}
                    </tbody>
                </table>
            </div>
        `;
    }).join('');

    exportReportBtn.hidden = false;
}

reportGeneratorForm.addEventListener('submit', (event) => {
    event.preventDefault();
    renderGeneratedReport();
});

exportReportBtn.addEventListener('click', () => {
    if (!generatedReportData.length) return;

    const rows = [
        ['Fecha', 'Camión', 'Chofer', 'Evento', 'Destino', 'Observación'].join(';'),
        ...generatedReportData.map(item =>
            [
                formatDate(item.date),
                item.truck,
                item.driver,
                item.event,
                item.destination || '',
                item.condition || 'Sin novedades'
            ].map(value => escapeCSV(value)).join(';')
        )
    ];

    const blob = new Blob(['\uFEFF' + rows.join('\n')], {
        type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `reporte-${reportRangeType.value}-${reportStart.value}-${reportEnd.value}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
});

reportGeneratorForm.addEventListener('reset', () => {
    setTimeout(() => {
        reportSummary.innerHTML = '';
        generatedReport.innerHTML = '<div class="empty-state">Selecciona un rango de fechas para generar un reporte.</div>';
        exportReportBtn.hidden = true;
    }, 0);
});

function setDefaultReportRange() {
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - 30);

    reportStart.value = start.toISOString().slice(0, 10);
    reportEnd.value = today.toISOString().slice(0, 10);
}

function updateTheme() {
    const dark = document.documentElement.dataset.theme === 'dark';
    themeToggle.textContent = dark ? '☀️ Modo Claro' : '🌙 Modo Oscuro';
    themeToggle.setAttribute('aria-label', dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
}

themeToggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;

    try {
        localStorage.setItem('fleet-theme', next);
    } catch {}

    updateTheme();
});

async function init() {
    try {
        records = await loadRecordsFromDB();
    } catch (error) {
        console.error('No se pudo cargar el historial de movimientos.', error);
        records = [];
    }

    try {
        drivers = await loadDriversFromDB();
    } catch (error) {
        console.error('No se pudo cargar el directorio de choferes.', error);
        drivers = [];
    }

    try {
        trucks = await loadTrucksFromDB();
    } catch (error) {
        console.error('No se pudo cargar el directorio de camiones.', error);
        trucks = [];
    }

    try {
        damageRecords = await loadDamageRecordsFromDB();
    } catch (error) {
        console.error('No se pudo cargar el registro de daños e incidentes.', error);
        damageRecords = [];
    }

    try {
        routes = await loadRoutesFromDB();
    } catch (error) {
        console.error('No se pudieron cargar las rutas:', error);
        routes = [];
    }

    try {
        responsiblePersons = await loadResponsiblePersonsFromDB();
    } catch (error) {
        console.error('No se pudieron cargar las personas responsables:', error);
        responsiblePersons = [];
    }

    for (const record of records) {
        try {
            await syncDamageFromMovement(record);
        } catch (error) {
            console.error('No se pudo sincronizar el movimiento con daños e incidencias:', error);
        }
    }

    if (window.SalvaMarSupabaseSync) {
        try {
            const localSnapshot = await exportAppData();
            const remoteData = await window.SalvaMarSupabaseSync.init(localSnapshot);
            if (remoteData) {
                try {
                    validateImportedData(remoteData);
                    await replaceAppData(remoteData);
                    records = remoteData.records;
                    drivers = remoteData.drivers;
                    trucks = remoteData.trucks;
                    damageRecords = remoteData.damages;
                    routes = remoteData.routes;
                    responsiblePersons = remoteData.responsiblePersons;
                    weeklyReports = remoteData.weeklyReports;
                    localStorage.setItem(WEEKLY_REPORT_KEY, JSON.stringify(weeklyReports));
                } catch (error) {
                    console.error('No se pudo aplicar la instantánea remota:', error);
                }
            }
        } catch (error) {
            console.error('No se pudo iniciar la sincronización:', error);
        }
    }

    try {
        const savedTheme = localStorage.getItem('fleet-theme');
        if (savedTheme === 'dark' || savedTheme === 'light') {
            document.documentElement.dataset.theme = savedTheme;
        }
    } catch {}

    syncReportTruckOptions();
    syncDamageTruckOptions();
    syncDestinationOptions();
    document.getElementById('damageRecordDate').value = getLocalDateTimeValue();
    setDefaultReportRange();
    render();
    renderDrivers();
    renderTrucks();
    renderRoutes();
    renderResponsiblePersons();
    syncMovementOptions();
    renderWeeklyReports();
    renderWeekMovements();
    renderGeneratedReport();
    updateTheme();
}

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(error => {
            console.error('No se pudo activar el modo offline:', error);
        });
    });
}

init();