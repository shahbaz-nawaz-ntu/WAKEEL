// src/pages/Profile.jsx
import React, { useState, useEffect } from 'react';
import { 
  FaUser, FaEnvelope, FaPhone, FaBuilding, FaMapMarkerAlt, 
  FaEdit, FaSave, FaTimes, FaCamera, FaBriefcase, FaCalendarAlt, 
  FaArrowLeft, FaSpinner, FaUserCircle, FaShieldAlt, FaCheckCircle
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const Profile = ({ onNavigate, onUserUpdate }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    address: '',
    role: '',
  });
  const [avatarUploading, setAvatarUploading] = useState(false);

  // ============================================
  // FETCH USER DATA FROM API
  // ============================================
  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
      
      if (!token) {
        toast.error('Please login again');
        window.location.href = '/login';
        return;
      }

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${apiUrl}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success || data.data) {
        const userData = data.data || data;
        setUser(userData);
        setFormData({
          name: userData.name || '',
          email: userData.email || '',
          phone: userData.phone || '',
          company: userData.company || '',
          address: userData.address || '',
          role: userData.role || '',
        });
        localStorage.setItem('user', JSON.stringify(userData));
        if (onUserUpdate) {
          onUserUpdate(userData);
        }
        window.dispatchEvent(new CustomEvent('userUpdated', { 
          detail: userData 
        }));
      } else {
        toast.error('Failed to load profile data');
        loadFromLocalStorage();
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      loadFromLocalStorage();
    } finally {
      setLoading(false);
    }
  };

  const loadFromLocalStorage = () => {
    const localUser = localStorage.getItem('user');
    if (localUser) {
      const parsedUser = JSON.parse(localUser);
      setUser(parsedUser);
      setFormData({
        name: parsedUser.name || '',
        email: parsedUser.email || '',
        phone: parsedUser.phone || '',
        company: parsedUser.company || '',
        address: parsedUser.address || '',
        role: parsedUser.role || '',
      });
    }
  };

  // ============================================
  // NAVIGATION
  // ============================================
  const handleNavigate = (page) => {
    console.log('🔘 Navigating to:', page);
    if (onNavigate) {
      onNavigate(page);
    } else {
      window.location.href = `/${page}`;
    }
  };

  const goBack = () => {
    handleNavigate('dashboard');
  };

  // ============================================
  // PROFILE FUNCTIONS
  // ============================================
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
      
      if (!token) {
        toast.error('Please login again');
        return;
      }

      const updateData = {
        name: formData.name,
        phone: formData.phone || '',
        company: formData.company || '',
        address: formData.address || '',
        role: formData.role || '',
      };

      console.log('📤 Updating profile with:', updateData);

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${apiUrl}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      const data = await response.json();

      console.log('📥 Server response:', data);

      if (data.success || data.data) {
        const updatedData = data.data || data;
        const updatedUser = {
          ...user,
          name: updatedData.name || formData.name,
          phone: updatedData.phone || formData.phone,
          company: updatedData.company || formData.company,
          address: updatedData.address || formData.address,
          role: updatedData.role || formData.role,
          email: user?.email,
        };
        
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        if (onUserUpdate) {
          onUserUpdate(updatedUser);
        }
        
        window.dispatchEvent(new CustomEvent('userUpdated', { 
          detail: updatedUser 
        }));
        
        setIsEditing(false);
        toast.success('✅ Profile updated successfully!');
      } else {
        toast.error(data.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      company: user?.company || '',
      address: user?.address || '',
      role: user?.role || '',
    });
    toast.info('📝 Changes cancelled');
  };

  const handleEditProfile = () => {
    setIsEditing(true);
    toast.info('✏️ Edit mode enabled');
  };

  const handleChangeAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    setAvatarUploading(true);

    try {
      const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
      if (!token) {
        toast.error('Please login again');
        return;
      }

      const formData = new FormData();
      formData.append('avatar', file);

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${apiUrl}/auth/avatar`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (data.success || data.data) {
        const updatedUser = {
          ...user,
          avatar: data.data?.avatar || URL.createObjectURL(file),
        };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        window.dispatchEvent(new CustomEvent('userUpdated', { detail: updatedUser }));
        toast.success('✅ Avatar updated successfully!');
      } else {
        toast.error(data.error || 'Failed to update avatar');
      }
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast.error('Failed to upload avatar');
    } finally {
      setAvatarUploading(false);
    }
  };

  // ============================================
  // GET USER INITIALS
  // ============================================
  const getUserInitials = () => {
    if (!user) return 'U';
    const name = user.name || 'User';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return parts[0][0] + parts[1][0];
    }
    return name.substring(0, 2).toUpperCase();
  };

  const getDisplayName = () => {
    return user?.name || user?.email || 'User';
  };

  // ============================================
  // LOADING STATE
  // ============================================
  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#F8FAFC]">
        <div className="flex flex-col items-center gap-4">
          <FaSpinner className="text-4xl text-[#0F4C75] animate-spin" />
          <p className="text-[#6B7280]">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#F8FAFC]">
        <div className="text-center">
          <p className="text-red-500 mb-4">Failed to load profile</p>
          <button
            onClick={fetchUserData}
            className="px-4 py-2 bg-[#3282B8] text-white rounded-lg hover:bg-[#0F4C75] transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#F8FAFC] via-[#F0F4F8] to-[#E8ECF1] p-4 md:p-6">
      <div className="w-full max-w-6xl mx-auto">
        {/* Back Button */}
        <button
          onClick={goBack}
          className="flex items-center gap-2 text-[#6B7280] hover:text-[#0F4C75] transition-all mb-4 group cursor-pointer bg-white/50 px-4 py-2 rounded-xl border border-[#BBE1FA] hover:bg-white hover:shadow-lg hover:shadow-[#0F4C75]/10"
        >
          <FaArrowLeft className="text-sm group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Back to Dashboard</span>
        </button>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-[#BBE1FA] overflow-hidden">
          {/* Top Accent Bar */}
          <div className="h-1.5 bg-gradient-to-r from-[#1B262C] via-[#0F4C75] to-[#3282B8]"></div>

          <div className="p-6 md:p-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-[#1B262C] flex items-center gap-2">
                  <FaUserCircle className="text-[#0F4C75]" />
                  {isEditing ? 'Edit Profile' : 'Profile'}
                </h2>
                <p className="text-sm text-[#6B7280] mt-0.5">
                  {isEditing ? 'Update your personal information' : 'Manage your personal information'}
                </p>
              </div>
              {!isEditing ? (
                <button
                  onClick={handleEditProfile}
                  className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#0F4C75] to-[#3282B8] text-white rounded-xl font-medium hover:shadow-lg hover:shadow-[#0F4C75]/30 transition-all duration-300 cursor-pointer"
                >
                  <FaEdit className="text-sm" />
                  Edit Profile
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={handleCancel}
                    className="px-4 py-2.5 bg-[#F0F4F8] text-[#1B262C] border border-[#BBE1FA] rounded-xl hover:bg-[#BBE1FA]/50 transition-all duration-200 font-medium cursor-pointer"
                  >
                    <FaTimes className="inline mr-1.5" /> Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="px-4 py-2.5 bg-gradient-to-r from-[#0F4C75] to-[#3282B8] text-white rounded-xl font-medium hover:shadow-lg hover:shadow-[#0F4C75]/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <FaSpinner className="inline animate-spin mr-1.5" /> Saving...
                      </>
                    ) : (
                      <>
                        <FaSave className="inline mr-1.5" /> Save Changes
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Profile Content */}
            <div>
              {/* Avatar & Name */}
              <div className="flex items-center gap-6 mb-6 p-4 bg-gradient-to-br from-[#F8FAFC] to-[#F0F4F8] rounded-xl border border-[#BBE1FA]">
                <div className="relative group">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#0F4C75] to-[#3282B8] flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-[#0F4C75]/25">
                    {user.avatar ? (
                      <img src={user.avatar} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      getUserInitials()
                    )}
                  </div>
                  <label 
                    className={`absolute bottom-0 right-0 p-1.5 bg-white rounded-full border border-[#3282B8] hover:bg-[#3282B8]/10 transition-colors shadow-sm cursor-pointer ${!isEditing ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <FaCamera className={`text-xs ${isEditing ? 'text-[#0F4C75]' : 'text-[#BBE1FA]'}`} />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleChangeAvatar}
                      className="hidden"
                      disabled={!isEditing || avatarUploading}
                    />
                  </label>
                  {avatarUploading && (
                    <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                      <FaSpinner className="text-white text-2xl animate-spin" />
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#1B262C] flex items-center gap-2">
                    {getDisplayName()}
                    <span className="text-xs bg-green-500/10 text-green-600 px-2 py-0.5 rounded-full border border-green-500/20">
                      <FaCheckCircle className="inline text-[10px] mr-1" /> Active
                    </span>
                  </h3>
                  <p className="text-sm text-[#0F4C75] font-medium flex items-center gap-1.5">
                    <FaShieldAlt className="text-xs" />
                    {user.role || 'User'}
                  </p>
                  <p className="text-xs text-[#6B7280] mt-1 flex items-center gap-1.5">
                    <FaCalendarAlt className="text-[10px] text-[#0F4C75]" />
                    Member since {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
                  </p>
                </div>
              </div>

              {/* Profile Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Name */}
                <div className="p-4 bg-[#F8FAFC] rounded-xl border border-[#BBE1FA] hover:shadow-md transition-shadow">
                  <p className="text-xs text-[#6B7280] flex items-center gap-1.5">
                    <FaUser className="text-[10px] text-[#0F4C75]" /> Full Name
                  </p>
                  {isEditing ? (
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full mt-1 px-3 py-2 bg-white border border-[#BBE1FA] rounded-lg text-[#1B262C] text-sm focus:border-[#3282B8] focus:ring-4 focus:ring-[#3282B8]/10 focus:outline-none transition-all"
                      placeholder="Enter your full name"
                    />
                  ) : (
                    <p className="text-sm text-[#1B262C] font-medium">{user.name || 'N/A'}</p>
                  )}
                </div>

                {/* Email */}
                <div className="p-4 bg-[#F8FAFC] rounded-xl border border-[#BBE1FA] hover:shadow-md transition-shadow">
                  <p className="text-xs text-[#6B7280] flex items-center gap-1.5">
                    <FaEnvelope className="text-[10px] text-[#0F4C75]" /> Email Address
                  </p>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    className="w-full mt-1 px-3 py-2 bg-[#F0F4F8] border border-[#BBE1FA] rounded-lg text-[#6B7280] text-sm cursor-not-allowed"
                    disabled
                  />
                  <p className="text-[10px] text-[#6B7280] mt-1">Email cannot be changed</p>
                </div>

                {/* Phone */}
                <div className="p-4 bg-[#F8FAFC] rounded-xl border border-[#BBE1FA] hover:shadow-md transition-shadow">
                  <p className="text-xs text-[#6B7280] flex items-center gap-1.5">
                    <FaPhone className="text-[10px] text-[#0F4C75]" /> Phone Number
                  </p>
                  {isEditing ? (
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full mt-1 px-3 py-2 bg-white border border-[#BBE1FA] rounded-lg text-[#1B262C] text-sm focus:border-[#3282B8] focus:ring-4 focus:ring-[#3282B8]/10 focus:outline-none transition-all"
                      placeholder="Enter your phone number"
                    />
                  ) : (
                    <p className="text-sm text-[#1B262C] font-medium">{user.phone || 'N/A'}</p>
                  )}
                </div>

                {/* Role */}
                <div className="p-4 bg-[#F8FAFC] rounded-xl border border-[#BBE1FA] hover:shadow-md transition-shadow">
                  <p className="text-xs text-[#6B7280] flex items-center gap-1.5">
                    <FaBriefcase className="text-[10px] text-[#0F4C75]" /> Role / Position
                  </p>
                  {isEditing ? (
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      className="w-full mt-1 px-3 py-2 bg-white border border-[#BBE1FA] rounded-lg text-[#1B262C] text-sm focus:border-[#3282B8] focus:ring-4 focus:ring-[#3282B8]/10 focus:outline-none transition-all"
                    >
                      <option value="Admin">Admin</option>
                      <option value="Senior Attorney">Senior Attorney</option>
                      <option value="Attorney">Attorney</option>
                      <option value="Paralegal">Paralegal</option>
                      <option value="Client">Client</option>
                    </select>
                  ) : (
                    <p className="text-sm text-[#1B262C] font-medium">{user.role || 'N/A'}</p>
                  )}
                </div>

                {/* Company */}
                <div className="p-4 bg-[#F8FAFC] rounded-xl border border-[#BBE1FA] hover:shadow-md transition-shadow">
                  <p className="text-xs text-[#6B7280] flex items-center gap-1.5">
                    <FaBuilding className="text-[10px] text-[#0F4C75]" /> Company / Firm
                  </p>
                  {isEditing ? (
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleInputChange}
                      className="w-full mt-1 px-3 py-2 bg-white border border-[#BBE1FA] rounded-lg text-[#1B262C] text-sm focus:border-[#3282B8] focus:ring-4 focus:ring-[#3282B8]/10 focus:outline-none transition-all"
                      placeholder="Enter your company name"
                    />
                  ) : (
                    <p className="text-sm text-[#1B262C] font-medium">{user.company || 'N/A'}</p>
                  )}
                </div>

                {/* Address */}
                <div className="p-4 bg-[#F8FAFC] rounded-xl border border-[#BBE1FA] hover:shadow-md transition-shadow">
                  <p className="text-xs text-[#6B7280] flex items-center gap-1.5">
                    <FaMapMarkerAlt className="text-[10px] text-[#0F4C75]" /> Address
                  </p>
                  {isEditing ? (
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      rows="2"
                      className="w-full mt-1 px-3 py-2 bg-white border border-[#BBE1FA] rounded-lg text-[#1B262C] text-sm focus:border-[#3282B8] focus:ring-4 focus:ring-[#3282B8]/10 focus:outline-none transition-all"
                      placeholder="Enter your address"
                    />
                  ) : (
                    <p className="text-sm text-[#1B262C] font-medium">{user.address || 'N/A'}</p>
                  )}
                </div>
              </div>

              {/* Edit Mode Hint */}
              {isEditing && (
                <div className="mt-4 p-3 bg-gradient-to-r from-[#3282B8]/5 to-[#0F4C75]/5 rounded-xl border border-[#3282B8]/20 text-center">
                  <p className="text-xs text-[#6B7280]">
                    <span className="text-[#0F4C75] font-medium">✏️ Edit Mode:</span> Update your information and click "Save Changes"
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;