export type Role = 'Requester' | 'Admin'

export type RequestStatus = 'Submitted' | 'Accepted' | 'Rejected'

export interface User {
  id: number
  name: string
  email: string
  role: Role
}

export interface LocationOption {
  id: number
  name: string
}

export interface RequestSummary {
  id: number
  reference: string
  status: RequestStatus
  requesterName: string
  region: string
  site: string
  building: string
  /** UK local clock time with no time zone, for example "2026-12-14T09:00:00". */
  startAt: string
  endAt: string
  /** UTC timestamp. */
  createdAt: string
}

export interface RequestDetail extends RequestSummary {
  requesterEmail: string
  costCode: string
  budgetHolderName: string
  budgetHolderEmail: string
  sinkRequired: boolean
  couchRequired: boolean
  additionalRequirements: string | null
  updatedAt: string
  decidedByName: string | null
  decidedAt: string | null
  decisionReason: string | null
}

export interface CreateRequestBody {
  costCode: string
  budgetHolderName: string
  budgetHolderEmail: string
  buildingId: number
  startAt: string
  endAt: string
  sinkRequired: boolean
  couchRequired: boolean
  additionalRequirements: string
  termsAccepted: boolean
}

export interface DecisionResult {
  request: RequestDetail
  emailSent: boolean
}

export interface AdminListFilters {
  search: string
  status: RequestStatus | ''
  regionId: string
  sort: 'submitted' | 'start'
  dir: 'asc' | 'desc'
}