import { useEffect, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore'
import { db } from './firebase'
import { useCol } from './data'

export type Freq = 'weekly' | 'monthly' | 'yearly'

export interface Tag { id: string; name: string; color: string }
export interface Recurring {
  id: string; title: string; type: 'income' | 'expense'; amount: number
  categoryId: string | null; walletId: string; freq: Freq; nextDate: string
}
export interface Reminder {
  id: string; title: string; dueDate: string; amount: number; note: string; done: boolean
}

export interface ChecklistItem { id: string; name: string; cost: number }
export interface PlanState {
  fire: { monthlyExpense: number; monthlyInvest: number; returnRate: number; withdrawalRate: number }
  emergency: { multiplier: number; monthlyExpense: number; monthlySave: number }
  house: { price: number; dpPercent: number; interestRate: number; tenorYears: number; currentSaved: number; targetDate: string }
  car: { price: number; dpPercent: number; interestRate: number; tenorYears: number; currentSaved: number; targetDate: string }
  education: { childAge: number; targetAge: number; costToday: number; inflation: number; returnRate: number; currentSaved: number }
  wedding: { targetDate: string; currentSaved: number; items: ChecklistItem[] }
  vacation: { destination: string; targetDate: string; currentSaved: number; items: ChecklistItem[] }
  retirement: { currentAge: number; retireAge: number; lifeExpectancy: number; monthlyExpenseToday: number; inflation: number; returnRate: number; currentInvested: number }
}

export const DEFAULT_PLANS: PlanState = {
  fire: { monthlyExpense: 4500000, monthlyInvest: 3000000, returnRate: 9, withdrawalRate: 4 },
  emergency: { multiplier: 6, monthlyExpense: 0, monthlySave: 1500000 },
  house: { price: 650000000, dpPercent: 20, interestRate: 7.5, tenorYears: 15, currentSaved: 0, targetDate: '2029-12-01' },
  car: { price: 240000000, dpPercent: 25, interestRate: 4.5, tenorYears: 5, currentSaved: 0, targetDate: '2028-06-01' },
  education: { childAge: 3, targetAge: 18, costToday: 120000000, inflation: 8, returnRate: 9, currentSaved: 0 },
  wedding: {
    targetDate: '2028-01-01', currentSaved: 0,
    items: [
      { id: 'w1', name: 'Venue & Gedung', cost: 25000000 },
      { id: 'w2', name: 'Katering', cost: 35000000 },
      { id: 'w3', name: 'Dekorasi & MUA', cost: 18000000 },
      { id: 'w4', name: 'Dokumentasi', cost: 12000000 },
    ],
  },
  vacation: {
    destination: 'Bali', targetDate: '2027-07-01', currentSaved: 0,
    items: [
      { id: 'v1', name: 'Tiket PP', cost: 3500000 },
      { id: 'v2', name: 'Penginapan', cost: 3000000 },
      { id: 'v3', name: 'Makan & Transport', cost: 2000000 },
    ],
  },
  retirement: { currentAge: 25, retireAge: 55, lifeExpectancy: 80, monthlyExpenseToday: 5000000, inflation: 4, returnRate: 9, currentInvested: 0 },
}

export function useExtras(uid: string) {
  const [error, setError] = useState<string | null>(null)
  const tags = useCol<Tag>(uid, 'tags', setError)
  const recurring = useCol<Recurring>(uid, 'recurring', setError)
  const reminders = useCol<Reminder>(uid, 'reminders', setError)
  const [plans, setPlans] = useState<PlanState>(DEFAULT_PLANS)

  useEffect(
    () => onSnapshot(
      doc(db, 'users', uid, 'settings', 'plans'),
      (d) => setPlans({ ...DEFAULT_PLANS, ...(d.data() as Partial<PlanState> | undefined) }),
      () => {},
    ),
    [uid],
  )

  return {
    tags: tags.items,
    recurring: [...recurring.items].sort((a, b) => a.nextDate.localeCompare(b.nextDate)),
    reminders: [...reminders.items].sort((a, b) => Number(a.done) - Number(b.done) || a.dueDate.localeCompare(b.dueDate)),
    plans,
    error,
    ready: tags.ready && recurring.ready && reminders.ready,
  }
}

type ExtraCol = 'tags' | 'recurring' | 'reminders'
export const tambahExtra = (uid: string, k: ExtraCol, data: Record<string, unknown>) =>
  addDoc(collection(db, 'users', uid, k), data)
export const ubahExtra = (uid: string, k: ExtraCol, id: string, data: Record<string, unknown>) =>
  updateDoc(doc(db, 'users', uid, k, id), data)
export const hapusExtra = (uid: string, k: ExtraCol, id: string) =>
  deleteDoc(doc(db, 'users', uid, k, id))
export const simpanRencana = (uid: string, plans: PlanState) =>
  setDoc(doc(db, 'users', uid, 'settings', 'plans'), plans, { merge: true })

export function nextDueDate(dateStr: string, freq: Freq) {
  const d = new Date(`${dateStr}T00:00:00Z`)
  if (freq === 'weekly') d.setUTCDate(d.getUTCDate() + 7)
  else if (freq === 'yearly') d.setUTCFullYear(d.getUTCFullYear() + 1)
  else d.setUTCMonth(d.getUTCMonth() + 1)
  return d.toISOString().slice(0, 10)
}

export function monthsUntil(dateStr: string) {
  const diff = (new Date(`${dateStr}T00:00:00`).getTime() - Date.now()) / (30.4375 * 864e5)
  return Math.max(1, Math.ceil(diff))
}

export function pmtAnnuity(principal: number, annualRatePct: number, years: number) {
  const n = Math.max(1, Math.round(years * 12))
  const r = annualRatePct / 100 / 12
  if (principal <= 0) return 0
  if (r <= 0) return principal / n
  return (principal * (r * (1 + r) ** n)) / ((1 + r) ** n - 1)
}

export function requiredMonthlySaving(gap: number, annualRatePct: number, months: number) {
  if (gap <= 0) return 0
  const n = Math.max(1, months)
  const r = annualRatePct / 100 / 12
  if (r <= 0) return gap / n
  return (gap * r) / ((1 + r) ** n - 1)
}
