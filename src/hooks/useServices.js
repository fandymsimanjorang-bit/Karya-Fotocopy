import { useEffect, useState } from 'react'
import { getServices } from '../services/servicesApi'

export function useServices() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getServices().then(setServices).catch(setError).finally(() => setLoading(false))
  }, [])

  return { services, loading, error }
}