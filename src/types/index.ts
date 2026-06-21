export type Priority = 'critical' | 'high' | 'medium' | 'low'
export type ItemStatus = 'new' | 'needs_action' | 'waiting' | 'done' | 'parked'
export type ItemType = 'task' | 'cost' | 'document' | 'follow_up' | 'decision' | 'reminder' | 'note'
export type Category =
  | 'estate'
  | 'finance'
  | 'pet_vet'
  | 'household'
  | 'mjw_creative'
  | 'work_admin'
  | 'personal'
  | 'other'

export type FollowUpStatus = 'active' | 'responded' | 'closed'

export interface LifeItem {
  id: string
  user_id: string
  title: string
  description: string | null
  category: Category
  item_type: ItemType
  priority: Priority
  status: ItemStatus
  due_date: string | null
  amount: number | null
  person: string | null
  next_action: string | null
  created_at: string
  updated_at: string
}

export interface Document {
  id: string
  user_id: string
  life_item_id: string | null
  title: string
  category: Category
  file_path: string
  file_type: string | null
  notes: string | null
  uploaded_at: string
}

export interface MoneyItem {
  id: string
  user_id: string
  title: string
  amount: number
  due_date: string | null
  recurring: boolean
  status: string
  proof_document_id: string | null
  notes: string | null
  created_at: string
}

export interface PeopleFollowup {
  id: string
  user_id: string
  person_name: string
  topic: string
  last_contact_date: string | null
  next_followup_date: string | null
  status: FollowUpStatus
  notes: string | null
  created_at: string
}

export const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'estate', label: 'Estate' },
  { value: 'finance', label: 'Finance' },
  { value: 'pet_vet', label: 'Pet / Vet' },
  { value: 'household', label: 'Household' },
  { value: 'mjw_creative', label: 'MJW Creative' },
  { value: 'work_admin', label: 'Work Admin' },
  { value: 'personal', label: 'Personal' },
  { value: 'other', label: 'Other' },
]

export const ITEM_TYPES: { value: ItemType; label: string }[] = [
  { value: 'task', label: 'Task' },
  { value: 'cost', label: 'Cost' },
  { value: 'document', label: 'Document' },
  { value: 'follow_up', label: 'Follow-Up' },
  { value: 'decision', label: 'Decision' },
  { value: 'reminder', label: 'Reminder' },
  { value: 'note', label: 'Note' },
]

export const PRIORITIES: { value: Priority; label: string; color: string }[] = [
  { value: 'critical', label: 'Critical', color: 'text-red-400' },
  { value: 'high', label: 'High', color: 'text-orange-400' },
  { value: 'medium', label: 'Medium', color: 'text-yellow-400' },
  { value: 'low', label: 'Low', color: 'text-green-400' },
]

export const STATUSES: { value: ItemStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'needs_action', label: 'Needs Action' },
  { value: 'waiting', label: 'Waiting' },
  { value: 'done', label: 'Done' },
  { value: 'parked', label: 'Parked' },
]
