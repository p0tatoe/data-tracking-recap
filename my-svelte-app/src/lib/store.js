import { writable } from 'svelte/store';

// Tracks which platforms have had data submitted
// TODO: Change this from local session state to a database query checking Supabase later
export const unlockedPlatforms = writable({});

// Holds the extracted data for rendering on the dashboards
export const platformData = writable({});
