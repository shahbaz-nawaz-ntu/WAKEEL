// src/pages/Associates.jsx - FIXED BACK BUTTON

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FaArrowLeft,
  FaBriefcase,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaAngleDoubleLeft,
  FaAngleDoubleRight,
  FaEdit,
  FaEnvelope,
  FaExclamationCircle,
  FaEye,
  FaFilter,
  FaPhone,
  FaPlus,
  FaSearch,
  FaSort,
  FaSortDown,
  FaSortUp,
  FaSpinner,
  FaSync,
  FaTimes,
  FaTrash,
  FaUser,
  FaUserPlus,
  FaUsers,
  FaCalendarAlt,
  FaBuilding,
  FaGavel,
  FaFolderOpen,
  FaArrowRight,
  FaClock,
  FaFileAlt,
  FaUserTie,
  FaUserCircle,
  FaFilePdf,
  FaFileWord,
  FaFile,
  FaExclamationTriangle,
  FaIdCard,
  FaUserCog,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../api/client';

// ============================================
// STATUS BADGE COMPONENT
// ============================================
const StatusBadge = ({ status }) => {
  const isActive = String(status || '').toLowerCase() === 'active';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
        isActive
          ? 'bg-emerald-50 text-emerald-700'
          : 'bg-rose-50 text-rose-700'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isActive ? 'bg-emerald-500' : 'bg-rose-500'
        }`}
      />
      {status || 'Unknown'}
    </span>
  );
};

// ============================================
// CASE STATUS BADGE
// ============================================
const CaseStatusBadge = ({ status }) => {
  const colors = {
    active: 'bg-green-50 text-green-700',
    pending: 'bg-amber-50 text-amber-700',
    closed: 'bg-gray-50 text-gray-600',
  };
  const dotColor = {
    active: 'bg-green-500',
    pending: 'bg-amber-500',
    closed: 'bg-gray-500',
  };
  const statusClass = colors[status?.toLowerCase()] || colors.pending;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-medium ${statusClass}`}>
      <span className={`w-1 h-1 rounded-full ${dotColor[status?.toLowerCase()] || dotColor.pending}`} />
      {status || 'Pending'}
    </span>
  );
};

// ============================================
// HELPER FUNCTIONS
// ============================================
const getSafeValue = (value, fallback = 'N/A') => {
  if (!value) return fallback;
  if (typeof value === 'string' || typeof value === 'number') return value;
  if (typeof value === 'object') {
    return value.name || value.title || value.label || value.email || fallback;
  }
  return fallback;
};

const formatDate = (dateValue) => {
  if (!dateValue) return 'N/A';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const formatDateLong = (dateValue) => {
  if (!dateValue) return 'N/A';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  department: '',
  phone: '',
  status: 'active',
};

const ITEMS_PER_PAGE_OPTIONS = [4, 8, 10, 20];
const DEFAULT_ITEMS_PER_PAGE = 10;

// ============================================
// PAGE NUMBER GENERATOR (with ellipsis)
// ============================================
const getPageNumbers = (current, total, siblingCount = 1) => {
  const totalNumbersShown = siblingCount * 2 + 5;

  if (total <= totalNumbersShown) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const leftSibling = Math.max(current - siblingCount, 1);
  const rightSibling = Math.min(current + siblingCount, total);

  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < total - 1;

  const pages = [1];

  if (showLeftEllipsis) {
    pages.push('left-ellipsis');
  } else {
    for (let i = 2; i < leftSibling; i++) pages.push(i);
  }

  for (let i = Math.max(leftSibling, 2); i <= Math.min(rightSibling, total - 1); i++) {
    pages.push(i);
  }

  if (showRightEllipsis) {
    pages.push('right-ellipsis');
  } else {
    for (let i = rightSibling + 1; i < total; i++) pages.push(i);
  }

  if (total > 1) pages.push(total);

  return pages;
};

// ============================================
// PROFESSIONAL PAGINATION BAR
// ============================================
const PaginationBar = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  itemsPerPageOptions,
  onPageChange,
  onItemsPerPageChange,
}) => {
  if (totalItems === 0) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);
  const pageNumbers = getPageNumbers(currentPage, totalPages);

  const baseBtn =
    'flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-xs font-bold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-35';

  return (
    <div className="mt-6 flex flex-col gap-4 rounded-xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <p className="text-[11px] text-slate-500">
          Showing <span className="font-semibold text-slate-800">{startItem}</span>–
          <span className="font-semibold text-slate-800">{endItem}</span> of{' '}
          <span className="font-semibold text-slate-800">{totalItems}</span> associates
        </p>
        <div className="flex items-center gap-2">
          <label htmlFor="associatesPerPage" className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Rows
          </label>
          <select
            id="associatesPerPage"
            value={itemsPerPage}
            onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
            className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-600 outline-none transition-all hover:border-slate-300 focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
          >
            {itemsPerPageOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className={`${baseBtn} border border-slate-200 text-slate-500 hover:border-[#3282B8] hover:text-[#0F4C75]`}
          title="First page"
        >
          <FaAngleDoubleLeft className="text-[10px]" />
        </button>
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className={`${baseBtn} border border-slate-200 text-slate-500 hover:border-[#3282B8] hover:text-[#0F4C75]`}
          title="Previous page"
        >
          <FaChevronLeft className="text-[10px]" />
        </button>

        <div className="mx-1 hidden items-center gap-1 sm:flex">
          {pageNumbers.map((page, idx) =>
            page === 'left-ellipsis' || page === 'right-ellipsis' ? (
              <span key={`${page}-${idx}`} className="flex h-9 w-9 items-center justify-center text-xs font-bold text-slate-300">
                &hellip;
              </span>
            ) : (
              <button
                type="button"
                key={page}
                onClick={() => onPageChange(page)}
                aria-current={page === currentPage ? 'page' : undefined}
                className={`${baseBtn} ${
                  page === currentPage
                    ? 'bg-[#0F4C75] text-white shadow-md shadow-[#0F4C75]/25'
                    : 'border border-slate-200 text-slate-600 hover:border-[#3282B8] hover:text-[#0F4C75]'
                }`}
              >
                {page}
              </button>
            )
          )}
        </div>

        <span className="px-3 text-xs font-bold text-slate-600 sm:hidden">
          {currentPage} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className={`${baseBtn} border border-slate-200 text-slate-500 hover:border-[#3282B8] hover:text-[#0F4C75]`}
          title="Next page"
        >
          <FaChevronRight className="text-[10px]" />
        </button>
        <button
          type="button"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          className={`${baseBtn} border border-slate-200 text-slate-500 hover:border-[#3282B8] hover:text-[#0F4C75]`}
          title="Last page"
        >
          <FaAngleDoubleRight className="text-[10px]" />
        </button>
      </nav>
    </div>
  );
};

// ============================================
// MAIN ASSOCIATES COMPONENT
// ============================================
const Associates = () => {
  const navigate = useNavigate();

  const [associates, setAssociates] = useState([]);
  const [allCases, setAllCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(DEFAULT_ITEMS_PER_PAGE);

  const [showModal, setShowModal] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const [viewingAssociate, setViewingAssociate] = useState(null);
  const [editingAssociate, setEditingAssociate] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formData, setFormData] = useState(EMPTY_FORM);

  const [associateCases, setAssociateCases] = useState([]);
  const [loadingCases, setLoadingCases] = useState(false);
  const [caseFetchError, setCaseFetchError] = useState(null);

  const isReturningToAddCase = sessionStorage.getItem('returnTo') === 'add-case';
  const pendingAssociateName = sessionStorage.getItem('pendingAssociateName');

  // ============================================
  // FETCH ASSOCIATES DATA
  // ============================================
  const fetchAssociates = useCallback(
    async ({ showRefreshState = false } = {}) => {
      try {
        if (showRefreshState) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const response = await api.get('/associates');
        const data = response?.data?.data || response?.data || response || [];
        setAssociates(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Error fetching associates:', error);
        toast.error('Failed to load associates.');
        setAssociates([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  // ============================================
  // FETCH ALL CASES DATA
  // ============================================
  const fetchAllCases = useCallback(async () => {
    try {
      const response = await api.get('/cases');
      const data = response?.data?.data || response?.data || response || [];
      const casesArray = Array.isArray(data) ? data : [];
      setAllCases(casesArray);
      return casesArray;
    } catch (error) {
      console.error('Error fetching cases:', error);
      return [];
    }
  }, []);

  // ============================================
  // FETCH CASES SPECIFIC TO ASSOCIATE
  // ============================================
  const fetchAssociateCases = useCallback(async (associate) => {
    if (!associate) return;

    const associateId = (associate._id || associate.id || '').toString();
    const associateName = (associate.name || '').toLowerCase().trim();
    const associateEmail = (associate.email || '').toLowerCase().trim();

    setLoadingCases(true);
    setAssociateCases([]);
    setCaseFetchError(null);

    try {
      let cases = allCases;
      if (cases.length === 0) {
        cases = await fetchAllCases();
      }

      if (cases.length === 0) {
        setAssociateCases([]);
        return;
      }

      const matches = cases.filter((c) => {
        const assignedTo = getSafeValue(c.assignedTo, '').toLowerCase();
        const assignedToEmail = (c.assignedToEmail || '').toLowerCase();
        const assignedToId = (c.assignedToId || c.associateId || '').toString();
        const plaintiff = (c.plaintiff || '').toLowerCase();
        const defendant = (c.defendant || '').toLowerCase();
        const party = (c.party || '').toLowerCase();
        const title = (c.caseTitle || c.title || '').toLowerCase();

        const isAssignedDirectly =
          (associateId && assignedToId === associateId) ||
          (associateEmail && (assignedTo.includes(associateEmail) || assignedToEmail.includes(associateEmail))) ||
          (associateName && assignedTo.includes(associateName));

        const isNameMentioned =
          associateName &&
          (plaintiff.includes(associateName) ||
            defendant.includes(associateName) ||
            party.includes(associateName) ||
            title.includes(associateName));

        return isAssignedDirectly || isNameMentioned;
      });

      setAssociateCases(matches);
    } catch (error) {
      console.error('Error matching cases:', error);
      setCaseFetchError(error.message || 'Failed to map associate cases');
    } finally {
      setLoadingCases(false);
    }
  }, [allCases, fetchAllCases]);

  useEffect(() => {
    fetchAssociates();
    fetchAllCases();
  }, [fetchAssociates, fetchAllCases]);

  useEffect(() => {
    if (pendingAssociateName && isReturningToAddCase) {
      setEditingAssociate(null);
      setFormData({
        ...EMPTY_FORM,
        name: pendingAssociateName,
      });
      setShowModal(true);
      toast.success(`Associate pre-filled: ${pendingAssociateName}`);
    }
  }, [pendingAssociateName, isReturningToAddCase]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, sortField, sortDirection]);

  // ============================================
  // HELPERS & FILTERING
  // ============================================
  const normalizeText = (val) => String(val || '').trim().toLowerCase();
  const getAssociateId = (assoc) => assoc?._id || assoc?.id;
  const getStatus = (assoc) => (normalizeText(assoc?.status || 'active') === 'inactive' ? 'inactive' : 'active');

  const getInitials = (name) => {
    const parts = String(name || 'Associate').trim().split(/\s+/).filter(Boolean);
    return parts.slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  };

  const filteredAndSortedAssociates = useMemo(() => {
    const query = normalizeText(searchTerm);

    const filtered = associates.filter((assoc) => {
      const name = normalizeText(assoc.name);
      const email = normalizeText(assoc.email);
      const department = normalizeText(assoc.department);
      const status = getStatus(assoc);

      const matchesSearch = !query || name.includes(query) || email.includes(query) || department.includes(query);
      const matchesStatus = statusFilter === 'all' || status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    return [...filtered].sort((a, b) => {
      const first = normalizeText(a[sortField]);
      const second = normalizeText(b[sortField]);
      const res = first.localeCompare(second, undefined, { numeric: true, sensitivity: 'base' });
      return sortDirection === 'asc' ? res : -res;
    });
  }, [associates, searchTerm, statusFilter, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedAssociates.length / itemsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedAssociates = useMemo(() => {
    const start = (safeCurrentPage - 1) * itemsPerPage;
    return filteredAndSortedAssociates.slice(start, start + itemsPerPage);
  }, [filteredAndSortedAssociates, safeCurrentPage, itemsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const handleItemsPerPageChange = (value) => {
    setItemsPerPage(value);
    setCurrentPage(1);
  };

  // ============================================
  // FIXED BACK BUTTON HANDLER
  // ============================================
  const handleBack = () => {
    // Clear session storage
    sessionStorage.removeItem('returnTo');
    sessionStorage.removeItem('pendingAssociateName');
    sessionStorage.removeItem('pendingAssociateAction');
    sessionStorage.removeItem('addCaseFormData');
    
    // Use window.location directly for reliable navigation
    window.location.href = '/dashboard';
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setSortField(field);
    setSortDirection('asc');
  };

  const renderSortIcon = (field) => {
    if (sortField !== field) return <FaSort className="text-[10px] opacity-40" />;
    return sortDirection === 'asc' ? <FaSortUp className="text-[10px]" /> : <FaSortDown className="text-[10px]" />;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const closeFormModal = (options = {}) => {
    setShowModal(false);
    setEditingAssociate(null);
    setFormData(EMPTY_FORM);
    if (options.clearPending) {
      sessionStorage.removeItem('pendingAssociateName');
      sessionStorage.removeItem('pendingAssociateAction');
      sessionStorage.removeItem('returnTo');
    }
  };

  const openCreateModal = () => {
    setEditingAssociate(null);
    setFormData({
      ...EMPTY_FORM,
      name: pendingAssociateName || '',
    });
    setShowModal(true);
  };

  const openEditModal = (associate) => {
    setEditingAssociate(associate);
    setFormData({
      name: associate.name || '',
      email: associate.email || '',
      password: '',
      department: associate.department || '',
      phone: associate.phone || '',
      status: getStatus(associate),
    });
    setShowModal(true);
  };

  const openViewModal = async (associate) => {
    setViewingAssociate(associate);
    setViewModal(true);
    await fetchAssociateCases(associate);
  };

  const handleViewCase = (caseItem) => {
    setViewModal(false);
    setViewingAssociate(null);
    setAssociateCases([]);
    
    setTimeout(() => {
      if (typeof window.__handleView === 'function') {
        window.__handleView(caseItem);
      } else {
        const event = new CustomEvent('openCaseDetail', { detail: { case: caseItem } });
        window.dispatchEvent(event);
        toast.info(`Opening case: ${caseItem.caseNumber || caseItem.title || 'Untitled'}`);
      }
    }, 300);
  };

  const handleEditCase = (caseItem) => {
    setViewModal(false);
    setViewingAssociate(null);
    setAssociateCases([]);
    
    setTimeout(() => {
      if (typeof window.__editCase === 'function') {
        window.__editCase(caseItem);
      } else {
        toast.info(`Opening edit for: ${caseItem.caseNumber || caseItem.title || 'Untitled'}`);
      }
    }, 300);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = formData.name.trim();
    const email = formData.email.trim();

    if (!name || !email) {
      toast.error('Name and email are required.');
      return;
    }

    if (!editingAssociate && !formData.password.trim()) {
      toast.error('Password is required for a new associate.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name,
        email,
        department: formData.department.trim(),
        phone: formData.phone.trim(),
        status: formData.status,
      };

      if (formData.password.trim()) {
        payload.password = formData.password;
      }

      if (editingAssociate) {
        const id = getAssociateId(editingAssociate);
        await api.put(`/associates/${id}`, payload);
        toast.success('Associate updated successfully.');
      } else {
        await api.post('/associates', payload);
        toast.success('Associate created successfully.');

        if (isReturningToAddCase) {
          closeFormModal({ clearPending: true });
          navigate('/cases/add');
          return;
        }

        const newTotal = associates.length + 1;
        const newTotalPages = Math.ceil(newTotal / itemsPerPage) || 1;
        setCurrentPage(newTotalPages);
      }

      closeFormModal();
      await fetchAssociates({ showRefreshState: true });
    } catch (error) {
      console.error('Save error:', error);
      toast.error(error?.response?.data?.error || 'Failed to save associate.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    const id = getAssociateId(deleteConfirm);
    if (!id) return;

    setIsDeleting(true);
    try {
      await api.delete(`/associates/${id}`);
      toast.success('Associate deleted successfully.');
      setDeleteConfirm(null);

      if (viewingAssociate && getAssociateId(viewingAssociate) === id) {
        setViewModal(false);
        setViewingAssociate(null);
      }

      await fetchAssociates({ showRefreshState: true });
    } catch (error) {
      console.error('Delete error:', error);
      toast.error(error?.response?.data?.error || 'Failed to delete associate.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#F0F4F8]">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-lg border border-[#BBE1FA]">
            <FaSpinner className="animate-spin text-3xl text-[#0F4C75]" />
          </div>
          <p className="text-sm font-semibold text-slate-600">Loading associates directory...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F0F4F8]">
      <div className="w-full px-4 py-4 sm:px-6 lg:px-8">
        {/* ===== BACK NAVIGATION ===== */}
        <div className="mb-4">
          <button
            type="button"
            onClick={handleBack}
            className="group inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 shadow-sm transition-all hover:border-[#3282B8]/40 hover:bg-slate-50 hover:text-[#0F4C75]"
          >
            <FaArrowLeft className="text-[10px] transition-transform group-hover:-translate-x-1" />
            Back to Dashboard
          </button>
        </div>

        {/* ===== SIMPLE HEADER WITH ADD BUTTON ===== */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Associates</h1>
            <p className="text-sm text-slate-500">Manage team profiles, active case assignments, and account permissions.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchAssociates({ showRefreshState: true })}
              disabled={refreshing}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-[#0F4C75] disabled:opacity-50"
              title="Refresh Data"
            >
              <FaSync className={`text-sm ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#0F4C75] px-5 text-xs font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl"
            >
              <FaUserPlus className="text-sm" />
              Add Associate
            </button>
          </div>
        </div>

        {/* ===== SEARCH AND FILTERS ===== */}
        <div className="mb-6 rounded-2xl bg-white p-4 shadow-sm border border-slate-200/80">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, email, or department..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-10 text-sm font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-[#3282B8] focus:bg-white focus:ring-2 focus:ring-[#3282B8]/10"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600"
                >
                  <FaTimes className="text-xs" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <FaFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-11 appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-9 text-xs font-semibold text-slate-600 outline-none transition-all hover:border-slate-300 focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                </select>
              </div>

              {(searchTerm || statusFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('all');
                  }}
                  className="h-11 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-500 transition-colors hover:bg-slate-50 hover:text-[#0F4C75]"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ===== ASSOCIATES TABLE ===== */}
        {filteredAndSortedAssociates.length > 0 ? (
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm border border-slate-200/80">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-4 cursor-pointer transition-colors hover:text-[#0F4C75] min-w-[200px]" onClick={() => handleSort('name')}>
                      <div className="flex items-center gap-1.5">
                        <span>Associate</span>
                        {renderSortIcon('name')}
                      </div>
                    </th>
                    <th scope="col" className="px-4 py-4 cursor-pointer transition-colors hover:text-[#0F4C75] min-w-[150px]" onClick={() => handleSort('department')}>
                      <div className="flex items-center gap-1.5">
                        <span>Department</span>
                        {renderSortIcon('department')}
                      </div>
                    </th>
                    <th scope="col" className="px-4 py-4 cursor-pointer transition-colors hover:text-[#0F4C75] min-w-[200px]" onClick={() => handleSort('email')}>
                      <div className="flex items-center gap-1.5">
                        <span>Contact</span>
                        {renderSortIcon('email')}
                      </div>
                    </th>
                    <th scope="col" className="px-4 py-4 min-w-[120px]">Status</th>
                    <th scope="col" className="px-4 py-4 text-right min-w-[180px]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {paginatedAssociates.map((assoc) => {
                    const id = getAssociateId(assoc);
                    return (
                      <tr key={id} className="transition-colors hover:bg-[#F8FBFD]">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F4C75] to-[#3282B8] text-sm font-bold text-white shadow-sm">
                              {getInitials(assoc.name)}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">{assoc.name || 'Unnamed Associate'}</p>
                              <p className="text-[10px] text-slate-400 font-mono">ID: {id?.substring(0, 8)}...</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1.5 text-slate-600">
                            <FaBuilding className="text-slate-400 text-[10px]" />
                            <span>{assoc.department || 'General Practice'}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5 text-slate-600">
                              <FaEnvelope className="text-slate-400 text-[10px]" />
                              <span className="truncate max-w-[180px]">{assoc.email || 'N/A'}</span>
                            </div>
                            {assoc.phone && (
                              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                                <FaPhone className="text-[9px]" />
                                <span>{assoc.phone}</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <StatusBadge status={getStatus(assoc)} />
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openViewModal(assoc)}
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-all hover:border-[#3282B8] hover:bg-[#F7FBFE] hover:text-[#0F4C75]"
                              title="View Full Details"
                            >
                              <FaEye className="text-xs" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(assoc)}
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-all hover:border-amber-400 hover:bg-amber-50 hover:text-amber-700"
                              title="Edit Associate"
                            >
                              <FaEdit className="text-xs" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirm(assoc)}
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-rose-500 transition-all hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                              title="Delete Associate"
                            >
                              <FaTrash className="text-xs" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* ===== PAGINATION ===== */}
            <PaginationBar
              currentPage={safeCurrentPage}
              totalPages={totalPages}
              totalItems={filteredAndSortedAssociates.length}
              itemsPerPage={itemsPerPage}
              itemsPerPageOptions={ITEMS_PER_PAGE_OPTIONS}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={handleItemsPerPageChange}
            />
          </div>
        ) : (
          <div className="rounded-2xl bg-white p-16 text-center shadow-sm border border-slate-200/80">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-slate-400 mb-4">
              <FaUsers className="text-3xl" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Associates Found</h3>
            <p className="mt-1 text-sm text-slate-500">Try adjusting your search criteria or add a new associate record.</p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0F4C75] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#0B3B5C] hover:shadow-md"
            >
              <FaUserPlus />
              Add Associate
            </button>
          </div>
        )}
      </div>

      {/* ============================================ */}
      {/* FULL SCREEN VIEW MODAL - WITHOUT PROFILE HEADER */}
      {/* ============================================ */}
      {viewModal && viewingAssociate && (
        <div className="fixed inset-0 z-50 bg-[#F0F4F8] overflow-y-auto">
          <div className="min-h-screen w-full">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-slate-200/80 shadow-sm px-6 py-4">
              <div className="max-w-7xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => {
                      setViewModal(false);
                      setViewingAssociate(null);
                      setAssociateCases([]);
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#0F4C75] transition-all shadow-sm"
                  >
                    <FaArrowLeft className="text-sm" />
                  </button>
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#0F4C75] to-[#3282B8] text-white shadow-md shadow-[#0F4C75]/20">
                      <FaUserCircle className="text-xl" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-800">Associate Details</h2>
                      <p className="text-sm text-slate-500">View complete associate information and assigned cases</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setViewModal(false);
                      openEditModal(viewingAssociate);
                      setViewingAssociate(null);
                    }}
                    className="flex h-10 items-center gap-2 rounded-xl bg-[#0F4C75] text-white px-4 text-sm font-semibold hover:bg-[#0B3B5C] transition-colors shadow-sm shadow-[#0F4C75]/20"
                  >
                    <FaEdit className="text-xs" /> Edit Profile
                  </button>
                  <button
                    onClick={() => {
                      setViewModal(false);
                      setViewingAssociate(null);
                      setAssociateCases([]);
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 transition-colors"
                  >
                    <FaTimes className="text-sm" />
                  </button>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-6 py-8">
              {/* ===== ALL ASSOCIATE DETAILS ===== */}
              <div className="mb-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="bg-gradient-to-r from-[#0F4C75]/5 to-[#3282B8]/5 px-8 py-4 border-b border-slate-200/80">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-[#0F4C75] to-[#3282B8] shadow-sm shadow-[#0F4C75]/20">
                      <FaUserCog className="text-white text-sm" />
                    </div>
                    <h4 className="text-sm font-bold text-[#0F4C75] uppercase tracking-wider">All Associate Details</h4>
                  </div>
                </div>
                <div className="p-6 bg-white">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Full Name</p>
                      <p className="text-sm font-semibold text-slate-700 mt-0.5">{viewingAssociate.name || 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Email Address</p>
                      <p className="text-sm font-semibold text-slate-700 mt-0.5 truncate">{viewingAssociate.email || 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Phone Number</p>
                      <p className="text-sm font-semibold text-slate-700 mt-0.5">{viewingAssociate.phone || 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Department</p>
                      <p className="text-sm font-semibold text-slate-700 mt-0.5">{viewingAssociate.department || 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Account Status</p>
                      <p className="text-sm font-semibold capitalize mt-0.5">
                        <span className={`inline-flex items-center gap-1.5 ${getStatus(viewingAssociate) === 'active' ? 'text-emerald-600' : 'text-rose-600'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${getStatus(viewingAssociate) === 'active' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                          {getStatus(viewingAssociate)}
                        </span>
                      </p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Associate ID</p>
                      <p className="text-sm font-semibold text-slate-700 font-mono mt-0.5">{getAssociateId(viewingAssociate) || 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Created Date</p>
                      <p className="text-sm font-semibold text-slate-700 mt-0.5">{formatDateLong(viewingAssociate.createdAt)}</p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Last Updated</p>
                      <p className="text-sm font-semibold text-slate-700 mt-0.5">{formatDateLong(viewingAssociate.updatedAt)}</p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Total Cases Assigned</p>
                      <p className="text-sm font-semibold text-[#0F4C75] mt-0.5">{associateCases.length}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* ===== ASSIGNED CASES CARDS ===== */}
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-[#0F4C75] to-[#3282B8] shadow-md shadow-[#0F4C75]/20">
                      <FaFolderOpen className="text-white text-lg" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-slate-800">Assigned Cases</h4>
                      <p className="text-sm text-slate-500">Cases associated with this associate</p>
                    </div>
                    <span className="bg-[#0F4C75]/10 text-[#0F4C75] px-4 py-1.5 rounded-full text-sm font-semibold border border-[#0F4C75]/20 shadow-sm">
                      {loadingCases ? '...' : associateCases.length} Cases
                    </span>
                  </div>
                  <button
                    onClick={() => fetchAssociateCases(viewingAssociate)}
                    className="flex items-center gap-2 text-sm font-medium text-[#3282B8] hover:text-[#0F4C75] transition-colors px-4 py-2 rounded-xl bg-white border border-slate-200/60 shadow-sm hover:shadow-md"
                    disabled={loadingCases}
                  >
                    <FaSync className={`text-xs ${loadingCases ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>

                {loadingCases ? (
                  <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
                    <FaSpinner className="animate-spin text-4xl text-[#0F4C75] mb-4" />
                    <span className="text-sm text-slate-500 font-medium">Loading cases...</span>
                  </div>
                ) : associateCases.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {associateCases.map((caseItem, idx) => (
                      <div
                        key={caseItem._id || caseItem.id || idx}
                        className="group relative bg-white rounded-xl overflow-hidden transition-all duration-300 border flex flex-col hover:border-[#3282B8] hover:shadow-xl hover:shadow-[#0F4C75]/15 hover:-translate-y-1 border-gray-200 shadow-sm"
                      >
                        <div className="h-1 bg-gradient-to-r from-[#1B262C] via-[#0F4C75] to-[#3282B8] flex-shrink-0"></div>
                        <div className="p-4 flex-1 flex flex-col">
                          <div className="flex items-start justify-between mb-1 flex-shrink-0">
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-[#1B262C] text-sm truncate">
                                {(() => {
                                  const plaintiff = caseItem.plaintiff || '';
                                  const defendant = caseItem.defendant || '';
                                  const caseTitle = caseItem.caseTitle || caseItem.title || '';
                                  if (plaintiff && defendant) return `${plaintiff} VS ${defendant}`;
                                  if (plaintiff) return plaintiff;
                                  if (defendant) return defendant;
                                  if (caseTitle) return caseTitle;
                                  return 'Untitled Case';
                                })()}
                              </h3>
                              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                {caseItem.caseNumber && (
                                  <span className="text-[8px] text-gray-500 font-mono bg-gray-50 px-1.5 py-0.5 rounded border border-gray-200">
                                    #{caseItem.caseNumber}
                                  </span>
                                )}
                                {caseItem.natureOfCase && (
                                  <span className="text-[8px] px-1.5 py-0.5 bg-gray-50 rounded border border-gray-200 text-gray-600">
                                    {caseItem.natureOfCase}
                                  </span>
                                )}
                                {(() => {
                                  const statusConfig = {
                                    active: { label: 'Active', bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500' },
                                    pending: { label: 'Pending', bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
                                    closed: { label: 'Closed', bg: 'bg-gray-50', text: 'text-gray-700', dot: 'bg-gray-500' },
                                  };
                                  const config = statusConfig[caseItem.status?.toLowerCase()] || statusConfig.pending;
                                  return (
                                    <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full border text-[8px] font-medium ${config.bg} ${config.text}`}>
                                      <span className={`w-1 h-1 rounded-full ${config.dot}`}></span>
                                      {config.label}
                                    </span>
                                  );
                                })()}
                              </div>
                            </div>
                          </div>

                          {(caseItem.division || caseItem.district) && (
                            <div className="grid grid-cols-2 gap-1.5 mt-2 flex-shrink-0">
                              {caseItem.division && (
                                <div className="bg-gray-50 rounded-lg p-1.5 border border-gray-200">
                                  <p className="text-[6px] text-gray-400 tracking-wider font-medium">DIVISION</p>
                                  <p className="text-[8px] font-semibold text-[#1B262C] truncate">{caseItem.division}</p>
                                </div>
                              )}
                              {caseItem.district && (
                                <div className="bg-gray-50 rounded-lg p-1.5 border border-gray-200">
                                  <p className="text-[6px] text-gray-400 tracking-wider font-medium">DISTRICT</p>
                                  <p className="text-[8px] font-semibold text-[#1B262C] truncate">{caseItem.district}</p>
                                </div>
                              )}
                            </div>
                          )}

                          {(caseItem.nameOfCourt || caseItem.nextDateOfHearing) && (
                            <div className="grid grid-cols-2 gap-1.5 mt-2 flex-shrink-0">
                              {caseItem.nameOfCourt && (
                                <div className="bg-gray-50 rounded-lg p-1.5 border border-gray-200">
                                  <p className="text-[6px] text-gray-400 tracking-wider font-medium">COURT</p>
                                  <p className="text-[8px] font-semibold text-[#1B262C] truncate">{caseItem.nameOfCourt}</p>
                                </div>
                              )}
                              {caseItem.nextDateOfHearing && (
                                <div className="bg-gray-50 rounded-lg p-1.5 border border-gray-200">
                                  <p className="text-[6px] text-gray-400 tracking-wider font-medium">NEXT HEARING</p>
                                  <p className="text-[8px] font-semibold text-[#1B262C] truncate">
                                    {formatDate(caseItem.nextDateOfHearing)}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}

                          <div className="flex items-center justify-between pt-2 border-t border-gray-200 mt-2 flex-shrink-0">
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleViewCase(caseItem)}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-medium rounded-lg transition-all duration-200 text-[#0F4C75] bg-[#3282B8]/10 hover:bg-[#3282B8]/20"
                              >
                                <FaEye className="text-[8px]" /> View
                              </button>
                              <button
                                onClick={() => handleEditCase(caseItem)}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-medium rounded-lg transition-all duration-200 text-[#0F4C75] bg-[#3282B8]/10 hover:bg-[#3282B8]/20"
                              >
                                <FaEdit className="text-[8px]" /> Edit
                              </button>
                            </div>
                            <FaArrowRight className="text-[10px] text-[#9CA3AF] group-hover:text-[#0F4C75] group-hover:translate-x-0.5 transition-all duration-200" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300/50 shadow-sm">
                    <FaFileAlt className="mx-auto text-5xl text-slate-300 mb-4" />
                    <p className="text-base text-slate-600 font-medium">No cases assigned</p>
                    <p className="text-sm text-slate-400 mt-1">Cases will appear here when assigned to this associate</p>
                  </div>
                )}

                {caseFetchError && (
                  <div className="mt-4 p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-600">
                    <strong>Error:</strong> {caseFetchError}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* CREATE/EDIT MODAL                           */}
      {/* ============================================ */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="associate-form-title"
            className="flex max-h-[calc(100vh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-white/70 bg-white shadow-2xl"
          >
            <div className="relative flex flex-shrink-0 items-center justify-between bg-gradient-to-r from-[#0B3B5C] via-[#0F4C75] to-[#3282B8] px-5 py-4">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_42%)]" />
              <div className="relative flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/15 text-white">
                  {editingAssociate ? <FaEdit /> : <FaUserPlus />}
                </div>
                <div>
                  <h2 id="associate-form-title" className="text-base font-bold text-white">
                    {editingAssociate ? 'Edit Associate' : 'Add Associate'}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-white/70">
                    {editingAssociate ? 'Update account and contact information.' : 'Create a secure associate account.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => closeFormModal({ clearPending: isReturningToAddCase })}
                aria-label="Close associate form"
                className="relative flex h-9 w-9 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/15 hover:text-white"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
              <div className="min-h-0 flex-1 overflow-y-auto p-5">
                {pendingAssociateName && !editingAssociate && (
                  <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#BBE1FA] bg-[#F4FAFD] p-3">
                    <FaCheckCircle className="mt-0.5 flex-shrink-0 text-sm text-[#0F4C75]" />
                    <p className="text-[11px] leading-5 text-slate-600">
                      This associate is being created from the Add Case flow. After creation, return to Cases to assign them.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="associate-name" className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                      <FaUser className="text-[#3282B8]" />
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="associate-name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter full name"
                      required
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 hover:border-sky-300 focus:border-[#3282B8] focus:ring-4 focus:ring-[#3282B8]/10"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="associate-email" className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                      <FaEnvelope className="text-[#3282B8]" />
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="associate-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="associate@example.com"
                      autoComplete="email"
                      required
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 hover:border-sky-300 focus:border-[#3282B8] focus:ring-4 focus:ring-[#3282B8]/10"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="associate-password" className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                      <FaUser className="text-[#3282B8]" />
                      Password {!editingAssociate && <span className="text-rose-500">*</span>}
                    </label>
                    <input
                      id="associate-password"
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      autoComplete={editingAssociate ? 'new-password' : 'new-password'}
                      placeholder={editingAssociate ? 'Leave blank to keep the current password' : 'Create a secure password'}
                      required={!editingAssociate}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 hover:border-sky-300 focus:border-[#3282B8] focus:ring-4 focus:ring-[#3282B8]/10"
                    />
                    {editingAssociate && (
                      <p className="mt-1.5 text-[10px] text-slate-400">Leave this field empty if the password should remain unchanged.</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="associate-department" className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                      <FaBriefcase className="text-[#3282B8]" />
                      Department
                    </label>
                    <input
                      id="associate-department"
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      placeholder="e.g. Litigation"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 hover:border-sky-300 focus:border-[#3282B8] focus:ring-4 focus:ring-[#3282B8]/10"
                    />
                  </div>

                  <div>
                    <label htmlFor="associate-phone" className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                      <FaPhone className="text-[#3282B8]" />
                      Phone Number
                    </label>
                    <input
                      id="associate-phone"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+92 300 1234567"
                      autoComplete="tel"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 hover:border-sky-300 focus:border-[#3282B8] focus:ring-4 focus:ring-[#3282B8]/10"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="associate-status" className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                      <FaCheckCircle className="text-[#3282B8]" />
                      Account Status
                    </label>
                    <select
                      id="associate-status"
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-all hover:border-sky-300 focus:border-[#3282B8] focus:ring-4 focus:ring-[#3282B8]/10"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-shrink-0 items-center justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => closeFormModal({ clearPending: isReturningToAddCase })}
                  disabled={isSubmitting}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#0F4C75] px-4 text-xs font-bold text-white shadow-md shadow-[#0F4C75]/20 transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <FaSpinner className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <FaUserPlus />
                      {editingAssociate ? 'Save Changes' : 'Create Associate'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* DELETE CONFIRMATION                         */}
      {/* ============================================ */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-associate-title"
            className="w-full max-w-sm rounded-2xl border border-white/70 bg-white p-5 shadow-2xl"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <FaExclamationCircle className="text-lg" />
            </div>

            <h2 id="delete-associate-title" className="mt-4 text-base font-bold text-slate-800">
              Delete associate?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              You are about to permanently delete{' '}
              <span className="font-bold text-slate-700">{deleteConfirm.name || 'this associate'}</span>. This action cannot be undone.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                disabled={isDeleting}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-xs font-bold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? (
                  <>
                    <FaSpinner className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <FaTrash />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
        
      )}
    </div>
  );
};

export default Associates;