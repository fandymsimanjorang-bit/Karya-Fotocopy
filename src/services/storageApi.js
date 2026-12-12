import { supabase } from '../lib/supabaseClient'

export async function uploadOrderFile(userId, file) {
  const namaAman = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const path = `${userId}/${Date.now()}-${namaAman}`
  const { error } = await supabase.storage.from('order-files').upload(path, file)
  if (error) throw error
  return path
}

export async function getSignedUrl(path) {
  const { data, error } = await supabase.storage
    .from('order-files')
    .createSignedUrl(path, 3600)
  if (error) throw error
  return data.signedUrl
}