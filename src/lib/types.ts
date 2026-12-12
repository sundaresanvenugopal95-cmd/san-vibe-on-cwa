export interface Student {
  id: string
  fullName: string
  age: number
  gender: 'Male' | 'Female' | 'Other'
  contactNumber: string
  parentContact: string
  address: string
  program: string
  classes: string[]
  trainingType: 'Group' | 'Private' | 'Online'
  joiningDate: string
  monthlyFee: number
  status: 'active' | 'inactive'
  attendanceCount: number
  totalClasses: number
  notes: string
}

export interface Program {
  id: string
  name: string
  description: string
  instructor: string
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels'
  schedule: string
  duration: number
  fee: number
  capacity: number
  enrolled: number
  status: 'active' | 'inactive'
}

export interface AttendanceRecord {
  id: string
  studentId: string
  studentName: string
  program: string
  date: string
  status: 'present' | 'absent' | 'late'
}

export interface Payment {
  id: string
  studentId: string
  studentName: string
  amount: number
  method: 'Cash' | 'UPI' | 'Card' | 'Bank Transfer'
  date: string
  status: 'paid' | 'partial' | 'pending'
  transactionId: string
  notes: string
  createdBy?: string
  createdByName?: string
}

export interface Staff {
  id: string
  name: string
  email: string
  phone: string
  role: 'Admin' | 'Staff' | 'Instructor'
  status: 'active' | 'inactive'
  joinedDate: string
}

export interface StudioSettings {
  name: string
  tagline: string
  email: string
  phone: string
  address: string
  currency: string
  lowAttendanceThreshold: number
  lateFee: number
}
