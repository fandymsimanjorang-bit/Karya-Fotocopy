import { supabase } from '../lib/supabaseClient'

const SELECT = '*, services(name)'

export async function createOrder(order) {
  const { data, error } = await supabase
    .from('orders')
    .insert(order)
    .select()
    .single()
  if (error) throw error
  return data
}

// Pesanan milik satu pengguna
export async function getOrdersByUser(userId) {
  const { data, error } = await supabase
    .from('orders')
    .select(SELECT)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

// Semua pesanan (hanya berhasil untuk admin, diatur oleh RLS)
export async function getAllOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select(SELECT)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function updateOrderStatus(id, status) {
  const { error } = await supabase.from('orders').update({ status }).eq('id', id)
  if (error) throw error
}