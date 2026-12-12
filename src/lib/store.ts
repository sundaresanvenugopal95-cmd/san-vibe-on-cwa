import { useCallback, useEffect, useState } from 'react'
import { api } from './api'
import type {
  Student,
  Program,
  AttendanceRecord,
  Payment,
  Staff,
  StudioSettings,
} from './types'

interface Collection<T extends { id: string }> {
  items: T[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
  create: (payload: Partial<T>) => Promise<T>
  update: (id: string, payload: Partial<T>) => Promise<T>
  remove: (id: string) => Promise<void>
}

export function useCollection<T extends { id: string }>(
  path: string,
): Collection<T> {
  const [items, setItems] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await api.get<T[]>(path)
      setItems(data)
      setError(null)
    } catch (e) {
      const message =
        (e as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to load data'
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [path])

  useEffect(() => {
    refetch()
  }, [refetch])

  const create = useCallback(
    async (payload: Partial<T>) => {
      const { data } = await api.post<T>(path, payload)
      setItems((prev) => [data, ...prev])
      return data
    },
    [path],
  )

  const update = useCallback(
    async (id: string, payload: Partial<T>) => {
      const { data } = await api.patch<T>(`${path}/${id}`, payload)
      setItems((prev) => prev.map((i) => (i.id === id ? data : i)))
      return data
    },
    [path],
  )

  const remove = useCallback(
    async (id: string) => {
      await api.delete(`${path}/${id}`)
      setItems((prev) => prev.filter((i) => i.id !== id))
    },
    [path],
  )

  return { items, loading, error, refetch, create, update, remove }
}

export const useStudents = () => useCollection<Student>('/students')
export const usePrograms = () => useCollection<Program>('/programs')
export const usePayments = () => useCollection<Payment>('/payments')
export const useStaff = () => useCollection<Staff>('/staff')

export type MarkInput = {
  studentId: string
  studentName: string
  program: string
  date: string
  status: 'present' | 'absent' | 'late'
}

export function useAttendance() {
  const base = useCollection<AttendanceRecord>('/attendance')
  const { refetch } = base

  const mark = useCallback(
    async (payload: MarkInput) => {
      await api.post('/attendance/mark', payload)
      await refetch()
    },
    [refetch],
  )

  return { ...base, mark }
}

export function useSettings() {
  const [settings, setSettings] = useState<StudioSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await api.get<StudioSettings>('/settings')
      setSettings(data)
      setError(null)
    } catch (e) {
      const message =
        (e as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to load settings'
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refetch()
  }, [refetch])

  const save = useCallback(async (payload: StudioSettings) => {
    const { data } = await api.put<StudioSettings>('/settings', payload)
    setSettings(data)
    return data
  }, [])

  return { settings, loading, error, refetch, save }
}
