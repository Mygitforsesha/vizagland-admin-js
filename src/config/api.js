export const API_BASE_URL = 'https://api.vizagland.com';

export const AUTH_TOKEN_KEY = 'auth_token';
export const AUTH_USER_KEY = 'auth_user';
export const AUTH_TOKEN_TYPE_KEY = 'token_type';

export const API_ENDPOINTS = {
  auth: {
    login: '/api/auth/login',
    logout: '/api/auth/logout',
    me: '/api/auth/me',
  },
  admin: {
    dashboard: '/api/admin/dashboard',
    properties: '/api/admin/properties',
    propertyApprove: (propertyId) => `/api/admin/properties/${propertyId}/approve`,
    propertyReject: (propertyId) => `/api/admin/properties/${propertyId}/reject`,
    propertyArchive: (propertyId) => `/api/admin/properties/${propertyId}/archive`,
    propertyRestore: (propertyId) => `/api/admin/properties/${propertyId}/restore`,
    propertyResolve: (propertyId) => `/api/admin/properties/${propertyId}/resolve`,
    propertyDetail: (propertyId) => `/api/admin/properties/${propertyId}`,
    propertyUpdate: (propertyId) => `/api/admin/properties/${propertyId}`,
    users: '/api/admin/users',
    user: (userId) => `/api/admin/users/${userId}`,
    userStatus: (userId) => `/api/admin/users/${userId}/status`,
    userPassword: (userId) => `/api/admin/users/${userId}/password`,
    propertyFields: '/api/admin/property-fields',
    propertyField: (id) => `/api/admin/property-fields/${id}`,
    activityLogs: '/api/admin/activity-logs',
    activityLogsExport: '/api/admin/activity-logs/export',
    reportsDashboard: '/api/admin/reports/dashboard',
    exports: '/api/admin/exports',
    exportDownload: (exportJobId) => `/api/admin/exports/${exportJobId}/download`,
    advertisements: '/api/admin/advertisements',
    advertisement: (advertisementId) => `/api/admin/advertisements/${advertisementId}`,
    propertyImportTemplate: '/api/admin/property-imports/template',
    propertyImports: '/api/admin/property-imports',
    propertyImport: (propertyImportJobId) => `/api/admin/property-imports/${propertyImportJobId}`,
  },
  public: {
    propertyFormConfig: '/api/public/property-form-config',
    advertisements: '/api/public/advertisements',
  },
  properties: {
    detail: (propertyId) => `/api/properties/${propertyId}`,
    submitForReview: (propertyId) => `/api/properties/${propertyId}/submit-for-review`,
    uploadImage: (propertyId) => `/api/properties/${propertyId}/images`,
  },
  propertyMedia: {
    deleteImage: (propertyImageId) => `/api/property-images/${propertyImageId}`,
    deleteDocument: (propertyDocumentId) => `/api/property-documents/${propertyDocumentId}`,
  },
  profile: {
    root: '/api/profile',
    password: '/api/profile/password',
  },
  notifications: {
    root: '/api/notifications',
    readAll: '/api/notifications/read-all',
    read: (notificationId) => `/api/notifications/${notificationId}/read`,
    delete: (notificationId) => `/api/notifications/${notificationId}`,
  },
};
