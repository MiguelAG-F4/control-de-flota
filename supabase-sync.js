(function () {
    'use strict';

    const config = window.SALVA_MAR_SUPABASE || {};
    const statusElement = () => document.getElementById('supabaseSyncStatus');
    let client = null;
    let pushTimer = null;
    let channel = null;

    function setStatus(message, isError = false) {
        const status = statusElement();
        if (!status) return;
        status.textContent = message;
        status.hidden = !message;
        status.classList.toggle('is-error', isError);
    }

    function isConfigured() {
        return Boolean(config.url && config.publishableKey);
    }

    async function init(localSnapshot) {
        if (!isConfigured()) {
            setStatus('Sincronización en la nube no configurada.', true);
            return null;
        }
        if (!window.supabase?.createClient) {
            setStatus('No se pudo cargar el cliente de Supabase.', true);
            return null;
        }

        client = window.supabase.createClient(config.url, config.publishableKey, {
            auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
        });
        setStatus('Conectando con Supabase...');

        try {
            setStatus('Comprobando datos sincronizados...');
            const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('La conexión tardó demasiado.')), 15000);
            });
            const queryPromise = client
                .from('app_data')
                .select('payload, updated_at')
                .eq('id', 'shared')
                .maybeSingle();
            const { data, error } = await Promise.race([queryPromise, timeoutPromise]);
            if (error) throw error;

            if (data?.payload) {
                setStatus('Datos sincronizados desde la nube.');
                subscribe();
                return data.payload;
            }

            await push(localSnapshot);
            subscribe();
            return localSnapshot;
        } catch (error) {
            console.error('Error conectando con Supabase:', error);
            setStatus('No se pudo conectar con Supabase. Se continuará en modo local.', true);
            return null;
        }
    }

    async function push(snapshot) {
        if (!client) return false;
        if (!snapshot) return false;

        if (JSON.stringify(snapshot).length > 4 * 1024 * 1024) {
            setStatus('Guardando copia grande en la nube. Las imágenes podrían tardar más...', false);
        } else {
            setStatus('Guardando cambios en la nube...');
        }
        try {
            const updatedAt = new Date().toISOString();
            const { error } = await client
                .from('app_data')
                .upsert({
                    id: 'shared',
                    payload: snapshot,
                    updated_at: updatedAt
                }, { onConflict: 'id' });
            if (error) throw error;
            setStatus('Datos sincronizados.');
            return true;
        } catch (error) {
            console.error('Error sincronizando con Supabase:', error);
            setStatus('Los cambios no pudieron guardarse en la nube.', true);
            return false;
        }
    }

    function queuePush(snapshotProvider) {
        clearTimeout(pushTimer);
        pushTimer = setTimeout(async () => {
            if (typeof snapshotProvider === 'function') {
                await push(await snapshotProvider());
            }
        }, 350);
    }

    function subscribe() {
        if (!client || channel) return;
        channel = client.channel('app-data-sync')
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'app_data',
                filter: 'id=eq.shared'
            }, payload => {
                const remotePayload = payload.new?.payload;
                if (!remotePayload) return;
                setStatus('Datos actualizados desde otro dispositivo.');
                window.dispatchEvent(new CustomEvent('salva-mar:remote-data', {
                    detail: remotePayload
                }));
            })
            .subscribe();
    }

    function syncNow() {
        if (typeof window.exportAppData !== 'function') return Promise.resolve(false);
        return window.exportAppData().then(push).catch(error => {
            console.error('Error preparando sincronización:', error);
            setStatus('No se pudo preparar la sincronización.', true);
            return false;
        });
    }

    window.SalvaMarSupabaseSync = {
        init,
        push,
        queuePush,
        syncNow,
        setStatus
    };
})();
