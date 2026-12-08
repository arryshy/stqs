import {createClient} from '@supabase/supabase-js'
export const sb=createClient(import.meta.env.VITE_SUPABASE_URL||'https://missing.supabase.co',import.meta.env.VITE_SUPABASE_ANON_KEY||'missing')
export const configured=!!import.meta.env.VITE_SUPABASE_URL
export const SITE=(import.meta.env.VITE_SITE_URL||window.location.origin).replace(/\/$/,'')
export const publicUrl=(id:string)=>`${SITE}/t/${id}`
export const qrUrl=(id:string)=>`${SITE}/q/${id}`
