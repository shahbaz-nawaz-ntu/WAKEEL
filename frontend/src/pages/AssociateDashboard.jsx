// src/pages/AssociateDashboard.jsx
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCases } from '../hooks/useCases';
import { useClients } from '../hooks/useClients';
import {
  FaGavel, FaSearch, FaCalendarAlt, FaClock, FaChevronRight,
  FaCheckCircle, FaFileAlt, FaSignOutAlt, FaUser, FaHourglassHalf,
  FaEye, FaHome, FaBars, FaList, FaTh, FaDownload,
  FaExclamationTriangle, FaSortAmountDown, FaTimesCircle,
  FaSpinner,
} from 'react-icons/fa';
import { GiScales } from 'react-icons/gi';
import { toast } from 'react-hot-toast';
import CaseDetailModal from '../components/modals/CaseDetailModal';

// ============================================
// CONSTANTS
// ============================================
const STATUS_OPTIONS = ['All Status', 'Active', 'Pending', 'Closed'];
const PAGE_SIZE = 9;

const SORT_OPTIONS = [
  { id: 'hearing-asc', label: 'Next Hearing (Soonest)' },
  { id: 'newest', label: 'Newest First' },
  { id: 'oldest', label: 'Oldest First' },
  { id: 'az', label: 'Title (A–Z)' },
];

const DEPARTMENT_OPTIONS = [
  'All Departments',
  'Agriculture Department',
  'Board of Revenue Department',
  'Communication and Works Department',
  'Cooperation Department',
  'Energy Department',
  'Finance Department',
  'Food Department',
  'Forestry and Wildlife Department',
  'Health Department',
  'Higher Education Department',
  'Home Department',
  'Housing Department',
  'Industries Department',
  'Information and Culture Department',
  'Irrigation Department',
  'Labour Department',
  'Law and Parliamentary Affairs Department',
  'Livestock Department',
  'Local Government Department',
  'Mines and Mineral Department',
  'Planning and Development Department',
  'Public Prosecution Department',
  'School Education Department',
  'Services and General Administration Department',
  'Social Welfare Department',
  'Special Education Department',
  'Specialized Healthcare Department',
];

const STATUS_CONFIG = {
  active: { label: 'Active', bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-500' },
  pending: { label: 'Pending', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' },
  closed: { label: 'Closed', bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200', dot: 'bg-gray-500' },
};

const getStatusConfig = (status) => STATUS_CONFIG[status?.toLowerCase()] || STATUS_CONFIG.pending;

// ============================================
// HELPERS
// ============================================
const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  try {
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return '—';
  }
};

const isNewCase = (caseItem) => {
  if (!caseItem) return false;
  if (caseItem.viewedAt) return false;
  if (caseItem.createdAt) {
    const createdDate = new Date(caseItem.createdAt);
    const diffDays = (new Date() - createdDate) / (1000 * 60 * 60 * 24);
    return diffDays < 7;
  }
  return caseItem.isNew === true;
};

const getInitials = (name) => {
  if (!name) return 'A';
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
};

const getStringValue = (value) => {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') return value.name || value.title || value.label || value.value || '';
  return String(value);
};

const getNextHearing = (c) => c.nextDateOfHearing || c.nextHearing || c.nexthearing || c.nextDate;

const getCourt = (c) => c.courtDetails?.name || c.court || c.nameOfCourt || '';

const getLawOfficer = (c) =>
  getStringValue(c.lawOfficer) || getStringValue(c.assignedTo) || getStringValue(c.associate);

const getFullCaseTitle = (c) => {
  const plaintiff = c.plaintiff || c.party || '';
  const defendant = c.defendant || '';
  if (plaintiff && defendant) return `${plaintiff} VS ${defendant}`;
  return plaintiff || defendant || c.caseTitle || c.title || 'Untitled Case';
};

const hasAttachments = (c) =>
  !!(c.copyOfSummon || c.copyOfPlaint || c.relevantDepartmentalRecord ||
    c.attachments?.copyOfSummon || c.attachments?.copyOfPlaint ||
    c.attachments?.relevantDepartmentalRecord ||
    (Array.isArray(c.attachments) && c.attachments.length > 0));

const useDebouncedValue = (value, delay = 250) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
};

const csvField = (value) => {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
};

// ============================================
// CASE CARD (grid view)
// ============================================
const CaseCard = ({ caseItem, onView, onStatusChange, isUpdating }) => {
  const [isHovered, setIsHovered] = useState(false);
  const c = caseItem;
  if (!c) return null;

  const statusConfig = getStatusConfig(c.status);
  const caseId = c.id || c._id;
  const caseNumber = c.caseNumber || c.id?.slice(0, 8) || '';
  const natureOfCase = c.caseType || c.natureOfCase || '';
  const nextHearing = getNextHearing(c);
  const division = c.division || '';
  const district = c.district || '';
  const department = c.department || c.caseType || '';
  const court = getCourt(c);
  const lawOfficer = getLawOfficer(c);
  const attachments = hasAttachments(c);
  const fullTitle = getFullCaseTitle(c);
  const statusOptions = ['Active', 'Pending', 'Closed'];

  return (
    <div
      className={`group relative bg-white rounded-xl overflow-hidden transition-all duration-300 border h-full flex flex-col ${
        isHovered
          ? 'border-[#3282B8] shadow-xl shadow-[#0F4C75]/15 -translate-y-1'
          : 'border-[#BBE1FA]/40 shadow-sm hover:shadow-md'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="h-1 bg-gradient-to-r from-[#1B262C] via-[#0F4C75] to-[#3282B8] flex-shrink-0" />

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between mb-1 flex-shrink-0">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-[#1B262C] text-base truncate" title={fullTitle}>
              {fullTitle}
            </h3>
            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
              {caseNumber && (
                <span className="text-[8px] text-gray-500 font-mono bg-gray-50 px-1.5 py-0.5 rounded border border-gray-200">
                  #{caseNumber}
                </span>
              )}
              {department && (
                <span className="text-[8px] px-1.5 py-0.5 bg-[#3282B8]/10 text-[#0F4C75] rounded border border-[#3282B8]/20 font-medium">
                  {department}
                </span>
              )}
              {natureOfCase && (
                <span className="text-[8px] px-1.5 py-0.5 bg-gray-50 rounded border border-gray-200 text-gray-600">
                  {natureOfCase}
                </span>
              )}
              <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full border text-[8px] font-medium ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}>
                <span className={`w-1 h-1 rounded-full ${statusConfig.dot}`} />
                {statusConfig.label}
              </span>
              {isNewCase(c) && (
                <span className="px-1.5 py-0.5 bg-[#EF4444] text-white text-[8px] font-medium rounded-full flex-shrink-0 animate-pulse">
                  NEW
                </span>
              )}
            </div>
          </div>
        </div>

        {(division || district) && (
          <div className="grid grid-cols-2 gap-1.5 mb-2 flex-shrink-0">
            {division && (
              <div className={`bg-gray-50 rounded-lg p-1.5 border transition-colors duration-200 ${isHovered ? 'border-[#3282B8]/30' : 'border-gray-200'}`}>
                <p className="text-[6px] text-gray-400 tracking-wider font-medium">DIVISION</p>
                <p className="text-[8px] font-semibold text-[#1B262C] truncate">{division}</p>
              </div>
            )}
            {district && (
              <div className={`bg-gray-50 rounded-lg p-1.5 border transition-colors duration-200 ${isHovered ? 'border-[#3282B8]/30' : 'border-gray-200'}`}>
                <p className="text-[6px] text-gray-400 tracking-wider font-medium">DISTRICT</p>
                <p className="text-[8px] font-semibold text-[#1B262C] truncate">{district}</p>
              </div>
            )}
          </div>
        )}

        {(court || nextHearing) && (
          <div className="grid grid-cols-2 gap-1.5 mb-2 flex-shrink-0">
            {court && (
              <div className={`bg-gray-50 rounded-lg p-1.5 border transition-colors duration-200 ${isHovered ? 'border-[#3282B8]/30' : 'border-gray-200'}`}>
                <p className="text-[6px] text-gray-400 tracking-wider font-medium">COURT</p>
                <p className="text-[8px] font-semibold text-[#1B262C] truncate">{court}</p>
              </div>
            )}
            {nextHearing && (
              <div className={`bg-gray-50 rounded-lg p-1.5 border transition-colors duration-200 ${isHovered ? 'border-[#3282B8]/30' : 'border-gray-200'}`}>
                <p className="text-[6px] text-gray-400 tracking-wider font-medium">NEXT HEARING</p>
                <p className="text-[8px] font-semibold text-[#1B262C] truncate">{formatDate(nextHearing)}</p>
              </div>
            )}
          </div>
        )}

        {lawOfficer && (
          <div className={`flex items-center gap-2 px-2 py-1.5 rounded-lg border transition-colors duration-200 mb-2 flex-shrink-0 ${
            isHovered ? 'bg-[#3282B8]/5 border-[#3282B8]/30' : 'bg-gray-50 border-gray-200'
          }`}>
            <FaUser className="text-[10px] text-[#3282B8] flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[6px] text-gray-400 tracking-wider font-medium">LAW OFFICER</p>
              <p className="text-[8px] text-[#1B262C] truncate font-medium">{lawOfficer}</p>
            </div>
          </div>
        )}

        <div className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border transition-colors duration-200 mb-2 flex-shrink-0 ${
          isHovered ? 'bg-[#3282B8]/5 border-[#3282B8]/30' : 'bg-gray-50 border-gray-200'
        }`}>
          <div className="flex items-center gap-1.5">
            <FaFileAlt className="text-[10px] text-gray-400" />
            <span className="text-[9px] font-medium text-[#1B262C]">Documents</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-[9px] font-medium ${attachments ? 'text-amber-600' : 'text-gray-400'}`}>
              {attachments ? 'Has attachments' : 'No documents'}
            </span>
            {attachments && <span className="w-1.5 h-1.5 rounded-full bg-red-400" title="Has attachments" />}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-gray-200 mt-auto flex-shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onView?.(c);
            }}
            aria-label={`View details for ${fullTitle}`}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-medium rounded-lg transition-all duration-200 ${
              isHovered
                ? 'bg-gradient-to-r from-[#0F4C75] to-[#3282B8] text-white shadow-md shadow-[#0F4C75]/20'
                : 'text-[#0F4C75] bg-[#3282B8]/10 hover:bg-[#3282B8]/20'
            }`}
          >
            <FaEye className="text-[8px]" /> View
          </button>

          <select
            value={c.status?.toLowerCase() || 'active'}
            onChange={(e) => {
              e.stopPropagation();
              onStatusChange?.(caseId, e.target.value);
            }}
            disabled={isUpdating}
            aria-label={`Change status for ${fullTitle}`}
            className={`text-[8px] px-2 py-1 bg-gray-50 border rounded-lg text-[#1B262C] focus:border-[#3282B8] outline-none cursor-pointer appearance-none pr-5 ${
              isHovered ? 'border-[#3282B8]/40' : 'border-gray-200'
            } ${isUpdating ? 'opacity-50 cursor-not-allowed' : ''}`}
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='6' height='4'%3E%3Cpath d='M0 0l3 4 3-4z' fill='%239CA3AF'/%3E%3C/svg%3E")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 5px center',
              backgroundSize: '6px 4px',
            }}
          >
            {statusOptions.map((option) => (
              <option key={option} value={option.toLowerCase()}>{option}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

// ============================================
// CASE ROW (list view)
// ============================================
const CaseRow = ({ caseItem, onView, onStatusChange, isUpdating }) => {
  const c = caseItem;
  if (!c) return null;
  const statusConfig = getStatusConfig(c.status);
  const caseId = c.id || c._id;
  const fullTitle = getFullCaseTitle(c);
  const nextHearing = getNextHearing(c);
  const court = getCourt(c);
  const department = c.department || c.caseType || '';
  const statusOptions = ['Active', 'Pending', 'Closed'];

  return (
    <div className="flex items-center gap-3 bg-white border border-[#BBE1FA]/40 rounded-lg px-4 py-3 hover:shadow-md hover:border-[#3282B8]/40 transition-all duration-200">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-semibold text-[#1B262C] text-sm truncate max-w-xs" title={fullTitle}>
            {fullTitle}
          </h3>
          {c.caseNumber && (
            <span className="text-[10px] text-gray-500 font-mono">#{c.caseNumber}</span>
          )}
          {isNewCase(c) && (
            <span className="px-1.5 py-0.5 bg-[#EF4444] text-white text-[8px] font-medium rounded-full">NEW</span>
          )}
        </div>
        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 flex-wrap">
          {department && <span>{department}</span>}
          {court && <span>• {court}</span>}
          {nextHearing && <span>• Next hearing: {formatDate(nextHearing)}</span>}
        </div>
      </div>

      <span className={`hidden sm:flex items-center gap-1 px-2 py-1 rounded-full border text-[10px] font-medium flex-shrink-0 ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} />
        {statusConfig.label}
      </span>

      <select
        value={c.status?.toLowerCase() || 'active'}
        onChange={(e) => onStatusChange?.(caseId, e.target.value)}
        disabled={isUpdating}
        aria-label={`Change status for ${fullTitle}`}
        className={`text-xs px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-[#1B262C] outline-none cursor-pointer flex-shrink-0 ${isUpdating ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {statusOptions.map((option) => (
          <option key={option} value={option.toLowerCase()}>{option}</option>
        ))}
      </select>

      <button
        type="button"
        onClick={() => onView?.(c)}
        aria-label={`View details for ${fullTitle}`}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-[#0F4C75] bg-[#3282B8]/10 hover:bg-[#3282B8]/20 transition-colors flex-shrink-0"
      >
        <FaEye className="text-[10px]" /> View
      </button>
    </div>
  );
};

// ============================================
// LOGOUT CONFIRMATION MODAL
// ============================================
const LogoutConfirmModal = ({ isOpen, onConfirm, onCancel, isLoggingOut }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isLoggingOut) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isLoggingOut, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
    >
      <div
        className="absolute inset-0 bg-[#1B262C]/60 backdrop-blur-sm animate-[fadeIn_0.15s_ease-out]"
        onClick={() => !isLoggingOut && onCancel()}
      />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-[scaleIn_0.18s_ease-out]">
        <div className="h-1.5 bg-gradient-to-r from-[#1B262C] via-[#0F4C75] to-[#3282B8]" />

        <div className="p-6">
          <div className="w-12 h-12 rounded-full bg-[#EF4444]/10 border border-[#EF4444]/20 flex items-center justify-center mb-4">
            <FaSignOutAlt className="text-[#EF4444] text-lg" />
          </div>

          <h3 id="logout-modal-title" className="text-lg font-bold text-[#1B262C] mb-1.5">
            Sign out of JurisFlow?
          </h3>
          <p className="text-sm text-[#6B7280] leading-relaxed">
            You'll need to sign in again to access your cases and dashboard.
          </p>

          <div className="flex items-center gap-3 mt-6">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoggingOut}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-[#1B262C] bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoggingOut}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-[#EF4444] to-[#DC2626] hover:from-[#DC2626] hover:to-[#B91C1C] rounded-lg transition-all shadow-md shadow-red-500/20 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoggingOut ? (
                <>
                  <FaSpinner className="animate-spin" size={12} />
                  Signing out...
                </>
              ) : (
                <>
                  <FaSignOutAlt size={12} />
                  Sign out
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>
  );
};

// ============================================
// WRAPPER MODAL
// ============================================
const AssociateCaseDetailModal = ({ isOpen, case: caseItem, onClose, onStatusChange, onRefresh }) => {
  if (!isOpen || !caseItem) return null;
  const emptyFunction = () => {};
  const emptyArray = [];

  return (
    <CaseDetailModal
      key={caseItem.id || caseItem._id}
      isOpen={isOpen}
      case={caseItem}
      onClose={onClose}
      onStatusChange={onStatusChange}
      onEdit={null}
      onDelete={null}
      onRefresh={onRefresh}
      proceedings={emptyArray}
      comments={emptyArray}
      parties={emptyArray}
      onAddProceeding={null}
      onAddComment={null}
      onAddParty={null}
      onUpdateProceeding={null}
      onUpdateComment={null}
      onUpdateParty={null}
      onDeleteProceeding={null}
      onDeleteComment={null}
      onDeleteParty={null}
      hideAddButtons={true}
      hideProceedingsTab={true}
      canAddProceeding={false}
      canAddComment={false}
      canAddParty={false}
      canEditProceeding={false}
      canEditComment={false}
      canEditParty={false}
      canDeleteProceeding={false}
      canDeleteComment={false}
      canDeleteParty={false}
      readOnly={true}
      isAssociateView={true}
    />
  );
};

// ============================================
// ASSOCIATE DASHBOARD - FIXED LOGOUT
// ============================================
const AssociateDashboard = () => {
  const navigate = useNavigate();
  const { user, logout, loading: authLoading } = useAuth();
  const { cases, loading: casesLoading, fetchCases, updateCaseStatus } = useCases();
  const { clients, loading: clientsLoading, fetchClients } = useClients();

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(searchQuery, 250);
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [dateFilter, setDateFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All Departments');
  const [sortBy, setSortBy] = useState('hearing-asc');
  const [currentDate] = useState(new Date());
  const [allCases, setAllCases] = useState([]);
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(1);
  const [loadError, setLoadError] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const mainRef = useRef(null);

  // Redirect to login if user is not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login', { replace: true });
    }
  }, [user, authLoading, navigate]);

  const loadData = useCallback(async () => {
    setLoadError(null);
    try {
      await Promise.all([fetchCases(), fetchClients()]);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setLoadError('We couldn\u2019t load your cases. Check your connection and try again.');
    }
  }, [fetchCases, fetchClients]);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user, loadData]);

  useEffect(() => {
    if (cases && cases.length > 0) setAllCases(cases);
  }, [cases]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const associateCases = useMemo(() => {
    if (!allCases || allCases.length === 0 || !user) return [];
    if (user?.role === 'admin' || user?.role === 'Admin') return allCases;

    const userId = user?.id || user?._id || user?.email;
    const userName = user?.name || user?.username || '';
    const userEmail = user?.email || '';
    const userIdStr = userId ? String(userId).toLowerCase() : '';
    const userNameStr = userName ? userName.toLowerCase() : '';
    const userEmailStr = userEmail ? userEmail.toLowerCase() : '';

    const matchesUser = (field) => {
      if (!field) return false;
      let fieldStr = '';
      if (typeof field === 'string') fieldStr = field.toLowerCase();
      else if (typeof field === 'object') {
        fieldStr = (field.name || field.id || field.email || '').toString().toLowerCase();
      } else {
        fieldStr = String(field).toLowerCase();
      }
      if (!fieldStr) return false;
      return (
        (userIdStr && fieldStr.includes(userIdStr)) ||
        (userNameStr && fieldStr.includes(userNameStr)) ||
        (userEmailStr && fieldStr.includes(userEmailStr))
      );
    };

    return allCases.filter((c) => [
      c.assignedTo, c.associate, c.lawOfficer, c.alternateLawOfficer,
      c.createdBy, c.userId, c.assignedToDetails, c.associateDetails, c.lawOfficerDetails,
    ].some(matchesUser));
  }, [allCases, user]);

  const handleStatusChange = async (caseId, newStatus) => {
    const previous = allCases.find((c) => (c.id || c._id) === caseId)?.status;
    try {
      setUpdatingStatus(caseId);
      const statusToSend = newStatus.toLowerCase();
      setAllCases((prev) => prev.map((c) =>
        (c.id || c._id) === caseId ? { ...c, status: statusToSend } : c));

      const result = await updateCaseStatus(caseId, statusToSend);
      if (result.success) {
        toast.success(`Status updated to ${newStatus}`);
        await fetchCases();
      } else {
        setAllCases((prev) => prev.map((c) =>
          (c.id || c._id) === caseId ? { ...c, status: previous } : c));
        toast.error(result.error || 'Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      setAllCases((prev) => prev.map((c) =>
        (c.id || c._id) === caseId ? { ...c, status: previous } : c));
      toast.error('Failed to update status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const caseStats = useMemo(() => {
    if (!associateCases.length) return { total: 0, active: 0, pending: 0, closed: 0 };
    return {
      total: associateCases.length,
      active: associateCases.filter((c) => c.status?.toLowerCase() === 'active').length,
      pending: associateCases.filter((c) => c.status?.toLowerCase() === 'pending').length,
      closed: associateCases.filter((c) => c.status?.toLowerCase() === 'closed').length,
    };
  }, [associateCases]);

  const filteredCases = useMemo(() => {
    if (!associateCases.length) return [];
    let filtered = [...associateCases];

    if (statusFilter !== 'All Status') {
      filtered = filtered.filter((c) => c.status?.toLowerCase() === statusFilter.toLowerCase());
    }

    const query = debouncedSearch.trim().toLowerCase();
    if (query) {
      filtered = filtered.filter((c) =>
        c.caseTitle?.toLowerCase().includes(query) ||
        c.title?.toLowerCase().includes(query) ||
        c.caseNumber?.toLowerCase().includes(query) ||
        c.division?.toLowerCase().includes(query) ||
        c.district?.toLowerCase().includes(query) ||
        c.plaintiff?.toLowerCase().includes(query) ||
        c.defendant?.toLowerCase().includes(query) ||
        c.party?.toLowerCase().includes(query));
    }

    if (dateFilter) {
      const filterDate = new Date(dateFilter);
      filterDate.setHours(0, 0, 0, 0);
      filtered = filtered.filter((c) => {
        const hearingDate = getNextHearing(c);
        if (!hearingDate) return false;
        const date = new Date(hearingDate);
        date.setHours(0, 0, 0, 0);
        return date.getTime() === filterDate.getTime();
      });
    }

    if (departmentFilter !== 'All Departments') {
      filtered = filtered.filter((c) => {
        const caseDepartment = (c.department || c.caseType || c.natureOfCase || 'General').toLowerCase();
        return caseDepartment.includes(departmentFilter.toLowerCase());
      });
    }

    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'hearing-asc': {
          const aDate = getNextHearing(a) ? new Date(getNextHearing(a)).getTime() : Infinity;
          const bDate = getNextHearing(b) ? new Date(getNextHearing(b)).getTime() : Infinity;
          return aDate - bDate;
        }
        case 'newest':
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        case 'oldest':
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        case 'az':
          return getFullCaseTitle(a).localeCompare(getFullCaseTitle(b));
        default:
          return 0;
      }
    });

    return sorted;
  }, [associateCases, statusFilter, debouncedSearch, dateFilter, departmentFilter, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter, debouncedSearch, dateFilter, departmentFilter, sortBy, activeTab]);

  const totalPages = Math.max(1, Math.ceil(filteredCases.length / PAGE_SIZE));
  const pagedCases = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredCases.slice(start, start + PAGE_SIZE);
  }, [filteredCases, page]);

  const hasActiveFilters = !!(searchQuery || dateFilter || departmentFilter !== 'All Departments' || statusFilter !== 'All Status');

  const clearFilters = () => {
    setSearchQuery('');
    setDateFilter('');
    setDepartmentFilter('All Departments');
    setStatusFilter('All Status');
  };

  // ========== FIXED LOGOUT HANDLERS ==========
  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const handleLogoutCancel = () => {
    if (isLoggingOut) return;
    setShowLogoutModal(false);
  };

  const handleLogoutConfirm = async () => {
    setIsLoggingOut(true);
    
    try {
      // Call logout
      await logout();
      
      // Show success message
      toast.success('Signed out successfully');
      
      // Close modal and reset state
      setShowLogoutModal(false);
      setIsLoggingOut(false);
      setAllCases([]);
      setSelectedCase(null);
      
      // Force immediate navigation to login
      // Use window.location for immediate redirect without waiting for React
      window.location.href = '/login';
      
    } catch (error) {
      console.error('Error signing out:', error);
      toast.error('Failed to sign out. Please try again.');
      setIsLoggingOut(false);
      setShowLogoutModal(false);
    }
  };

  const handleStatClick = (status) => {
    setStatusFilter(status === 'all' ? 'All Status' : status.charAt(0).toUpperCase() + status.slice(1));
    setActiveTab('cases');
  };

  const exportCsv = () => {
    if (!filteredCases.length) {
      toast.error('No cases to export');
      return;
    }
    const headers = ['Title', 'Case Number', 'Department', 'Division', 'District', 'Court', 'Status', 'Next Hearing', 'Law Officer'];
    const rows = filteredCases.map((c) => [
      getFullCaseTitle(c), c.caseNumber || '', c.department || c.caseType || '',
      c.division || '', c.district || '', getCourt(c), c.status || '',
      formatDate(getNextHearing(c)), getLawOfficer(c),
    ]);
    const csv = [headers, ...rows].map((r) => r.map(csvField).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cases-export-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredCases.length} case(s)`);
  };

  const tabs = [
    { id: 'all', label: 'All', count: caseStats.total },
    { id: 'active', label: 'Active', count: caseStats.active },
    { id: 'pending', label: 'Pending', count: caseStats.pending },
    { id: 'closed', label: 'Closed', count: caseStats.closed },
  ];

  const renderStatsCards = () => {
    const stats = [
      { id: 'all', label: 'Total Cases', value: caseStats.total, icon: FaGavel, color: 'text-[#3282B8]', bg: 'bg-[#3282B8]/10', border: 'border-[#3282B8]/20' },
      { id: 'active', label: 'Active Cases', value: caseStats.active, icon: FaClock, color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
      { id: 'pending', label: 'Pending Review', value: caseStats.pending, icon: FaHourglassHalf, color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
      { id: 'closed', label: 'Closed Cases', value: caseStats.closed, icon: FaCheckCircle, color: 'text-gray-500', bg: 'bg-gray-500/10', border: 'border-gray-500/20' },
    ];

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat) => (
          <button
            type="button"
            key={stat.id}
            className={`text-left bg-white rounded-xl border ${stat.border} p-4 hover:shadow-lg transition-all duration-300 group hover:-translate-y-1`}
            onClick={() => handleStatClick(stat.id)}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[#6B7280] font-medium uppercase tracking-wider">{stat.label}</p>
                <p className="text-2xl font-bold text-[#1B262C] mt-1">{stat.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                <stat.icon className={`${stat.color} text-lg`} />
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1 text-[10px] text-[#3282B8] opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <span>Click to filter</span>
              <FaChevronRight className="text-[8px]" />
            </div>
          </button>
        ))}
      </div>
    );
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;
    return (
      <div className="flex items-center justify-center gap-2 mt-6">
        <button
          type="button"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#BBE1FA] text-[#0F4C75] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F0F4F8] transition-colors"
        >
          Previous
        </button>
        <span className="text-xs text-[#6B7280]">Page {page} of {totalPages}</span>
        <button
          type="button"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#BBE1FA] text-[#0F4C75] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F0F4F8] transition-colors"
        >
          Next
        </button>
      </div>
    );
  };

  const renderCasesGrid = () => (
    <div>
      {activeTab === 'dashboard' && renderStatsCards()}

      {loadError && (
        <div className="mb-6 flex items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          <div className="flex items-center gap-2">
            <FaExclamationTriangle className="flex-shrink-0" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="px-3 py-1.5 text-xs font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex-shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold text-[#1B262C]">
            {activeTab === 'dashboard' ? 'My Cases' : 'Civil Cases'}
          </h2>
          <span className="px-3 py-1 bg-[#0F4C75]/10 text-[#0F4C75] rounded-full text-xs font-medium border border-[#0F4C75]/20">
            {filteredCases.length} Cases
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] text-xs" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cases..."
              aria-label="Search cases"
              className="pl-9 pr-3 py-2 text-sm border border-[#BBE1FA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C75]/20 focus:border-[#0F4C75] bg-white w-40 sm:w-48"
            />
          </div>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by next hearing date"
            className="px-3 py-2 text-sm border border-[#BBE1FA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C75]/20 focus:border-[#0F4C75] bg-white w-36"
          />

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            aria-label="Filter by department"
            className="px-3 py-2 text-sm border border-[#BBE1FA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C75]/20 focus:border-[#0F4C75] bg-white w-40"
          >
            {DEPARTMENT_OPTIONS.map((dept) => <option key={dept} value={dept}>{dept}</option>)}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="px-3 py-2 text-sm border border-[#BBE1FA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C75]/20 focus:border-[#0F4C75] bg-white w-32"
          >
            {STATUS_OPTIONS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
          </select>

          <div className="relative">
            <FaSortAmountDown className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] text-xs pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort cases"
              className="pl-8 pr-3 py-2 text-sm border border-[#BBE1FA] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F4C75]/20 focus:border-[#0F4C75] bg-white w-44 appearance-none"
            >
              {SORT_OPTIONS.map((opt) => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            aria-label={`Switch to ${viewMode === 'grid' ? 'list' : 'grid'} view`}
            title={`Switch to ${viewMode === 'grid' ? 'list' : 'grid'} view`}
            className="px-3 py-2 text-sm border border-[#BBE1FA] rounded-lg hover:bg-[#F0F4F8] transition-colors"
          >
            {viewMode === 'grid' ? <FaList size={14} /> : <FaTh size={14} />}
          </button>

          <button
            type="button"
            onClick={exportCsv}
            aria-label="Export filtered cases to CSV"
            title="Export to CSV"
            className="px-3 py-2 text-sm border border-[#BBE1FA] rounded-lg hover:bg-[#F0F4F8] transition-colors text-[#0F4C75]"
          >
            <FaDownload size={14} />
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="flex items-center gap-1 px-3 py-2 text-sm text-[#EF4444] hover:bg-red-50 rounded-lg transition-colors"
            >
              <FaTimesCircle size={12} /> Clear
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 bg-[#F0F4F8] rounded-lg p-1 mb-6 w-full sm:w-auto overflow-x-auto">
        {tabs.map((tab) => {
          const statusMap = { all: 'All Status', active: 'Active', pending: 'Pending', closed: 'Closed' };
          const isActive = statusMap[tab.id] === statusFilter;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(statusMap[tab.id])}
              className={`flex-1 sm:flex-none px-4 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 whitespace-nowrap ${
                isActive ? 'bg-gradient-to-r from-[#1B262C] to-[#0F4C75] text-white shadow-md' : 'text-[#6B7280] hover:text-[#1B262C]'
              }`}
            >
              {tab.label} {tab.count > 0 && (
                <span className={isActive ? 'text-white/80 ml-1' : 'text-[#9CA3AF] ml-1'}>{tab.count}</span>
              )}
            </button>
          );
        })}
      </div>

      {filteredCases.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-[#BBE1FA]/40">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-lg font-semibold text-[#1B262C] mb-1">
            {associateCases.length === 0 ? 'No cases assigned yet' : 'No cases found'}
          </h3>
          <p className="text-sm text-[#6B7280]">
            {associateCases.length === 0 ? 'New cases assigned to you will show up here.' : 'Try adjusting your filters'}
          </p>
          {hasActiveFilters && associateCases.length > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 px-4 py-2 text-xs font-medium text-white bg-gradient-to-r from-[#1B262C] to-[#0F4C75] rounded-lg"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {pagedCases.map((caseItem) => (
            <CaseCard
              key={caseItem.id || caseItem._id}
              caseItem={caseItem}
              onView={(c) => setSelectedCase(c)}
              onStatusChange={handleStatusChange}
              isUpdating={updatingStatus === (caseItem.id || caseItem._id)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {pagedCases.map((caseItem) => (
            <CaseRow
              key={caseItem.id || caseItem._id}
              caseItem={caseItem}
              onView={(c) => setSelectedCase(c)}
              onStatusChange={handleStatusChange}
              isUpdating={updatingStatus === (caseItem.id || caseItem._id)}
            />
          ))}
        </div>
      )}

      {renderPagination()}
    </div>
  );

  const renderContent = () => {
    if (selectedCase) {
      return (
        <AssociateCaseDetailModal
          isOpen={true}
          case={selectedCase}
          onClose={() => setSelectedCase(null)}
          onStatusChange={handleStatusChange}
          onRefresh={() => fetchCases()}
        />
      );
    }
    return renderCasesGrid();
  };

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F0F4F8] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#0F4C75] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#6B7280] text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, return null (redirect will happen via useEffect)
  if (!user) {
    return null;
  }

  if (casesLoading || clientsLoading) {
    return (
      <div className="min-h-screen bg-[#F0F4F8] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#0F4C75] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#6B7280] text-sm">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F4F8]">
      <header className="bg-gradient-to-r from-[#1B262C] to-[#0F4C75] px-4 py-3 sticky top-0 z-30 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={isSidebarOpen}
              className="text-white hover:text-[#BBE1FA] transition-colors"
            >
              <FaBars size={20} />
            </button>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <GiScales className="text-white text-lg" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">
                  Juris<span className="text-[#BBE1FA]">Flow</span>
                </h1>
                <p className="text-[8px] text-white/60 font-semibold tracking-[0.15em] uppercase">
                  Legal Case Management
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-sm text-white/80 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-lg">
              <FaCalendarAlt className="text-[#BBE1FA]" size={12} />
              <span>{currentDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white text-xs font-bold border-2 border-white/30">
                {getInitials(user?.name)}
              </div>
              <span className="text-sm text-white hidden sm:inline font-medium">
                {user?.name?.split(' ')[0] || 'Associate'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogoutClick}
              className="flex items-center gap-1.5 text-sm text-white/70 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/10"
            >
              <FaSignOutAlt size={14} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="p-4 border-b border-[#BBE1FA]/30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-[#1B262C] to-[#0F4C75] flex items-center justify-center">
              <GiScales className="text-white text-sm" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#1B262C]">JurisFlow</h2>
              <p className="text-[8px] text-[#6B7280]">Associate Portal</p>
            </div>
          </div>
        </div>

        <nav className="p-4 space-y-1">
          <button
            type="button"
            onClick={() => { setActiveTab('dashboard'); setSelectedCase(null); setIsSidebarOpen(false); }}
            className={`flex items-center gap-3 w-full px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
              activeTab === 'dashboard' && !selectedCase
                ? 'bg-gradient-to-r from-[#1B262C] to-[#0F4C75] text-white shadow-md'
                : 'text-[#6B7280] hover:bg-[#F0F4F8] hover:text-[#1B262C]'
            }`}
          >
            <FaHome size={18} />
            Dashboard
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('cases'); setSelectedCase(null); setIsSidebarOpen(false); }}
            className={`flex items-center gap-3 w-full px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
              activeTab === 'cases' && !selectedCase
                ? 'bg-gradient-to-r from-[#1B262C] to-[#0F4C75] text-white shadow-md'
                : 'text-[#6B7280] hover:bg-[#F0F4F8] hover:text-[#1B262C]'
            }`}
          >
            <FaGavel size={18} />
            Civil Cases
          </button>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[#BBE1FA]/30">
          <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-[#F0F4F8]">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#1B262C] to-[#0F4C75] flex items-center justify-center text-white text-xs font-bold">
              {getInitials(user?.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#1B262C] truncate">{user?.name || 'Associate'}</p>
              <p className="text-xs text-[#6B7280] truncate">{user?.email || 'associate@example.com'}</p>
            </div>
          </div>
        </div>
      </div>

      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="max-w-7xl mx-auto px-4 py-6" ref={mainRef}>
        {renderContent()}

        {!selectedCase && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-[#BBE1FA]/30">
            <p className="text-xs text-[#6B7280]">
              Showing {filteredCases.length ? Math.min((page - 1) * PAGE_SIZE + 1, filteredCases.length) : 0}
              –{Math.min(page * PAGE_SIZE, filteredCases.length)} of {filteredCases.length} cases
              {associateCases.length !== filteredCases.length && ` (${associateCases.length} total)`}
            </p>
            <p className="text-xs text-[#6B7280]">
              {caseStats.active} Active • {caseStats.pending} Pending • {caseStats.closed} Closed
            </p>
          </div>
        )}
      </div>

      <LogoutConfirmModal
        isOpen={showLogoutModal}
        onConfirm={handleLogoutConfirm}
        onCancel={handleLogoutCancel}
        isLoggingOut={isLoggingOut}
      />
    </div>
  );
};

export default AssociateDashboard;