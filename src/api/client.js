const BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');

export const api = {
  getToken: () => localStorage.getItem('token'),
  getUser: () => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  },
  setAuth: (tokens, user) => {
    localStorage.setItem('token', tokens.access);
    localStorage.setItem('refresh', tokens.refresh);
    localStorage.setItem('user', JSON.stringify(user));
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refresh');
    localStorage.removeItem('user');
  },

  async request(endpoint, options = {}) {
    const token = api.getToken();
    const headers = { ...options.headers };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    let body = options.body;
    // If body is plain object and not FormData, convert to JSON
    if (body && !(body instanceof FormData) && typeof body === 'object') {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }

    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
        body,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errorMsg = data.errors || data.message || `HTTP Error ${response.status}`;
        throw new Error(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
      }

      return data;
    } catch (err) {
      console.error(`API Error [${endpoint}]:`, err);
      throw err;
    }
  },

  // Authentication
  auth: {
    login: (credentials) =>
      api.request('/authentication/login/', {
        method: 'POST',
        body: credentials,
      }),
    sendOtp: (email, role) =>
      api.request('/authentication/login/', {
        method: 'POST',
        body: { email, role, send_otp: true },
      }),
  },

  // Super Admin Endpoints
  superAdmin: {
    getDashboard: () => api.request('/super_admin/dashboard/'),

    // Hotel Admins
    getHotelAdmins: (search = '') =>
      api.request(`/super_admin/hotel-admins/${search ? `?search=${encodeURIComponent(search)}` : ''}`),
    getHotelAdmin: (id) => api.request(`/super_admin/hotel-admins/${id}/`),
    createHotelAdmin: (data) =>
      api.request('/super_admin/hotel-admin/create/', {
        method: 'POST',
        body: data,
      }),
    updateHotelAdmin: (id, data) =>
      api.request(`/super_admin/hotel-admins/${id}/`, {
        method: 'PUT',
        body: data,
      }),
    deleteHotelAdmin: (id) =>
      api.request(`/super_admin/hotel-admins/${id}/`, {
        method: 'DELETE',
      }),

    // Hotels
    getHotels: (search = '') =>
      api.request(`/super_admin/hotels/${search ? `?search=${encodeURIComponent(search)}` : ''}`),
    getHotel: (id) => api.request(`/super_admin/hotels/${id}/`),
    createHotel: (data) =>
      api.request('/super_admin/hotel/create/', {
        method: 'POST',
        body: data,
      }),
    updateHotel: (id, data) =>
      api.request(`/super_admin/hotels/${id}/`, {
        method: 'PUT',
        body: data,
      }),
    deleteHotel: (id) =>
      api.request(`/super_admin/hotels/${id}/`, {
        method: 'DELETE',
      }),
    assignHotel: (hotelId, hotelAdminId) =>
      api.request(`/super_admin/hotels/${hotelId}/assign/`, {
        method: 'POST',
        body: { hotel_admin_id: hotelAdminId },
      }),

    // Users
    getUsers: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return api.request(`/super_admin/users/${query ? `?${query}` : ''}`);
    },

    // Plans
    getPlans: () => api.request('/super_admin/plans/'),
    createPlan: (data) =>
      api.request('/super_admin/plans/create/', {
        method: 'POST',
        body: data,
      }),
    updatePlan: (id, data) =>
      api.request(`/super_admin/plans/${id}/`, {
        method: 'PUT',
        body: data,
      }),
    deletePlan: (id) =>
      api.request(`/super_admin/plans/${id}/`, {
        method: 'DELETE',
      }),

    // Plan Durations
    getPlanDurations: () => api.request('/super_admin/plan-durations/'),
    createPlanDuration: (data) =>
      api.request('/super_admin/plan-durations/create/', {
        method: 'POST',
        body: data,
      }),
    updatePlanDuration: (id, data) =>
      api.request(`/super_admin/plan-durations/${id}/`, {
        method: 'PUT',
        body: data,
      }),
    deletePlanDuration: (id) =>
      api.request(`/super_admin/plan-durations/${id}/`, {
        method: 'DELETE',
      }),

    // Profile & Change Password
    getProfile: () => api.request('/super_admin/profile/'),
    updateProfile: (data) =>
      api.request('/super_admin/profile/', {
        method: 'PUT',
        body: data,
      }),
    changePassword: (data) =>
      api.request('/super_admin/change-password/', {
        method: 'POST',
        body: data,
      }),
  },

  // Plans & Payments (for hotel admin)
  plans: {
    list: () => api.request('/hoteladmin/plans/'),
    createOrder: (plan_duration_id) =>
      api.request('/hoteladmin/payment/create-order/', {
        method: 'POST',
        body: { plan_duration_id },
      }),
    verifyPayment: (paymentData) =>
      api.request('/hoteladmin/payment/verify/', {
        method: 'POST',
        body: paymentData,
      }),
  },

  // Hotels & Floors (for hotel admin)
  hotels: {
    list: () => api.request('/hoteladmin/hotels/'),
    get: (id) => api.request(`/hoteladmin/hotels/${id}/`),
    getFloors: (hotelId) => api.request(`/hoteladmin/hotels/${hotelId}/floors/`),
  },

  // Rooms CRUD (for hotel admin)
  rooms: {
    list: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return api.request(`/hoteladmin/rooms/${query ? `?${query}` : ''}`);
    },
    get: (id) => api.request(`/hoteladmin/rooms/${id}/`),
    create: (data) =>
      api.request('/hoteladmin/rooms/', {
        method: 'POST',
        body: data,
      }),
    update: (id, data) =>
      api.request(`/hoteladmin/rooms/${id}/`, {
        method: 'PUT',
        body: data,
      }),
    delete: (id) =>
      api.request(`/hoteladmin/rooms/${id}/`, {
        method: 'DELETE',
      }),
  },

  // Staff CRUD (for hotel admin)
  staff: {
    list: () => api.request('/hoteladmin/staff/'),
    get: (id) => api.request(`/hoteladmin/staff/${id}/`),
    create: (data) =>
      api.request('/hoteladmin/staff/', {
        method: 'POST',
        body: data,
      }),
    update: (id, data) =>
      api.request(`/hoteladmin/staff/${id}/`, {
        method: 'PUT',
        body: data,
      }),
    delete: (id) =>
      api.request(`/hoteladmin/staff/${id}/`, {
        method: 'DELETE',
      }),
    changePassword: (staffId, password) =>
      api.request(`/hoteladmin/staff/${staffId}/change-password/`, {
        method: 'POST',
        body: { password },
      }),
  },

  // Hotel Admin Dashboard
  hotelAdminDashboard: {
    getStats: () => api.request('/hoteladmin/dashboard/'),
  },

  // Guests CRUD & OTP
  guests: {
    list: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return api.request(`/hoteladmin/guests/${query ? `?${query}` : ''}`);
    },
    get: (id) => api.request(`/hoteladmin/guests/${id}/`),
    create: (data) =>
      api.request('/hoteladmin/guests/', {
        method: 'POST',
        body: data,
      }),
    update: (id, data) =>
      api.request(`/hoteladmin/guests/${id}/`, {
        method: 'PUT',
        body: data,
      }),
    delete: (id) =>
      api.request(`/hoteladmin/guests/${id}/`, {
        method: 'DELETE',
      }),
    generateOtp: (mobile, name = '') =>
      api.request('/hoteladmin/guests/generate-otp/', {
        method: 'POST',
        body: { mobile, name },
      }),
    verifyOtp: (mobile, otp) =>
      api.request('/hoteladmin/guests/verify-otp/', {
        method: 'POST',
        body: { mobile, otp },
      }),
  },

  // Guest Members CRUD
  guestMembers: {
    list: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return api.request(`/hoteladmin/guest-members/${query ? `?${query}` : ''}`);
    },
    get: (id) => api.request(`/hoteladmin/guest-members/${id}/`),
    create: (data) =>
      api.request('/hoteladmin/guest-members/', {
        method: 'POST',
        body: data,
      }),
    update: (id, data) =>
      api.request(`/hoteladmin/guest-members/${id}/`, {
        method: 'PUT',
        body: data,
      }),
    delete: (id) =>
      api.request(`/hoteladmin/guest-members/${id}/`, {
        method: 'DELETE',
      }),
  },

  // Hotel Admin Profile & Password
  hotelAdminProfile: {
    get: () => api.request('/hoteladmin/profile/'),
    update: (data) =>
      api.request('/hoteladmin/profile/', {
        method: 'PUT',
        body: data,
      }),
    changePassword: (data) =>
      api.request('/hoteladmin/change-password/', {
        method: 'POST',
        body: data,
      }),
  },

  // Staff Profile
  staffProfile: {
    get: () => api.request('/hoteladmin/staff/profile/'),
    update: (data) =>
      api.request('/hoteladmin/staff/profile/', {
        method: 'PUT',
        body: data,
      }),
  },

  // Room Bookings
  bookings: {
    list: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return api.request(`/hoteladmin/bookings/${query ? `?${query}` : ''}`);
    },
    get: (id) => api.request(`/hoteladmin/bookings/${id}/`),
    create: (data) =>
      api.request('/hoteladmin/bookings/', {
        method: 'POST',
        body: data,
      }),
    update: (id, data) =>
      api.request(`/hoteladmin/bookings/${id}/`, {
        method: 'PUT',
        body: data,
      }),
    delete: (id) =>
      api.request(`/hoteladmin/bookings/${id}/`, {
        method: 'DELETE',
      }),
    getAvailableRooms: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return api.request(`/hoteladmin/rooms/available/${query ? `?${query}` : ''}`);
    },
    getAvailableRoomsForChange: (bookingId, oldRoomId) =>
      api.request(
        `/hoteladmin/bookings/${bookingId}/change-room/available-rooms/${
          oldRoomId ? `?old_room_id=${oldRoomId}` : ''
        }`
      ),
    changeRoom: (bookingId, data) =>
      api.request(`/hoteladmin/bookings/${bookingId}/change-room/`, {
        method: 'POST',
        body: data,
      }),
  },

  // Guest Portal Endpoints
  guest: {
    register: (data) =>
      api.request('/guest/register/', {
        method: 'POST',
        body: data,
      }),
    login: (data) =>
      api.request('/guest/login/', {
        method: 'POST',
        body: data,
      }),
    sendOtp: (emailOrPhone) =>
      api.request('/guest/send-otp/', {
        method: 'POST',
        body: { email_or_phone: emailOrPhone },
      }),
    getProfile: () => api.request('/guest/profile/'),
    updateProfile: (data) =>
      api.request('/guest/profile/', {
        method: 'PUT',
        body: data,
      }),
    getHotels: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return api.request(`/guest/hotels/${query ? `?${query}` : ''}`);
    },
    getHotel: (id) => api.request(`/guest/hotels/${id}/`),
    getAvailableRooms: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return api.request(`/guest/rooms/available/${query ? `?${query}` : ''}`);
    },
    createBooking: (data) =>
      api.request('/guest/bookings/create/', {
        method: 'POST',
        body: data,
      }),
    verifyPayment: (data) =>
      api.request('/guest/bookings/verify-payment/', {
        method: 'POST',
        body: data,
      }),
    getBookings: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return api.request(`/guest/bookings/${query ? `?${query}` : ''}`);
    },
    getBooking: (id) => api.request(`/guest/bookings/${id}/`),
    cancelBooking: (id) =>
      api.request(`/guest/bookings/${id}/cancel/`, {
        method: 'POST',
      }),
    getPayments: () => api.request('/guest/payments/'),
  },
};
