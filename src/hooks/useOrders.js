import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getAllOrders, getOrdersByUser } from '../services/ordersApi'

// useOrders()                -> pesanan milik pengguna yang login
// useOrders({ all: true })   -> semua pesanan (untuk admin)
export function useOrders({ all = false } = {}) {
  const { user } = useAuth()
  const userId = user?.id
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const reload = useCallback(async () => {
    if (!all && !userId) return
    setLoading(true)
    try {
      setOrders(all ? await getAllOrders() : await getOrdersByUser(userId))
      setError(null)
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }, [all, userId])

  useEffect(() => {
    reload()
  }, [reload])

  return { orders, loading, error, reload }
}