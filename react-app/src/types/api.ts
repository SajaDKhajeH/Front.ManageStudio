/**
 * API DTO interfaces generated from backend studio project.
 * These mirror the backend Result<T> shape and endpoint DTOs.
 * Auto-generated from Studio.Application feature responses.
 */

// Base response wrapper matching backend Result<T>
export interface Result<T> {
  success: boolean
  message: string
  data: T
}

// Authentication DTOs
export interface LoginRequest {
  username: string
  password: string
  // captcha?: string // if captcha enabled
}

export interface LoginResponse {
  token: string
  user: {
    id: string
    name: string
    role: string
    roleId: string
  }
  expiresAt: string
}

export interface CaptchaImage {
  id: string
  imgDataUrl: string // base64 encoded
}

export interface VerifyOtpRequest {
  phone: string
  otpCode: string
}

export interface VerifyOtpResponse {
  success: boolean
  token?: string
}

// Project DTOs
export interface ProjectTimeDto {
  id: string
  date: string // Jalali "YYYY/MM/DD"
  time: string // "HH:mm"
  locationId: string
  hallId: string
  rentalCost: number
}

export interface ProjectDto {
  id: string
  code: string
  familyId: string
  familyName: string
  projectTypeIds: string[] // comma-separated
  projectTimes: ProjectTimeDto[]
  teamMembers: TeamMemberDto[]
  photoInfo: PhotoVideoDto
  videoInfo: PhotoVideoDto
  albumInfo: AlbumDto
  equipment: string[]
  smsLogs: SmsLogDto[]
  invoices: InvoiceDto[]
  totalDebt: number
  remainingPayments: number
  steps: string
  designer: string
  editor: string
  albumDesigner: string
  creatorName: string
  createdDate: string // Jalali
}

export interface TeamMemberDto {
  id: string
  role: string
  name: string
  fee: number
}

export interface PhotoVideoDto {
  designer: string
  count: number
  folder: string // web-relative path
  durations?: string // comma-separated for videos
}

export interface AlbumDto {
  designer: string
  size: string // e.g., "10x15"
  type: string // e.g., "softcover"
  pageCounts: string // comma-separated
}

export interface SmsLogDto {
  id: string
  content: string
  timestamp: string // Gregorian or Jalali
  status: 'sent' | 'failed' | 'pending'
}

export interface InvoiceDto {
  id: string
  code: string
  amount: number
  paidAmount: number
  status: 'unpaid' | 'partial' | 'paid'
  issueDate: string // Jalali
}

// Query parameters and filters
export interface ProjectQuery {
  status?: 'all' | 'low' | 'urgent' | 'complete'
  designer?: string
  editor?: string
  albumDesigner?: string
  urgent?: boolean
  rulesSms?: boolean
  textSearch?: string
  creator?: string
}

export interface FamilyQuery {
  textSearch?: string
}

// Schedule DTOs
export interface ScheduleDto {
  id: string
  projectId: string
  time: string // "HH:mm"
  date: string // Jalali "YYYY/MM/DD"
  hallId: string
  isBlocked: boolean
  isOutOfRange: boolean
}

export interface CreateScheduleDto {
  projectId: string
  time: string
  date: string
  hallId: string
}

export interface UpdateScheduleDto {
  scheduleId: string
  time: string
  date: string
  hallId: string
}

export interface DeleteScheduleDto {
  scheduleId: string
  isConfirmedSendNotif: boolean
}

// Basic data DTOs
export interface ProjectTypeDto {
  id: string
  name: string
  code: string
}

export interface LocationDto {
  id: string
  name: string
  code: string
}

export interface HallDto {
  id: string
  name: string
  locationId: string
  capacity: number
  rentalCost: number
}

export interface AlbumSizeDto {
  id: string
  name: string
  code: string
}

export interface AlbumTypeDto {
  id: string
  name: string
  code: string
}

export interface ClipTypeDto {
  id: string
  name: string
  code: string
}

export interface ProjectEquipmentDto {
  id: string
  name: string
  code: string
}

export interface DesignerDto {
  id: string
  name: string
  role: string
}

export interface EditorDto {
  id: string
  name: string
  role: string
}

// Response wrappers for endpoints
export interface ProjectsWithDetailResponse {
  success: boolean
  data: ProjectDto[]
  count: number
  totalPages: number
}

export interface ProjectDetailResponse {
  success: boolean
  data: ProjectDto
}

export interface FamiliesListResponse {
  success: boolean
  data: FamilyDto[]
  count: number
}

export interface FamilyDetailResponse {
  success: boolean
  data: FamilyDto
}

export interface LocationsResponse {
  success: boolean
  data: LocationDto[]
}

export interface ProjectTypesResponse {
  success: boolean
  data: ProjectTypeDto[]
}

export interface SchedulesResponse {
  success: boolean
  data: ScheduleDto[]
}

// Error response
export interface ApiError {
  success: false
  message: string
  errors?: Record<string, string[]>
}