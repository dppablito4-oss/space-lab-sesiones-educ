/** Offline-first persistence and cloud reconciliation for PlanningContainer v1. */
const PlanningRepository = (() => {
    'use strict';

    const validationErrors = typeof module !== 'undefined' && module.exports
        ? require('../core/validation-errors.js')
        : window.SpaceLabValidationErrors;
    const accounts = typeof module !== 'undefined' && module.exports
        ? require('../core/account-storage.js') : window.AccountStorage;

    const STORAGE_KEY = 'spacelab_planning_containers';
    const clone = value => JSON.parse(JSON.stringify(value));
    const timestamp = value => {
        const parsed = Date.parse(value || '');
        return Number.isNaN(parsed) ? 0 : parsed;
    };

    function createRecord(container, lastSaved, synced = false) {
        return {
            id: container.id,
            schemaVersion: container.schemaVersion,
            revision: container.revision,
            status: container.status,
            title: container.identity.title,
            planningType: container.identity.planningType,
            level: container.identity.level,
            containerData: clone(container),
            lastSaved,
            deletedAt: null,
            synced
        };
    }

    function create(options = {}) {
        const storage = options.storage || (typeof localStorage !== 'undefined' ? localStorage : null);
        const validator = options.validator
            || (typeof PlanningContainerV2 !== 'undefined' ? PlanningContainerV2 : null)
            || (typeof PlanningContainer !== 'undefined' ? PlanningContainer : null);
        const cloud = options.cloud || (typeof window !== 'undefined' ? window.SupabaseClient : null);
        const now = options.now || (() => new Date().toISOString());
        const currentOwner = () => accounts.userId(cloud);
        const storageKey = () => accounts.key(STORAGE_KEY, currentOwner());
        if (!storage) throw new Error('PlanningRepository requiere almacenamiento local.');
        if (!validator || typeof validator.validate !== 'function') throw new Error('PlanningRepository requiere PlanningContainer.');

        function readAll(includeDeleted = false) {
            try {
                const records = JSON.parse(storage.getItem(storageKey()) || '[]');
                if (!Array.isArray(records)) return [];
                return clone(includeDeleted ? records : records.filter(record => !record.deletedAt));
            } catch (error) {
                console.error('[PlanningRepository] No se pudo leer el almacenamiento local:', error);
                return [];
            }
        }

        function writeAll(records) {
            try {
                storage.setItem(storageKey(), JSON.stringify(records));
                return true;
            } catch (error) {
                console.error('[PlanningRepository] No se pudo guardar (almacenamiento lleno o bloqueado):', error);
                if (error && (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
                    if (typeof window !== 'undefined' && window.Toast?.warning) {
                        window.Toast.warning('Almacenamiento local lleno. Sincroniza o libera espacio antes de guardar tu planificación.');
                    }
                }
                return false;
            }
        }

        function list() {
            return readAll(false)
                .sort((left, right) => timestamp(right.lastSaved) - timestamp(left.lastSaved))
                .map(record => clone(record.containerData));
        }

        function get(id) {
            const record = readAll(false).find(item => item.id === id);
            return record ? clone(record.containerData) : null;
        }

        function save(container) {
            const result = validator.validate(container);
            if (!result.valid) throw new TypeError(`PlanningContainer inválido: ${validationErrors.formatValidationErrors(result.errors)}`);
            const records = readAll(true);
            const index = records.findIndex(item => item.id === container.id);
            const record = createRecord(container, now(), false);
            if (index >= 0) records[index] = record;
            else records.unshift(record);
            if (!writeAll(records)) {
                throw new Error('No se pudo guardar la planificación en el almacenamiento local.');
            }
            return clone(container);
        }

        function remove(id) {
            const records = readAll(true);
            const index = records.findIndex(item => item.id === id);
            if (index < 0) return false;
            const removedAt = now();
            records[index] = { ...records[index], deletedAt: removedAt, lastSaved: removedAt, synced: false };
            return writeAll(records);
        }

        async function sync() {
            const ownerId = currentOwner();
            if (!cloud || typeof cloud.getPlanningRecordsCloud !== 'function' || typeof cloud.savePlanningRecordCloud !== 'function') {
                return { synced: false, reason: 'cloud_unavailable', records: readAll(false).length };
            }
            if (!ownerId || (await cloud.getCurrentUser())?.id !== ownerId) {
                return { synced: false, reason: 'authentication_required', records: readAll(false).length };
            }
            accounts.assertCurrent(cloud, ownerId);

            const localRecords = readAll(true);
            const original = new Map(localRecords.map(record => [record.id, JSON.stringify(record)]));
            const receivedCloudRecords = await cloud.getPlanningRecordsCloud(ownerId);
            accounts.assertCurrent(cloud, ownerId);
            const cloudRecords = receivedCloudRecords.filter(record => {
                const result = validator.validate(record?.containerData);
                if (!result.valid) {
                    console.warn(`[PlanningRepository] Se ignoró el registro remoto inválido "${record?.id || 'sin-id'}".`);
                    return false;
                }
                return true;
            });
            const localById = new Map(localRecords.map(record => [record.id, record]));
            const cloudById = new Map(cloudRecords.map(record => [record.id, record]));
            const ids = new Set([...localById.keys(), ...cloudById.keys()]);
            const reconciled = [];
            let uploaded = 0;
            let downloaded = 0;

            for (const id of ids) {
                accounts.assertCurrent(cloud, ownerId);
                const localRecord = localById.get(id);
                const cloudRecord = cloudById.get(id);
                let winner;
                if (!localRecord) {
                    winner = { ...clone(cloudRecord), synced: true };
                    downloaded += 1;
                } else if (!cloudRecord) {
                    if (localRecord.synced) {
                        // Un registro previamente sincronizado que desaparece de la nube
                        // fue purgado por una operación administrativa. No se resucita.
                        continue;
                    }
                    winner = clone(localRecord);
                    if (await cloud.savePlanningRecordCloud(winner, ownerId) === false) throw new Error('No se pudo sincronizar la planificación.');
                    winner.synced = true;
                    uploaded += 1;
                } else if (timestamp(cloudRecord.lastSaved) > timestamp(localRecord.lastSaved)) {
                    winner = { ...clone(cloudRecord), synced: true };
                    downloaded += 1;
                } else {
                    winner = clone(localRecord);
                    if (!localRecord.synced || timestamp(localRecord.lastSaved) > timestamp(cloudRecord.lastSaved)) {
                        if (await cloud.savePlanningRecordCloud(winner, ownerId) === false) throw new Error('No se pudo sincronizar la planificación.');
                        uploaded += 1;
                    }
                    winner.synced = true;
                }
                reconciled.push(winner);
            }

            accounts.assertCurrent(cloud, ownerId);
            for (const record of readAll(true)) {
                if (JSON.stringify(record) !== original.get(record.id)) {
                    const index = reconciled.findIndex(item => item.id === record.id);
                    if (index >= 0) reconciled[index] = record;
                    else reconciled.push(record);
                }
            }
            reconciled.sort((left, right) => timestamp(right.lastSaved) - timestamp(left.lastSaved));
            if (!writeAll(reconciled)) {
                return {
                    synced: false, reason: 'storage_full', uploaded, downloaded,
                    rejected: receivedCloudRecords.length - cloudRecords.length,
                    records: readAll(false).length
                };
            }
            return {
                synced: true, uploaded, downloaded,
                rejected: receivedCloudRecords.length - cloudRecords.length,
                records: reconciled.filter(record => !record.deletedAt).length
            };
        }

        return { list, get, save, remove, sync, readAll: includeDeleted => readAll(Boolean(includeDeleted)) };
    }

    return { STORAGE_KEY, create };
})();

if (typeof window !== 'undefined') window.PlanningRepository = PlanningRepository;
if (typeof module !== 'undefined' && module.exports) module.exports = PlanningRepository;
