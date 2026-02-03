import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { ApiSource, AiRole } from '../types';
import client from '../api/client';

export const useConfigStore = defineStore('config', () => {
    const sources = ref<ApiSource[]>([]);
    const roles = ref<AiRole[]>([]);

    async function fetchSources() {
        const res = await client.get<ApiSource[]>('/config/sources');
        sources.value = res.data;
    }

    async function fetchRoles() {
        const res = await client.get<AiRole[]>('/config/roles');
        roles.value = res.data;
    }

    async function addSource(source: Omit<ApiSource, 'id'>) {
        const res = await client.post<ApiSource>('/config/sources', source);
        sources.value.push(res.data);
        return res.data;
    }

    async function removeSource(id: number) {
        await client.delete(`/config/sources/${id}`);
        sources.value = sources.value.filter(s => s.id !== id);
    }

    async function updateRole(role: AiRole) {
        const res = await client.put<AiRole>('/config/roles', role);
        const idx = roles.value.findIndex(r => r.id === role.id);
        if (idx !== -1) roles.value[idx] = res.data;
        else roles.value.push(res.data);
    }

    return {
        sources,
        roles,
        fetchSources,
        fetchRoles,
        addSource,
        removeSource,
        updateRole
    };
});
