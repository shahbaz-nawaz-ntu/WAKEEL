// src/components/modals/TodayScheduleModal.jsx
import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  FaTimes,
  FaEye,
  FaCalendarDay,
  FaChevronUp,
  FaCalendarCheck,
  FaSave,
  FaSpinner,
  FaStickyNote,
  FaPlusCircle,
  FaSync,
  FaUser,
  FaBuilding,
  FaFileAlt,
  FaGavel,
  FaCalendarAlt,
  FaClock,
  FaUserTie,
  FaMapMarkerAlt,
  FaInfoCircle,
  FaPrint,
  FaDownload,
  FaShare,
  FaList
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import { api } from '../../api/client';
import CaseReportModal from './CaseReportModal';

const TodayScheduleModal = ({ isOpen, onClose, cases = [], onRefresh }) => {
  const [viewingCase, setViewingCase] = useState(null);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [localCases, setLocalCases] = useState([]);
  const [isViewingAll, setIsViewingAll] = useState(false);

  // State for inline hearing date editing
  const [editingCaseId, setEditingCaseId] = useState(null);
  const [hearingDate, setHearingDate] = useState('');
  const [isSavingHearing, setIsSavingHearing] = useState(false);

  const [showAddHearingForm, setShowAddHearingForm] = useState(null);
  const [hearingData, setHearingData] = useState({
    nextDateOfHearing: '',
    hearingNotes: '',
  });
  const [isSaving, setIsSaving] = useState(false);

  const hasLoadedRef = useRef(false);
  const refreshTimeoutRef = useRef(null);

  // ============================================
  // Today's date
  // ============================================
  const todayStr = useMemo(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }, []);

  // ============================================
  // Normalize date
  // ============================================
  const normalizeDate = (dateValue) => {
    if (!dateValue) return null;
    try {
      if (dateValue instanceof Date) {
        return dateValue.toISOString().split('T')[0];
      }
      if (typeof dateValue === 'string') {
        const parsed = new Date(dateValue);
        if (!isNaN(parsed.getTime())) {
          return parsed.toISOString().split('T')[0];
        }
        if (dateValue.match(/^\d{4}-\d{2}-\d{2}$/)) {
          return dateValue;
        }
      }
      if (typeof dateValue === 'number') {
        const date = new Date(dateValue);
        if (!isNaN(date.getTime())) {
          return date.toISOString().split('T')[0];
        }
      }
      return null;
    } catch (e) {
      return null;
    }
  };

  // ============================================
  // Filter today's cases
  // ============================================
  const todayCases = useMemo(() => {
    const casesToUse = localCases.length > 0 ? localCases : cases;
    if (!casesToUse || casesToUse.length === 0) return [];

    return casesToUse.filter(c => {
      const hearingDate = c.nextDateOfHearing || c.nextHearing || c.nexthearing || c.courtDetails?.nextDate;
      if (!hearingDate) return false;
      const normalized = normalizeDate(hearingDate);
      if (!normalized) return false;
      return normalized === todayStr;
    });
  }, [cases, localCases, todayStr]);

  // ============================================
  // Sync local cases
  // ============================================
  useEffect(() => {
    if (cases && cases.length > 0) {
      setLocalCases(cases);
    }
  }, [cases]);

  // ============================================
  // Refresh data
  // ============================================
  const refreshData = async () => {
    if (onRefresh) {
      setIsLoading(true);
      try {
        const result = await onRefresh();
        if (result && result.data) {
          setLocalCases(result.data);
        } else if (result && Array.isArray(result)) {
          setLocalCases(result);
        } else if (result) {
          setLocalCases(result);
        }
        return result;
      } catch (error) {
        console.error('❌ Refresh error:', error);
        return null;
      } finally {
        setIsLoading(false);
      }
    }
    return null;
  };

  useEffect(() => {
    if (isOpen && !hasLoadedRef.current) {
      hasLoadedRef.current = true;
      refreshData();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      hasLoadedRef.current = false;
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = null;
      }
    }
  }, [isOpen]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && isOpen) {
        refreshData();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isOpen]);

  // ============================================
  // Date formatting
  // ============================================
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  const formatDateLong = (dateStr) => {
    if (!dateStr) return 'Not scheduled';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  // ============================================
  // View case - Opens Full Case Report
  // ============================================
  const handleViewCase = (caseItem) => {
    if (!caseItem) {
      toast.error('No case data available');
      return;
    }
    setViewingCase(caseItem);
    setIsReportOpen(true);
  };

  const handleCloseReport = () => {
    setIsReportOpen(false);
    setViewingCase(null);
  };

  // ============================================
  // View All Cases
  // ============================================
  const handleViewAllCases = () => {
    setIsViewingAll(true);
    if (todayCases.length > 0) {
      setViewingCase({ 
        ...todayCases[0], 
        _isAllCases: true,
        totalCases: todayCases.length,
        allCases: todayCases 
      });
      setIsReportOpen(true);
    } else {
      toast.error('No cases to view');
    }
  };

  // ============================================
  // OPEN HEARING DATE PICKER (Inline)
  // ============================================
  const openHearingPicker = (caseItem, e) => {
    e.stopPropagation(); // Prevent row click from triggering
    const caseId = caseItem._id || caseItem.id;
    
    // Close any other open pickers
    if (editingCaseId === caseId) {
      setEditingCaseId(null);
      setHearingDate('');
    } else {
      setEditingCaseId(caseId);
      // Set default date to tomorrow (since today is already scheduled)
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setHearingDate(tomorrow.toISOString().split('T')[0]);
    }
  };

  // ============================================
  // SAVE HEARING DATE (Inline)
  // ============================================
  const handleSaveHearingInline = async (caseItem) => {
    if (!hearingDate) {
      toast.error('Please select a hearing date');
      return;
    }

    setIsSavingHearing(true);
    const caseId = caseItem._id || caseItem.id;

    try {
      const updateData = {
        nextDateOfHearing: hearingDate,
        nextHearing: hearingDate,
        nexthearing: hearingDate,
        updatedAt: new Date().toISOString()
      };

      const response = await api.patch(`/cases/${caseId}`, updateData);

      if (response && response.success === true) {
        toast.success('✅ Next hearing date added successfully!');

        const updatedCase = response.data || response;

        setLocalCases(prev =>
          prev.map(c => (c._id === caseId || c.id === caseId) ? { ...c, ...updatedCase } : c)
        );

        if (onRefresh) {
          await refreshData();
        }

        // Close the editing mode
        setEditingCaseId(null);
        setHearingDate('');
      } else {
        toast.error(response?.error || 'Failed to add hearing date');
      }
    } catch (error) {
      console.error('❌ Error saving hearing:', error);
      toast.error('Failed to add hearing date. Please try again.');
    } finally {
      setIsSavingHearing(false);
    }
  };

  // ============================================
  // Add hearing panel (Original - kept for compatibility)
  // ============================================
  const toggleAddHearingForm = (caseItem) => {
    const caseId = caseItem._id || caseItem.id;
    if (showAddHearingForm === caseId) {
      setShowAddHearingForm(null);
      setHearingData({ nextDateOfHearing: '', hearingNotes: '' });
    } else {
      setShowAddHearingForm(caseId);
      setHearingData({ nextDateOfHearing: '', hearingNotes: '' });
    }
  };

  // ============================================
  // Save hearing (Original - kept for compatibility)
  // ============================================
  const handleSaveHearing = async (caseItem) => {
    const caseId = caseItem._id || caseItem.id;

    if (!hearingData.nextDateOfHearing) {
      toast.error('Please select a hearing date');
      return;
    }

    setIsSaving(true);

    try {
      const updateData = {
        nextDateOfHearing: hearingData.nextDateOfHearing,
        nextHearing: hearingData.nextDateOfHearing,
        nexthearing: hearingData.nextDateOfHearing,
        hearingNotes: hearingData.hearingNotes || '',
        remarks: hearingData.hearingNotes || caseItem.remarks || '',
        updatedAt: new Date().toISOString()
      };

      const response = await api.patch(`/cases/${caseId}`, updateData);

      if (response && response.success === true) {
        toast.success('✅ Next hearing date added successfully!');

        const updatedCase = response.data || response;

        setLocalCases(prev =>
          prev.map(c => (c._id === caseId || c.id === caseId) ? { ...c, ...updatedCase } : c)
        );

        if (onRefresh) {
          await refreshData();
        }

        setShowAddHearingForm(null);
        setHearingData({ nextDateOfHearing: '', hearingNotes: '' });
      } else {
        toast.error(response?.error || 'Failed to add hearing date');
      }
    } catch (error) {
      console.error('❌ Error saving hearing:', error);
      toast.error('Failed to add hearing date. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // Field helpers - ONLY 6 FIELDS
  // ============================================
  
  // Name of the Court
  const getCourtName = (caseItem) => {
    return caseItem.nameOfCourt || caseItem.courtDetails?.courtName || caseItem.courtName || 'N/A';
  };

  // Nature of the Case
  const getNatureOfCase = (caseItem) => {
    return caseItem.natureOfCase || caseItem.caseType || caseItem.natureOfSuit || 'N/A';
  };

  // Title of the Case / Plaintiff VS Defendant
  const getCaseTitle = (caseItem) => {
    if (caseItem.caseTitle || caseItem.title) return caseItem.caseTitle || caseItem.title;
    if (caseItem.plaintiff || caseItem.defendant) {
      return `${caseItem.plaintiff || 'N/A'} VS ${caseItem.defendant || 'N/A'}`;
    }
    return 'Untitled Case';
  };

  // Hearing heading (Today's Hearing or Next Hearing)
  const getHearingHeading = (caseItem) => {
    const hearingDate = caseItem.nextDateOfHearing || caseItem.nextHearing || caseItem.nexthearing || caseItem.courtDetails?.nextDate;
    if (!hearingDate) return 'Hearing';
    
    const normalized = normalizeDate(hearingDate);
    if (normalized === todayStr) {
      return "Today's Hearing";
    }
    return 'Next Hearing';
  };

  const hasNextHearing = (caseItem) => {
    return caseItem.nextDateOfHearing || caseItem.nextHearing || caseItem.nexthearing;
  };

  const getHearingNotes = (caseItem) => {
    return caseItem.hearingNotes || caseItem.remarks || '';
  };

  // ============================================
  // Manual refresh
  // ============================================
  const handleManualRefresh = async () => {
    setIsLoading(true);
    try {
      const result = await refreshData();
      if (result) {
        toast.success('🔄 Schedule refreshed successfully');
      } else {
        toast.error('Failed to refresh schedule');
      }
    } catch (error) {
      toast.error('Failed to refresh schedule');
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================
  // Case Report Helper - Shows all fields
  // ============================================
  const renderCaseReport = (caseItem) => {
    if (!caseItem) return null;
    
    // Check if this is the "view all" case
    if (caseItem._isAllCases) {
      return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {/* Report Header */}
          <div className="bg-gray-50 border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FaList className="text-gray-600 text-xl" />
                <div>
                  <h4 className="text-gray-800 font-semibold">All Today's Cases</h4>
                  <p className="text-gray-500 text-sm">{caseItem.totalCases} cases scheduled for today</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all">
                  <FaPrint size={16} />
                </button>
                <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all">
                  <FaDownload size={16} />
                </button>
                <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all">
                  <FaShare size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Report Body - Table format like the image */}
          <div className="p-0 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Case No.</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Title of Case</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Plaintiff VS Defendant</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Court Name</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Nature of Case</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">Next Hearing</th>
                </tr>
              </thead>
              <tbody>
                {caseItem.allCases.map((c, index) => (
                  <tr 
                    key={index} 
                    className={`border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                    onClick={() => {
                      setIsReportOpen(false);
                      setTimeout(() => handleViewCase(c), 300);
                    }}
                  >
                    <td className="px-4 py-3 text-sm text-gray-700">#{c.caseNumber || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{c.caseTitle || c.title || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {c.plaintiff || 'N/A'} VS {c.defendant || 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{getCourtName(c)}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{getNatureOfCase(c)}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      <div className="w-20 h-7 border border-gray-300 rounded bg-white"></div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    // Regular single case view - Keeping existing design
    return (
      <div className="bg-white rounded-xl border border-[#BBE1FA]/40 overflow-hidden">
        {/* Report Header */}
        <div className="bg-gradient-to-r from-[#0F4C75] to-[#3282B8] px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FaFileAlt className="text-white text-xl" />
              <div>
                <h4 className="text-white font-bold">Case Report</h4>
                <p className="text-white/70 text-sm">#{caseItem.caseNumber || 'N/A'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 text-white/70 hover:text-white hover:bg-white/20 rounded-lg transition-all">
                <FaPrint size={16} />
              </button>
              <button className="p-2 text-white/70 hover:text-white hover:bg-white/20 rounded-lg transition-all">
                <FaDownload size={16} />
              </button>
              <button className="p-2 text-white/70 hover:text-white hover:bg-white/20 rounded-lg transition-all">
                <FaShare size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Report Body */}
        <div className="p-6 space-y-4">
          {/* Case Title */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#F8FAFC] rounded-lg p-3 border border-[#BBE1FA]/30">
              <p className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold">Case Title</p>
              <p className="text-sm font-medium text-[#1B262C] mt-1">{getCaseTitle(caseItem)}</p>
            </div>
            <div className="bg-[#F8FAFC] rounded-lg p-3 border border-[#BBE1FA]/30">
              <p className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold">Case Number</p>
              <p className="text-sm font-medium text-[#1B262C] mt-1">#{caseItem.caseNumber || 'N/A'}</p>
            </div>
          </div>

          {/* Plaintiff & Defendant */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#F8FAFC] rounded-lg p-3 border border-[#BBE1FA]/30">
              <p className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold flex items-center gap-1">
                <FaUser className="text-[#0F4C75] text-xs" /> Plaintiff
              </p>
              <p className="text-sm font-medium text-[#1B262C] mt-1">{caseItem.plaintiff || 'N/A'}</p>
            </div>
            <div className="bg-[#F8FAFC] rounded-lg p-3 border border-[#BBE1FA]/30">
              <p className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold flex items-center gap-1">
                <FaUser className="text-[#0F4C75] text-xs" /> Defendant
              </p>
              <p className="text-sm font-medium text-[#1B262C] mt-1">{caseItem.defendant || 'N/A'}</p>
            </div>
          </div>

          {/* Court & Nature */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#F8FAFC] rounded-lg p-3 border border-[#BBE1FA]/30">
              <p className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold flex items-center gap-1">
                <FaBuilding className="text-[#0F4C75] text-xs" /> Name of the Court
              </p>
              <p className="text-sm font-medium text-[#1B262C] mt-1">{getCourtName(caseItem)}</p>
            </div>
            <div className="bg-[#F8FAFC] rounded-lg p-3 border border-[#BBE1FA]/30">
              <p className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold flex items-center gap-1">
                <FaGavel className="text-[#0F4C75] text-xs" /> Nature of the Case
              </p>
              <p className="text-sm font-medium text-[#1B262C] mt-1">{getNatureOfCase(caseItem)}</p>
            </div>
          </div>

          {/* Division & District */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#F8FAFC] rounded-lg p-3 border border-[#BBE1FA]/30">
              <p className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold flex items-center gap-1">
                <FaMapMarkerAlt className="text-[#0F4C75] text-xs" /> Division
              </p>
              <p className="text-sm font-medium text-[#1B262C] mt-1">{caseItem.division || 'N/A'}</p>
            </div>
            <div className="bg-[#F8FAFC] rounded-lg p-3 border border-[#BBE1FA]/30">
              <p className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold flex items-center gap-1">
                <FaMapMarkerAlt className="text-[#0F4C75] text-xs" /> District
              </p>
              <p className="text-sm font-medium text-[#1B262C] mt-1">{caseItem.district || 'N/A'}</p>
            </div>
          </div>

          {/* Law Officer */}
          {(caseItem.lawOfficer || caseItem.assignedTo) && (
            <div className="bg-[#F8FAFC] rounded-lg p-3 border border-[#BBE1FA]/30">
              <p className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold flex items-center gap-1">
                <FaUserTie className="text-[#0F4C75] text-xs" /> Law Officer
              </p>
              <p className="text-sm font-medium text-[#1B262C] mt-1">
                {caseItem.lawOfficer?.name || caseItem.assignedTo || 'N/A'}
                {caseItem.lawOfficer?.designation && ` - ${caseItem.lawOfficer.designation}`}
              </p>
            </div>
          )}

          {/* Hearing Details */}
          <div className="bg-gradient-to-r from-[#0F4C75]/5 to-[#3282B8]/5 rounded-lg p-4 border border-[#BBE1FA]/30">
            <div className="flex items-center gap-2 mb-2">
              <FaCalendarCheck className="text-[#0F4C75]" />
              <p className="text-xs font-semibold text-[#1B262C] uppercase tracking-wider">Hearing Details</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold">Hearing Date</p>
                <p className="text-sm font-medium text-[#1B262C] mt-0.5">
                  {formatDate(caseItem.nextDateOfHearing || caseItem.nextHearing || caseItem.nexthearing) || 'Not scheduled'}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold">Status</p>
                <p className="text-sm font-medium text-[#1B262C] mt-0.5">{caseItem.status || 'N/A'}</p>
              </div>
              {(caseItem.hearingNotes || caseItem.remarks) && (
                <div className="col-span-2">
                  <p className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold">Notes</p>
                  <p className="text-sm text-[#1B262C] mt-0.5">{caseItem.hearingNotes || caseItem.remarks}</p>
                </div>
              )}
            </div>
          </div>

          {/* Documents */}
          {(caseItem.copyOfSummon || caseItem.copyOfPlaint || caseItem.relevantDepartmentalRecord) && (
            <div className="bg-[#F8FAFC] rounded-lg p-3 border border-[#BBE1FA]/30">
              <p className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold flex items-center gap-1">
                <FaFileAlt className="text-[#0F4C75] text-xs" /> Documents
              </p>
              <div className="flex flex-wrap gap-2 mt-1">
                {caseItem.copyOfSummon && (
                  <span className="text-xs px-2 py-0.5 bg-red-50 text-red-600 rounded-full border border-red-200">
                    Summon
                  </span>
                )}
                {caseItem.copyOfPlaint && (
                  <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full border border-blue-200">
                    Plaint
                  </span>
                )}
                {caseItem.relevantDepartmentalRecord && (
                  <span className="text-xs px-2 py-0.5 bg-green-50 text-green-600 rounded-full border border-green-200">
                    Departmental Record
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ============================================
  // Loading state
  // ============================================
  if (isLoading && localCases.length === 0) {
    return (
      <React.Fragment>
        <div className="modal-overlay" onClick={onClose} />
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4">
          <div className="modal-container max-w-6xl">
            <div className="modal-header bg-gradient-to-r from-[#0F4C75] to-[#3282B8]">
              <div className="flex items-center gap-2 sm:gap-4">
                <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-xl sm:rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg flex-shrink-0">
                  <FaCalendarDay className="text-base sm:text-2xl text-white" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-xl font-bold text-white">Today's Schedule</h3>
                  <p className="text-white/70 text-[10px] sm:text-sm">Loading...</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 sm:p-2 text-white/60 hover:text-white hover:bg-white/20 rounded-lg sm:rounded-xl transition-all duration-200 flex-shrink-0"
              >
                <FaTimes className="text-base sm:text-xl" />
              </button>
            </div>
            <div className="p-12 flex items-center justify-center">
              <div className="text-center">
                <FaSpinner className="animate-spin text-4xl text-[#3282B8] mx-auto mb-4" />
                <p className="text-[#6B7280]">Loading today's schedule...</p>
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
    );
  }

  if (!isOpen) return null;

  return (
    <React.Fragment>
      {/* Main Modal */}
      <div className="modal-overlay" onClick={onClose} />
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4">
        <div className="modal-container max-w-6xl w-full">

          {/* Header */}
          <div className="modal-header bg-gradient-to-r from-[#0F4C75] to-[#3282B8]">
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-xl sm:rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg flex-shrink-0">
                <FaCalendarDay className="text-base sm:text-2xl text-white" />
              </div>
              <div>
                <h3 className="text-sm sm:text-xl font-bold text-white">Today's Schedule</h3>
                <p className="text-white/70 text-[10px] sm:text-sm">
                  {todayCases.length} case{todayCases.length !== 1 ? 's' : ''} scheduled for today
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              {/* View All Cases Button */}
              {todayCases.length > 0 && (
                <button
                  onClick={handleViewAllCases}
                  className="px-3 py-1.5 text-xs font-medium bg-white/20 hover:bg-white/30 text-white rounded-lg transition-all flex items-center gap-1.5"
                >
                  <FaList className="text-[12px]" />
                  View All ({todayCases.length})
                </button>
              )}
              <button
                onClick={handleManualRefresh}
                disabled={isLoading}
                className="p-1.5 sm:p-2 text-white/60 hover:text-white hover:bg-white/20 rounded-lg sm:rounded-xl transition-all duration-200 disabled:opacity-50"
                title="Refresh"
              >
                <FaSync className={`text-sm sm:text-base ${isLoading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={onClose}
                className="p-1.5 sm:p-2 text-white/60 hover:text-white hover:bg-white/20 rounded-lg sm:rounded-xl transition-all duration-200 flex-shrink-0"
              >
                <FaTimes className="text-base sm:text-xl" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-3 sm:p-4">

            {/* Status bar */}
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs text-[#6B7280]">
                Showing <strong className="text-[#0F4C75]">{todayCases.length}</strong> case{todayCases.length !== 1 ? 's' : ''} for today
              </span>
              {isLoading && (
                <span className="text-xs text-[#3282B8] flex items-center gap-1">
                  <FaSpinner className="animate-spin" />
                  Refreshing...
                </span>
              )}
            </div>

            {/* Cases List View - WITH CLICKABLE EMPTY BOXES */}
            {todayCases.length > 0 ? (
              <div className="border border-[#BBE1FA]/40 rounded-xl overflow-hidden">
                <div className="max-h-[65vh] overflow-y-auto scrollbar-hide">
                  <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 z-10">
                      <tr className="bg-gradient-to-r from-[#0F4C75] to-[#3282B8] text-white">
                        <th className="px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap">Case No.</th>
                        <th className="px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider min-w-[160px]">Title of Case</th>
                        <th className="px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider min-w-[160px]">Plaintiff VS Defendant</th>
                        <th className="px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap">Court Name</th>
                        <th className="px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap">Nature of Case</th>
                        <th className="px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap">Next Hearing</th>
                      </tr>
                    </thead>
                    <tbody>
                      {todayCases.map((caseItem, idx) => {
                        const caseId = caseItem._id || caseItem.id;
                        const hasExistingHearing = hasNextHearing(caseItem);
                        const isEditing = editingCaseId === caseId;

                        return (
                          <React.Fragment key={caseId}>
                            <tr
                              className={`${idx % 2 === 0 ? 'bg-white' : 'bg-[#F8FAFC]'} border-b border-[#BBE1FA]/20 hover:bg-[#3282B8]/5 transition-colors align-top cursor-pointer`}
                              onClick={() => handleViewCase(caseItem)}
                            >
                              {/* Case Number */}
                              <td className="px-3 py-3 text-xs font-semibold text-[#0F4C75] whitespace-nowrap">
                                #{caseItem.caseNumber || 'N/A'}
                              </td>

                              {/* Title of the Case */}
                              <td className="px-3 py-3 text-xs text-[#1B262C]">
                                <span className="font-medium">{caseItem.caseTitle || caseItem.title || 'N/A'}</span>
                              </td>

                              {/* Plaintiff VS Defendant */}
                              <td className="px-3 py-3">
                                <div className="text-xs font-semibold text-[#1B262C] flex items-center gap-1.5 flex-wrap">
                                  <FaUser className="text-[9px] text-[#0F4C75] flex-shrink-0" />
                                  <span>{caseItem.plaintiff || 'N/A'} <span className="text-[#3282B8] font-bold">VS</span> {caseItem.defendant || 'N/A'}</span>
                                </div>
                              </td>

                              {/* Name of the Court */}
                              <td className="px-3 py-3 text-xs text-[#1B262C]">
                                <span className="flex items-center gap-1.5">
                                  <FaBuilding className="text-[10px] text-[#3282B8] flex-shrink-0" />
                                  <span>{getCourtName(caseItem)}</span>
                                </span>
                              </td>

                              {/* Nature of the Case */}
                              <td className="px-3 py-3 text-xs text-[#1B262C] whitespace-nowrap">
                                {getNatureOfCase(caseItem)}
                              </td>

                              {/* Next Hearing - CLICKABLE EMPTY BOX */}
                              <td className="px-3 py-3">
                                {isEditing ? (
                                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                    <input
                                      type="date"
                                      value={hearingDate}
                                      onChange={(e) => setHearingDate(e.target.value)}
                                      className="w-28 px-1.5 py-1 border border-[#BBE1FA] rounded text-xs focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent bg-white"
                                      min={new Date().toISOString().split('T')[0]}
                                      autoFocus
                                    />
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleSaveHearingInline(caseItem);
                                      }}
                                      disabled={isSavingHearing}
                                      className="px-2 py-1 text-xs bg-[#0F4C75] text-white rounded hover:bg-[#3282B8] transition-all disabled:opacity-50 flex items-center gap-1"
                                    >
                                      {isSavingHearing ? (
                                        <FaSpinner className="animate-spin text-[10px]" />
                                      ) : (
                                        <FaSave className="text-[10px]" />
                                      )}
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setEditingCaseId(null);
                                        setHearingDate('');
                                      }}
                                      className="px-2 py-1 text-xs text-[#6B7280] hover:text-[#1B262C] transition-all"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <div
                                    className="w-20 h-7 border border-[#BBE1FA] rounded-lg bg-white/50 hover:border-[#0F4C75] hover:bg-[#F0F4F8] hover:shadow-md transition-all cursor-pointer flex items-center justify-center"
                                    onClick={(e) => openHearingPicker(caseItem, e)}
                                    title="Click to add hearing date"
                                  >
                                    <span className="text-[#BBE1FA] text-xs">+</span>
                                  </div>
                                )}
                              </td>
                            </tr>
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="empty-state py-8">
                <div className="empty-icon text-5xl">📅</div>
                <h3 className="text-base font-semibold text-[#1B262C] mt-2">No cases scheduled for today</h3>
                <p className="text-sm text-[#6B7280]">You have no hearings or cases scheduled for today</p>
                <div className="flex items-center justify-center gap-2 mt-3">
                  <button onClick={onClose} className="btn btn-secondary text-sm">Close</button>
                </div>
              </div>
            )}

            {/* Footer */}
            {todayCases.length > 0 && (
              <div className="mt-3 p-2.5 bg-gradient-to-r from-[#F0F4F8] to-[#F8FAFC] rounded-lg border border-[#BBE1FA]/30 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[#6B7280]">
                  <strong className="text-[#0F4C75]">{todayCases.length}</strong> case{todayCases.length !== 1 ? 's' : ''} scheduled today
                </span>
                <button onClick={onClose} className="btn btn-secondary btn-sm text-xs px-3 py-1">Close</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Case Report Modal - Shows full case details */}
      <CaseReportModal
        isOpen={isReportOpen}
        onClose={handleCloseReport}
        caseData={viewingCase}
        onAddHearing={(caseItem) => {
          handleCloseReport();
          setTimeout(() => {
            toggleAddHearingForm(caseItem);
          }, 300);
        }}
      />
    </React.Fragment>
  );
};

export default TodayScheduleModal;