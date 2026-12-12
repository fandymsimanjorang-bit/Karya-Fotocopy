import { supabase } from '../lib/supabaseClient'

// Untuk pengunjung: hanya layanan aktif
export async function getServices() {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('is_active', true)
    .order('name')
  if (error) throw error
  return data
}

// Untuk admin: semua layanan, termasuk yang nonaktif
export async function getAllServices() {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .order('name')
  if (error) throw error
  return data
}

export async function upsertService(service) {
  const { data, error } = await supabase
    .from('services')
    .upsert(service)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteService(id) {
  const { error } = await supabase.from('services').delete().eq('id', id)
  if (error) throw error
}