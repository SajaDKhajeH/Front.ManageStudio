import axios, { AxiosInstance, AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios'

const apiClient: AxiosInstance = axios.create({
  baseURL: 'https://localhost:44393',
  withCredentials: true,
  timeout: 10000,
})

apiClient.interceptors.request.use(
  (config) => {
    return config
  },
  (error) => Promise.reject(error)
)

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response.data,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // TODO: Clear auth, redirect to login
    }
    return Promise.reject(error)
  }
)

// Project endpoints
export const projectApi = {
  getAllWithDetail: (query?: { [key: string]: string }): Promise<{ success: boolean; data: any; count: number }> =>
    apiClient.get('/api/Project/GetAllProjectsWithDetail', { params: query }),

  getDetail: (projectId: string): Promise<{ success: boolean; data: any }> =>
    apiClient.get(`/api/Project/GetDetail/${projectId}`),

  create: (payload: {
    familyId: string
    projectTypeIds: string[]
    projectTimes: any[]
    teamMembers: any[]
    photoInfo: any
    videoInfo: any
    albumInfo: any
    equipment: string[]
    smsLogs: any[]
    invoices: any[]
  }): Promise<{ success: boolean; data: any }> =>
    apiClient.post('/api/Project/Create', payload),

  update: (projectId: string, payload: {
    familyId: string
    projectTypeIds: string[]
    projectTimes: any[]
    teamMembers: any[]
    photoInfo: any
    videoInfo: any
    albumInfo: any
    equipment: string[]
    smsLogs: any[]
    invoices: any[]
  }): Promise<{ success: boolean; data: any }> =>
    apiClient.put(`/api/Project/Update/${projectId}`, payload),

  delete: (projectId: string): Promise<{ success: boolean; data: null }> =>
    apiClient.delete(`/api/Project/Delete/${projectId}`),
}

// Family endpoints
export const familyApi = {
  getAll: (search?: string): Promise<{ success: boolean; data: any; count: number }> =>
    apiClient.get('/api/Family/GetAll', { params: { search } }),

  getDetail: (familyId: string): Promise<{ success: boolean; data: any }> =>
    apiClient.get(`/api/Family/GetDetail/${familyId}`),

  create: (payload: { name: string; code: string; phone: string; tags: string[] }): Promise<{ success: boolean; data: any }> =>
    apiClient.post('/api/Family/Create', payload),

  update: (familyId: string, payload: { name: string; code: string; phone: string; tags: string[] }): Promise<{ success: boolean; data: any }> =>
    apiClient.put(`/api/Family/Update/${familyId}`, payload),

  delete: (familyId: string): Promise<{ success: boolean; data: null }> =>
    apiClient.delete(`/api/Family/Delete/${familyId}`),
}

// Basic Data endpoints
export const basicDataApi = {
  getProjectTypes: (): Promise<{ success: boolean; data: any[] }> =>
    apiClient.get('/api/BasicData/ProjectTypes'),

  getLocations: (): Promise<{ success: boolean; data: any[] }> =>
    apiClient.get('/api/BasicData/Locations'),

  getHalls: (locationId?: string): Promise<{ success: boolean; data: any[] }> =>
    apiClient.get('/api/BasicData/Halls', { params: { locationId } }),

  getAlbumSizes: (): Promise<{ success: boolean; data: any[] }> =>
    apiClient.get('/api/BasicData/AlbumSizes'),

  getAlbumTypes: (): Promise<{ success: boolean; data: any[] }> =>
    apiClient.get('/api/BasicData/AlbumTypes'),

  getClipTypes: (): Promise<{ success: boolean; data: any[] }> =>
    apiClient.get('/api/BasicData/ClipTypes'),

  getProjectEquipments: (): Promise<{ success: boolean; data: any[] }> =>
    apiClient.get('/api/BasicData/ProjectEquipments'),
}

// Schedule endpoints
export const scheduleApi = {
  getSchedulesOfProject: (params: { projectId: string; hallId?: string }): Promise<{ success: boolean; data: any[] }> =>
    apiClient.get('/api/Schedule/SchedulesOfProject', { params: params }),

  create: (payload: { projectId: string; time: string; date: string; hallId: string }): Promise<{ success: boolean; data: any }> =>
    apiClient.post('/api/Schedule/Create', payload),

  update: (payload: { scheduleId: string; time: string; date: string; hallId: string }): Promise<{ success: boolean; data: any }> =>
    apiClient.put('/api/Schedule/Update', payload),

  delete: (payload: { scheduleId: string; isConfirmedSendNotif: boolean }): Promise<{ success: boolean; data: null }> =>
    apiClient.delete('/api/Schedule/Delete', { params: {
      scheduleId: payload.scheduleId,
      isConfirmedSendNotif: payload.isConfirmedSendNotif,
    } }),
}

// Invoice endpoints
export const invoiceApi = {
  getInvoicesOfProject: (projectId: string): Promise<{ success: boolean; data: any[] }> =>
    apiClient.get('/api/Invoice/InvoicesOfProject', { params: { projectId } }),

  getDetail: (invoiceId: string): Promise<{ success: boolean; data: any }> =>
    apiClient.get(`/api/Invoice/Get/${invoiceId}`),

  createFactor: (projectId: string, amount: number): Promise<{ success: boolean; data: any }> =>
    apiClient.post('/api/Invoice/CreateFactor', { projectId, amount }),

  recordPayment: (invoiceId: string, paymentData: { amount: number; method: string; note?: string }): Promise<{ success: boolean; data: any }> =>
    apiClient.post('/api/Pay/PaymentsOfProject', { invoiceId, ...paymentData }),
}

// User/Role endpoints
export const userApi = {
  getAllByRole: (role: string): Promise<{ success: boolean; data: { id: string; name: string }[] }> =>
    apiClient.get(`/api/User/GetAllByRole/${role}`),

  getAllPhotographers: (): Promise<{ success: boolean; data: { id: string; name: string }[] }> =>
    apiClient.get('/api/User/GetAllPhotographers'),

  getAllVideographers: (): Promise<{ success: boolean; data: { id: string; name: string }[] }> =>
    apiClient.get('/api/User/GetAllVideographers'),

  getAllEditors: (): Promise<{ success: boolean; data: { id: string; name: string }[] }> =>
    apiClient.get('/api/User/GetAllEditors'),

  getAllDesigners: (): Promise<{ success: boolean; data: { id: string; name: string }[] }> =>
    apiClient.get('/api/User/GetAllDesigners'),
}

// Setting endpoints
export const settingApi = {
  getDefaultDeposit: (): Promise<{ success: boolean; data: number }> =>
    apiClient.get('/api/Setting/DefaultDepositAmount'),

  saveWorkingHours: (hours: { start: string; end: string; step: number }): Promise<{ success: boolean; data: null }> =>
    apiClient.put('/api/Setting/WorkingHours', hours),
}

// SMS endpoints
export const smsApi = {
  getMyFollowupsCount: (): Promise<{ success: boolean; data: { count: number } }> =>
    apiClient.get('/api/Track/MyFollowups/count'),

  getQueue: (): Promise<{ success: boolean; data: any[] }> =>
    apiClient.get('/api/SMS/Queue'),

  sendSms: (payload: { content: string; recipientIds: string[] }): Promise<{ success: boolean; data: any }> =>
    apiClient.post('/api/SMS/Send', payload),
}

// Report/Export endpoints
export const reportApi = {
  exportProjectsExcel: (): Promise<{ success: boolean; data: Blob; message: string }> =>
    apiClient.get('/api/Export/Projects', { responseType: 'blob' }),

  exportInvoiceExcel: (invoiceId: string): Promise<{ success: boolean; data: Blob; message: string }> =>
    apiClient.get(`/api/Export/Invoice/${invoiceId}`, { responseType: 'blob' }),
}

export default apiClient