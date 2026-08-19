// src/pages/Clients.jsx - ENHANCED WITH PROFESSIONAL CARDS LIKE ASSOCIATES

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  FaUsers,
  FaEdit,
  FaTrash,
  FaEye,
  FaSearch,
  FaSpinner,
  FaTimes,
  FaSave,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaBuilding,
  FaCheckCircle,
  FaExclamationCircle,
  FaArrowLeft,
  FaUserPlus,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaFilter,
  FaChevronLeft,
  FaChevronRight,
  FaCalendarAlt,
  FaUserTag,
  FaGavel,
  FaFolderOpen,
  FaFileAlt,
  FaBriefcase,
  FaClock,
  FaArrowRight,
  FaSync,
  FaFilePdf,
  FaFileWord,
  FaIdCard,
  FaMapMarkerAlt,
  FaUserCircle,
  FaUserCog,
  FaDatabase,
  FaUserTimes,
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../api/client';

const INITIAL_FORM_STATE = {
  name: '',
  email: '',
  phone: '',
  company: '',
  type: 'Individual',
  status: 'active',
};

// ============================================
// STATUS BADGE COMPONENT
// ============================================
const StatusBadge = ({ status }) => {
  const isActive = status === 'active' || !status;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize shadow-xs transition-all ${
        isActive
          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
          : 'bg-rose-50 text-rose-700 border border-rose-200/80'
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ring-2 ring-offset-1 ${
          isActive ? 'bg-emerald-500 ring-emerald-200' : 'bg-rose-500 ring-rose-200'
        }`}
      />
      {status || 'active'}
    </span>
  );
};

// ============================================
// CASE STATUS BADGE
// ============================================
const CaseStatusBadge = ({ status }) => {
  const colors = {
    active: 'bg-green-50 text-green-700 border-green-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    closed: 'bg-gray-50 text-gray-600 border-gray-200',
  };
  const statusClass = colors[status?.toLowerCase()] || colors.pending;
  const dotColor = {
    active: 'bg-green-500',
    pending: 'bg-amber-500',
    closed: 'bg-gray-500',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[8px] font-medium ${statusClass}`}>
      <span className={`w-1 h-1 rounded-full ${dotColor[status?.toLowerCase()] || dotColor.pending}`} />
      {status || 'Pending'}
    </span>
  );
};

// ============================================
// ENHANCED CASE CARD - SAME AS ASSOCIATES
// ============================================
const ClientCaseCard = ({ caseItem, onViewCase, onEditCase }) => {
  const [isHovered, setIsHovered] = useState(false);

  if (!caseItem) return null;

  const getStatusConfig = (status) => {
    const configs = {
      active: { label: 'Active', bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-500' },
      pending: { label: 'Pending', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' },
      closed: { label: 'Closed', bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200', dot: 'bg-gray-500' },
    };
    return configs[status?.toLowerCase()] || configs.pending;
  };

  const formatDate = (date) => {
    if (!date) return '—';
    try {
      return new Date(date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return '—';
    }
  };

  const getFullCaseTitle = () => {
    const plaintiff = caseItem.plaintiff || '';
    const defendant = caseItem.defendant || '';
    const caseTitle = caseItem.caseTitle || caseItem.title || '';

    if (plaintiff && defendant) {
      return `${plaintiff} VS ${defendant}`;
    }
    if (plaintiff) {
      if (caseTitle && caseTitle !== 'N/A' && caseTitle !== '') {
        return `${plaintiff} - ${caseTitle}`;
      }
      return plaintiff;
    }
    if (defendant) {
      if (caseTitle && caseTitle !== 'N/A' && caseTitle !== '') {
        return `${defendant} - ${caseTitle}`;
      }
      return defendant;
    }
    if (caseTitle && caseTitle !== 'N/A' && caseTitle !== '') {
      return caseTitle;
    }
    return 'Untitled Case';
  };

  const statusConfig = getStatusConfig(caseItem.status);

  const hasAttachments = () => {
    return !!(caseItem.copyOfSummon || caseItem.copyOfPlaint ||
      caseItem.relevantDepartmentalRecord || caseItem.attachments?.copyOfSummon ||
      caseItem.attachments?.copyOfPlaint || caseItem.attachments?.relevantDepartmentalRecord ||
      (caseItem.attachments && caseItem.attachments.length > 0));
  };

  const hasWrittenStatements = () => {
    return caseItem.writtenStatements && caseItem.writtenStatements.length > 0;
  };

  const getDocumentIcon = () => {
    if (hasAttachments()) return <FaFilePdf className="text-red-500 text-[10px]" />;
    if (hasWrittenStatements()) return <FaFileWord className="text-blue-500 text-[10px]" />;
    return <FaFileAlt className="text-gray-300 text-[10px]" />;
  };

  const getDocumentStatusText = () => {
    const hasAttach = hasAttachments();
    const hasStatements = hasWrittenStatements();
    if (hasAttach && hasStatements) return 'Has attachments & statements';
    if (hasAttach) return 'Has attachments';
    if (hasStatements) return `${caseItem.writtenStatements.length} statement(s)`;
    return 'No documents';
  };

  const getDocumentStatusColor = () => {
    if (hasAttachments() || hasWrittenStatements()) return 'text-amber-600';
    return 'text-gray-400';
  };

  const hasLawOfficer = () => {
    return !!(caseItem.lawOfficer && (caseItem.lawOfficer.name || caseItem.lawOfficer.type));
  };

  const hasAlternateLawOfficer = () => {
    return !!(caseItem.alternateLawOfficer && (caseItem.alternateLawOfficer.name || caseItem.alternateLawOfficer.type));
  };

  return (
    <div
      className={`group relative bg-white rounded-xl overflow-hidden transition-all duration-300 border ${
        isHovered
          ? 'border-[#3282B8] shadow-xl shadow-[#0F4C75]/15 -translate-y-1'
          : 'border-gray-200 shadow-sm hover:shadow-md'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="h-1 bg-gradient-to-r from-[#1B262C] via-[#0F4C75] to-[#3282B8] flex-shrink-0"></div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between mb-1 flex-shrink-0">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-[#1B262C] text-base truncate">
              {getFullCaseTitle()}
            </h3>
            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
              {caseItem.caseNumber && (
                <span className="text-[8px] text-gray-500 font-mono bg-gray-50 px-1.5 py-0.5 rounded border border-gray-200">
                  #{caseItem.caseNumber}
                </span>
              )}
              {caseItem.department && (
                <span className="text-[8px] px-1.5 py-0.5 bg-[#3282B8]/10 text-[#0F4C75] rounded border border-[#3282B8]/20 font-medium">
                  {caseItem.department}
                </span>
              )}
              {caseItem.natureOfCase && (
                <span className="text-[8px] px-1.5 py-0.5 bg-gray-50 rounded border border-gray-200 text-gray-600">
                  {caseItem.natureOfCase}
                </span>
              )}
              <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full border text-[8px] font-medium ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}>
                <span className={`w-1 h-1 rounded-full ${statusConfig.dot}`}></span>
                {statusConfig.label}
              </span>
            </div>
          </div>
        </div>

        {(caseItem.division || caseItem.district) && (
          <div className="grid grid-cols-2 gap-1.5 mb-2 flex-shrink-0">
            {caseItem.division && (
              <div className={`bg-gray-50 rounded-lg p-1.5 border transition-all duration-200 ${isHovered ? 'border-[#3282B8]/30' : 'border-gray-200'}`}>
                <p className="text-[6px] text-gray-400 tracking-wider font-medium">DIVISION</p>
                <p className="text-[8px] font-semibold text-[#1B262C] truncate">{caseItem.division}</p>
              </div>
            )}
            {caseItem.district && (
              <div className={`bg-gray-50 rounded-lg p-1.5 border transition-all duration-200 ${isHovered ? 'border-[#3282B8]/30' : 'border-gray-200'}`}>
                <p className="text-[6px] text-gray-400 tracking-wider font-medium">DISTRICT</p>
                <p className="text-[8px] font-semibold text-[#1B262C] truncate">{caseItem.district}</p>
              </div>
            )}
          </div>
        )}

        {(caseItem.nameOfCourt || caseItem.nextDateOfHearing) && (
          <div className="grid grid-cols-2 gap-1.5 mb-2 flex-shrink-0">
            {caseItem.nameOfCourt && (
              <div className={`bg-gray-50 rounded-lg p-1.5 border transition-all duration-200 ${isHovered ? 'border-[#3282B8]/30' : 'border-gray-200'}`}>
                <p className="text-[6px] text-gray-400 tracking-wider font-medium">COURT</p>
                <p className="text-[8px] font-semibold text-[#1B262C] truncate">{caseItem.nameOfCourt}</p>
              </div>
            )}
            {caseItem.nextDateOfHearing && (
              <div className={`bg-gray-50 rounded-lg p-1.5 border transition-all duration-200 ${isHovered ? 'border-[#3282B8]/30' : 'border-gray-200'}`}>
                <p className="text-[6px] text-gray-400 tracking-wider font-medium">NEXT HEARING</p>
                <p className="text-[8px] font-semibold text-[#1B262C] truncate">{formatDate(caseItem.nextDateOfHearing)}</p>
              </div>
            )}
          </div>
        )}

        {(hasLawOfficer() || hasAlternateLawOfficer()) && (
          <div className={`flex items-center gap-2 px-2 py-1.5 rounded-lg border transition-all duration-200 mb-2 flex-shrink-0 bg-gray-50 border-gray-200 group-hover:bg-[#3282B8]/5 group-hover:border-[#3282B8]/30`}>
            <FaUser className="text-[10px] text-[#3282B8] flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[6px] text-gray-400 tracking-wider font-medium">LAW OFFICER</p>
              {hasLawOfficer() && (
                <p className="text-[8px] text-[#1B262C] truncate font-medium">
                  {caseItem.lawOfficer?.name || caseItem.lawOfficer?.type || 'N/A'}
                  {caseItem.lawOfficer?.designation && ` - ${caseItem.lawOfficer.designation}`}
                </p>
              )}
              {hasAlternateLawOfficer() && !hasLawOfficer() && (
                <p className="text-[8px] text-[#D97706] truncate font-medium">
                  Alt: {caseItem.alternateLawOfficer?.name || caseItem.alternateLawOfficer?.type || 'N/A'}
                </p>
              )}
            </div>
            {hasLawOfficer() && hasAlternateLawOfficer() && (
              <span className="text-[6px] text-[#D97706] bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 flex-shrink-0">
                +Alt
              </span>
            )}
          </div>
        )}

        <div className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border transition-all duration-200 mb-2 flex-shrink-0 bg-gray-50 border-gray-200 group-hover:bg-[#3282B8]/5 group-hover:border-[#3282B8]/30`}>
          <div className="flex items-center gap-1.5">
            {getDocumentIcon()}
            <span className="text-[9px] font-medium text-[#1B262C]">Documents</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-[9px] font-medium ${getDocumentStatusColor()}`}>
              {getDocumentStatusText()}
            </span>
            <div className="flex items-center gap-0.5">
              {hasAttachments() && (
                <span className="w-1.5 h-1.5 rounded-full bg-red-400" title="Has attachments"></span>
              )}
              {hasWrittenStatements() && (
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400" title="Has written statements"></span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-gray-200 mt-auto flex-shrink-0">
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onViewCase) onViewCase(caseItem);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-medium rounded-lg transition-all duration-200 text-[#0F4C75] bg-[#3282B8]/10 hover:bg-[#3282B8]/20 group-hover:bg-gradient-to-r group-hover:from-[#0F4C75] group-hover:to-[#3282B8] group-hover:text-white group-hover:shadow-md group-hover:shadow-[#0F4C75]/20`}
            >
              <FaEye className="text-[8px]" /> View
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onEditCase) onEditCase(caseItem);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-medium rounded-lg transition-all duration-200 text-[#0F4C75] bg-[#3282B8]/10 hover:bg-[#3282B8]/20 group-hover:bg-gradient-to-r group-hover:from-[#0F4C75] group-hover:to-[#3282B8] group-hover:text-white group-hover:shadow-md group-hover:shadow-[#0F4C75]/20`}
            >
              <FaEdit className="text-[8px]" /> Edit
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <select
              value={caseItem.status || 'active'}
              onChange={(e) => {}}
              className="text-[8px] px-2 py-1 bg-gray-50 border rounded-lg text-[#1B262C] focus:border-[#3282B8] outline-none cursor-pointer appearance-none pr-5 border-gray-200 group-hover:border-[#3282B8]/40"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='6' height='4'%3E%3Cpath d='M0 0l3 4 3-4z' fill='%239CA3AF'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 5px center',
                backgroundSize: '6px 4px',
              }}
            >
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================
const Clients = () => {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [allCases, setAllCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [viewingClient, setViewingClient] = useState(null);
  const [editingClient, setEditingClient] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [clientCases, setClientCases] = useState([]);
  const [loadingCases, setLoadingCases] = useState(false);

  useEffect(() => {
    const pendingClient = sessionStorage.getItem('pendingClientName');
    const returnTo = sessionStorage.getItem('returnTo');

    if (pendingClient && returnTo === 'add-case') {
      setShowModal(true);
      setFormData((prev) => ({ ...prev, name: pendingClient }));
      toast.success(`📝 Pre-filling client name: "${pendingClient}"`);
    }
  }, []);

  const fetchClients = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/clients');
      const data = response?.data?.data || response?.data || response || [];
      setClients(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching clients:', error);
      toast.error('Failed to load clients');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchAllCases = useCallback(async () => {
    try {
      const response = await api.get('/cases');
      const data = response?.data?.data || response?.data || response || [];
      setAllCases(Array.isArray(data) ? data : []);
      return data;
    } catch (error) {
      console.error('Error fetching cases:', error);
      return [];
    }
  }, []);

  useEffect(() => {
    fetchClients();
    fetchAllCases();
  }, [fetchClients, fetchAllCases]);

  const filteredAndSorted = useMemo(() => {
    const query = searchTerm.toLowerCase();
    const filtered = clients.filter(
      (c) =>
        c.name?.toLowerCase().includes(query) ||
        c.email?.toLowerCase().includes(query) ||
        c.company?.toLowerCase().includes(query) ||
        c.phone?.includes(searchTerm)
    );

    return [...filtered].sort((a, b) => {
      const aVal = (a[sortField] || '').toString().toLowerCase();
      const bVal = (b[sortField] || '').toString().toLowerCase();
      if (sortDirection === 'asc') {
        return aVal > bVal ? 1 : -1;
      }
      return aVal < bVal ? 1 : -1;
    });
  }, [clients, searchTerm, sortField, sortDirection]);

  const totalPages = Math.ceil(filteredAndSorted.length / itemsPerPage) || 1;
  const paginatedClients = useMemo(() => {
    return filteredAndSorted.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );
  }, [filteredAndSorted, currentPage, itemsPerPage]);

  const fetchClientCases = useCallback(async (client) => {
    if (!client) return;

    const clientId = client._id || client.id;
    const clientName = client.name;
    const clientEmail = client.email;

    setLoadingCases(true);
    setClientCases([]);

    try {
      let cases = allCases;
      if (cases.length === 0) {
        cases = await fetchAllCases();
      }

      const exactMatches = cases.filter(c => {
        const cClientId = c.clientId || c.client?._id || c.client?.id || c.client_id;
        return cClientId?.toString() === clientId?.toString();
      });

      const nameMatches = cases.filter(c => {
        if (exactMatches.some(m => (m._id || m.id) === (c._id || c.id))) return false;
        const plaintiff = (c.plaintiff || '').toLowerCase();
        const defendant = (c.defendant || '').toLowerCase();
        const party = (c.party || '').toLowerCase();
        const caseTitle = (c.caseTitle || c.title || '').toLowerCase();
        const clientNameLower = (clientName || '').toLowerCase();
        return plaintiff.includes(clientNameLower) ||
               defendant.includes(clientNameLower) ||
               party.includes(clientNameLower) ||
               caseTitle.includes(clientNameLower);
      });

      const emailMatches = cases.filter(c => {
        if (exactMatches.some(m => (m._id || m.id) === (c._id || c.id))) return false;
        if (nameMatches.some(m => (m._id || m.id) === (c._id || c.id))) return false;
        const clientEmailLower = (clientEmail || '').toLowerCase();
        if (!clientEmailLower) return false;
        const cPlaintiff = (c.plaintiff || '').toLowerCase();
        const cDefendant = (c.defendant || '').toLowerCase();
        const cParty = (c.party || '').toLowerCase();
        const cCaseTitle = (c.caseTitle || c.title || '').toLowerCase();
        return cPlaintiff.includes(clientEmailLower) ||
               cDefendant.includes(clientEmailLower) ||
               cParty.includes(clientEmailLower) ||
               cCaseTitle.includes(clientEmailLower);
      });

      const allMatches = [...exactMatches, ...nameMatches, ...emailMatches];
      const uniqueMatches = allMatches.filter((caseItem, index, self) => {
        const caseId = caseItem._id || caseItem.id;
        return index === self.findIndex(c => (c._id || c.id) === caseId);
      });

      setClientCases(uniqueMatches);

      if (uniqueMatches.length === 0) {
        toast.info(`No cases found for "${clientName}"`);
      }

    } catch (error) {
      console.error('Error fetching client cases:', error);
      toast.error('Failed to load client cases');
      setClientCases([]);
    } finally {
      setLoadingCases(false);
    }
  }, [allCases, fetchAllCases]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const openCreateModal = () => {
    setEditingClient(null);
    setFormData(INITIAL_FORM_STATE);
    setShowModal(true);
  };

  const openEditModal = (client) => {
    setEditingClient(client);
    setFormData({
      name: client.name || '',
      email: client.email || '',
      phone: client.phone || '',
      company: client.company || '',
      type: client.type || 'Individual',
      status: client.status || 'active',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingClient(null);
    setFormData(INITIAL_FORM_STATE);
    if (sessionStorage.getItem('pendingClientName')) {
      sessionStorage.removeItem('pendingClientName');
    }
  };

  const viewClient = (client) => {
    setViewingClient(client);
    setViewModal(true);
    fetchClientCases(client);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Client name is required');
      return;
    }

    setIsSubmitting(true);

    try {
      let response;
      if (editingClient) {
        const id = editingClient._id || editingClient.id;
        response = await api.put(`/clients/${id}`, formData);
        toast.success('Client updated successfully');
      } else {
        response = await api.post('/clients', formData);
        toast.success('Client created successfully!');

        const returnTo = sessionStorage.getItem('returnTo');
        if (returnTo === 'add-case') {
          const newClient = response.data?.data || response.data;
          sessionStorage.setItem('pendingClientName', newClient.name);
          sessionStorage.setItem(
            'pendingClientId',
            newClient._id || newClient.id
          );
        }
      }

      closeModal();
      await fetchClients();
    } catch (error) {
      console.error('Error saving client:', error);
      toast.error(error.response?.data?.error || 'Failed to save client');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/clients/${id}`);
      toast.success('Client deleted successfully');
      setDeleteConfirm(null);
      await fetchClients();
    } catch (error) {
      console.error('Error deleting client:', error);
      toast.error('Failed to delete client');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchClients();
    await fetchAllCases();
    if (viewingClient) {
      await fetchClientCases(viewingClient);
    }
    toast.success('Data refreshed');
  };

  const handleBackToCase = () => {
    sessionStorage.setItem('returnTo', 'add-case');
    navigate('/dashboard');
    setTimeout(() => {
      if (window.__openAddCaseModal) {
        window.__openAddCaseModal();
      }
    }, 300);
  };

  const handleViewCase = (caseItem) => {
    setViewModal(false);
    setViewingClient(null);
    setClientCases([]);
    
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
    setViewingClient(null);
    setClientCases([]);
    
    setTimeout(() => {
      if (typeof window.__editCase === 'function') {
        window.__editCase(caseItem);
      } else {
        toast.info(`Opening edit for: ${caseItem.caseNumber || caseItem.title || 'Untitled'}`);
      }
    }, 300);
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    try {
      const d = new Date(date);
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return 'N/A';
    }
  };

  const formatDateLong = (date) => {
    if (!date) return 'N/A';
    try {
      const d = new Date(date);
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'N/A';
    }
  };

  const getInitials = (name) => {
    if (!name) return 'C';
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    return parts
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  };

  const getClientId = (client) => client?._id || client?.id || null;

  const getStatus = (client) => {
    const normalized = String(client?.status || 'active').toLowerCase();
    return normalized === 'inactive' ? 'inactive' : 'active';
  };

  const activeClientsCount = clients.filter(c => (c.status || 'active') === 'active').length;
  const inactiveClientsCount = clients.filter(c => c.status === 'inactive').length;

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#F0F4F8]">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-lg border border-[#BBE1FA]">
            <FaSpinner className="animate-spin text-3xl text-[#0F4C75]" />
          </div>
          <p className="text-sm font-semibold text-slate-600">Loading clients directory...</p>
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
            onClick={() => {
              const returnTo = sessionStorage.getItem('returnTo');
              if (returnTo === 'add-case') {
                handleBackToCase();
              } else {
                navigate('/dashboard');
              }
            }}
            className="group inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 shadow-sm transition-all hover:border-[#3282B8]/40 hover:bg-slate-50 hover:text-[#0F4C75]"
          >
            <FaArrowLeft className="text-[10px] transition-transform group-hover:-translate-x-1" />
            {sessionStorage.getItem('returnTo') === 'add-case' ? 'Back to Cases' : 'Back to Dashboard'}
          </button>
        </div>

        {/* ===== PAGE HEADER ===== */}
        <div className="mb-6 overflow-hidden rounded-2xl bg-white shadow-sm border border-slate-200/80">
          <div className="relative bg-gradient-to-r from-[#0B3B5C] via-[#0F4C75] to-[#3282B8] px-6 py-6 sm:px-8">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_40%)]" />
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-inner backdrop-blur-sm">
                  <FaUsers className="text-2xl text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-2xl font-bold tracking-tight text-white">Clients</h1>
                    <span className="rounded-full border border-white/20 bg-white/10 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/90">
                      Directory
                    </span>
                    <span className="rounded-full bg-white/15 px-3 py-0.5 text-[10px] font-bold text-white">
                      {clients.length} Total
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-white/80">Manage client profiles, active cases, and account information.</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-50"
                  title="Refresh Data"
                >
                  <FaSync className={`text-sm ${refreshing ? 'animate-spin' : ''}`} />
                </button>

                <button
                  onClick={openCreateModal}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-white px-5 text-xs font-bold text-[#0F4C75] shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <FaUserPlus className="text-sm" />
                  Add Client
                </button>
              </div>
            </div>
          </div>

          {/* ===== STATS STRIP ===== */}
          <div className="grid grid-cols-2 divide-x divide-slate-200 bg-white sm:grid-cols-4">
            <div className="px-4 py-4 text-center transition-all hover:bg-[#F8FBFD]">
              <p className="text-2xl font-bold text-[#0F4C75]">{clients.length}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
                <FaUsers className="text-[10px] text-[#3282B8]" />
                Total
              </p>
            </div>
            <div className="px-4 py-4 text-center transition-all hover:bg-[#F8FBFD]">
              <p className="text-2xl font-bold text-emerald-600">{activeClientsCount}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
                <FaCheckCircle className="text-[10px] text-emerald-500" />
                Active
              </p>
            </div>
            <div className="px-4 py-4 text-center transition-all hover:bg-[#F8FBFD]">
              <p className="text-2xl font-bold text-rose-500">{inactiveClientsCount}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
                <FaTimes className="text-[10px] text-rose-500" />
                Inactive
              </p>
            </div>
            <div className="px-4 py-4 text-center transition-all hover:bg-[#F8FBFD]">
              <p className="text-2xl font-bold text-[#3282B8]">{filteredAndSorted.length}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
                <FaSearch className="text-[10px] text-[#3282B8]" />
                Results
              </p>
            </div>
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
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by name, email, or company..."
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

        {/* ===== CLIENTS CARDS GRID ===== */}
        {filteredAndSorted.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {paginatedClients.map((client) => {
              const isActive = (client.status || 'active') === 'active';
              const id = getClientId(client);

              return (
                <div
                  key={id || Math.random().toString()}
                  className="group relative bg-white rounded-xl overflow-hidden transition-all duration-300 border flex flex-col hover:border-[#3282B8] hover:shadow-xl hover:shadow-[#0F4C75]/15 hover:-translate-y-1 border-gray-200 shadow-sm"
                >
                  <div className="h-1 bg-gradient-to-r from-[#1B262C] via-[#0F4C75] to-[#3282B8] flex-shrink-0"></div>

                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-start justify-between mb-1 flex-shrink-0">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F4C75] to-[#3282B8] text-sm font-bold text-white shadow-sm">
                            {getInitials(client.name)}
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900 truncate">
                              {client.name || 'Unnamed Client'}
                            </h3>
                            <p className="text-[10px] text-slate-400 font-mono">ID: {id?.substring(0, 8)}...</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          {client.email && (
                            <span className="text-[8px] px-1.5 py-0.5 bg-gray-50 rounded border border-gray-200 text-gray-600 flex items-center gap-1">
                              <FaEnvelope className="text-[8px]" />
                              {client.email}
                            </span>
                          )}
                          {client.phone && (
                            <span className="text-[8px] px-1.5 py-0.5 bg-gray-50 rounded border border-gray-200 text-gray-600 flex items-center gap-1">
                              <FaPhone className="text-[8px]" />
                              {client.phone}
                            </span>
                          )}
                          {client.company && (
                            <span className="text-[8px] px-1.5 py-0.5 bg-[#3282B8]/10 text-[#0F4C75] rounded border border-[#3282B8]/20 font-medium">
                              {client.company}
                            </span>
                          )}
                          <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full border text-[8px] font-medium ${isActive ? 'bg-green-50 text-green-700 border-green-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                            <span className={`w-1 h-1 rounded-full ${isActive ? 'bg-green-500' : 'bg-rose-500'}`}></span>
                            {client.status || 'active'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 space-y-1 text-xs text-slate-600">
                      {client.type && (
                        <div className="flex items-center gap-1.5">
                          <FaTag className="text-slate-400 text-[10px]" />
                          <span>{client.type}</span>
                        </div>
                      )}
                      {client.address && (
                        <div className="flex items-center gap-1.5">
                          <FaMapMarkerAlt className="text-slate-400 text-[10px]" />
                          <span className="truncate">{client.address}</span>
                        </div>
                      )}
                      {client.industry && (
                        <div className="flex items-center gap-1.5">
                          <FaBriefcase className="text-slate-400 text-[10px]" />
                          <span>{client.industry}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-200 mt-auto flex-shrink-0">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => viewClient(client)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-medium rounded-lg transition-all duration-200 text-[#0F4C75] bg-[#3282B8]/10 hover:bg-[#3282B8]/20 group-hover:bg-gradient-to-r group-hover:from-[#0F4C75] group-hover:to-[#3282B8] group-hover:text-white group-hover:shadow-md group-hover:shadow-[#0F4C75]/20"
                        >
                          <FaEye className="text-[8px]" /> View
                        </button>
                        <button
                          onClick={() => openEditModal(client)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-medium rounded-lg transition-all duration-200 text-[#0F4C75] bg-[#3282B8]/10 hover:bg-[#3282B8]/20 group-hover:bg-gradient-to-r group-hover:from-[#0F4C75] group-hover:to-[#3282B8] group-hover:text-white group-hover:shadow-md group-hover:shadow-[#0F4C75]/20"
                        >
                          <FaEdit className="text-[8px]" /> Edit
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(client)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-medium rounded-lg transition-all duration-200 text-rose-500 hover:bg-rose-50"
                        >
                          <FaTrash className="text-[8px]" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[8px] text-slate-400">
                          {client.createdAt ? formatDate(client.createdAt) : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl bg-white p-16 text-center shadow-sm border border-slate-200/80">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-slate-400 mb-4">
              <FaUsers className="text-3xl" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Clients Found</h3>
            <p className="mt-1 text-sm text-slate-500">Try adjusting your search criteria or add a new client record.</p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0F4C75] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#0B3B5C] hover:shadow-md"
            >
              <FaUserPlus />
              Add Client
            </button>
          </div>
        )}

        {/* ===== PAGINATION ===== */}
        {totalPages > 1 && (
          <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 bg-slate-50/50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl bg-white shadow-sm border border-slate-200/80">
            <p className="text-[11px] text-slate-500">
              Showing <span className="font-semibold text-slate-800">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
              <span className="font-semibold text-slate-800">
                {Math.min(currentPage * itemsPerPage, filteredAndSorted.length)}
              </span>{' '}
              of <span className="font-semibold text-slate-800">{filteredAndSorted.length}</span> clients
            </p>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-[#3282B8] hover:text-[#0F4C75] disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-500"
              >
                <FaChevronLeft className="text-[10px]" />
              </button>
              <span className="px-4 text-xs font-bold text-slate-600">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-[#3282B8] hover:text-[#0F4C75] disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-500"
              >
                <FaChevronRight className="text-[10px]" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ============================================ */}
      {/* FULL SCREEN CLIENT DETAIL MODAL              */}
      {/* ============================================ */}
      {viewModal && viewingClient && (
        <div className="fixed inset-0 z-50 bg-[#F0F4F8] overflow-y-auto">
          <div className="min-h-screen w-full">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-slate-200/80 shadow-sm px-6 py-4">
              <div className="max-w-7xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => {
                      setViewModal(false);
                      setViewingClient(null);
                      setClientCases([]);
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
                      <h2 className="text-lg font-bold text-slate-800">
                        Client Details
                      </h2>
                      <p className="text-sm text-slate-500">
                        View complete information and assigned cases
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setViewModal(false);
                      openEditModal(viewingClient);
                      setViewingClient(null);
                    }}
                    className="flex h-10 items-center gap-2 rounded-xl bg-[#0F4C75] text-white px-4 text-sm font-semibold hover:bg-[#0B3B5C] transition-colors shadow-sm shadow-[#0F4C75]/20"
                  >
                    <FaEdit className="text-xs" />
                    Edit Profile
                  </button>
                  <button
                    onClick={() => {
                      setViewModal(false);
                      setViewingClient(null);
                      setClientCases([]);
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
              {/* ===== ALL CLIENT DETAILS ===== */}
              <div className="mb-8 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="bg-gradient-to-r from-[#0F4C75]/5 to-[#3282B8]/5 px-8 py-4 border-b border-slate-200/80">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-[#0F4C75] to-[#3282B8] shadow-sm shadow-[#0F4C75]/20">
                      <FaUserCog className="text-white text-sm" />
                    </div>
                    <h4 className="text-sm font-bold text-[#0F4C75] uppercase tracking-wider">All Client Details</h4>
                  </div>
                </div>
                <div className="p-6 bg-white">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Full Name</p>
                      <p className="text-sm font-semibold text-slate-700 mt-0.5">{viewingClient.name || 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Email Address</p>
                      <p className="text-sm font-semibold text-slate-700 mt-0.5 truncate">{viewingClient.email || 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Phone Number</p>
                      <p className="text-sm font-semibold text-slate-700 mt-0.5">{viewingClient.phone || 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Company</p>
                      <p className="text-sm font-semibold text-slate-700 mt-0.5">{viewingClient.company || 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Client Type</p>
                      <p className="text-sm font-semibold text-slate-700 mt-0.5">{viewingClient.type || 'Individual'}</p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Account Status</p>
                      <p className="text-sm font-semibold capitalize mt-0.5">
                        <span className={`inline-flex items-center gap-1.5 ${getStatus(viewingClient) === 'active' ? 'text-emerald-600' : 'text-rose-600'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${getStatus(viewingClient) === 'active' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                          {getStatus(viewingClient)}
                        </span>
                      </p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Client ID</p>
                      <p className="text-sm font-semibold text-slate-700 font-mono mt-0.5">{viewingClient._id || viewingClient.id || 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Created Date</p>
                      <p className="text-sm font-semibold text-slate-700 mt-0.5">{formatDateLong(viewingClient.createdAt)}</p>
                    </div>
                    <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                      <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Total Cases Assigned</p>
                      <p className="text-sm font-semibold text-[#0F4C75] mt-0.5">{clientCases.length}</p>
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
                      <h4 className="text-xl font-bold text-slate-800">
                        Assigned Cases
                      </h4>
                      <p className="text-sm text-slate-500">
                        Cases associated with this client
                      </p>
                    </div>
                    <span className="bg-[#0F4C75]/10 text-[#0F4C75] px-4 py-1.5 rounded-full text-sm font-semibold border border-[#0F4C75]/20 shadow-sm">
                      {loadingCases ? '...' : clientCases.length} Cases
                    </span>
                  </div>
                  <button
                    onClick={() => fetchClientCases(viewingClient)}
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
                ) : clientCases.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {clientCases.map((caseItem) => (
                      <ClientCaseCard
                        key={caseItem._id || caseItem.id}
                        caseItem={caseItem}
                        onViewCase={handleViewCase}
                        onEditCase={handleEditCase}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300/50 shadow-sm">
                    <FaFileAlt className="mx-auto text-5xl text-slate-300 mb-4" />
                    <p className="text-base text-slate-600 font-medium">No cases assigned</p>
                    <p className="text-sm text-slate-400 mt-1">
                      Cases will appear here when assigned to this client
                    </p>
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
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-gradient-to-r from-[#0B3B5C] to-[#0F4C75] px-8 py-6 text-white">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 border border-white/20 shadow-inner">
                  {editingClient ? <FaEdit className="text-lg" /> : <FaUserPlus className="text-lg" />}
                </div>
                <div>
                  <h3 className="text-lg font-bold">{editingClient ? 'Edit Client' : 'Add New Client'}</h3>
                  <p className="text-xs text-white/80 mt-0.5">
                    {editingClient ? 'Update account and contact information.' : 'Create a secure client account.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (sessionStorage.getItem('pendingClientName')) {
                    sessionStorage.removeItem('pendingClientName');
                    sessionStorage.removeItem('returnTo');
                  }
                  setShowModal(false);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-white/20 hover:scale-105"
              >
                <FaTimes className="text-lg" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-5 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="client@example.com"
                    className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+92 300 1234567"
                    className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Company</label>
                  <input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    placeholder="Company name"
                    className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Client Type</label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                  >
                    <option value="Individual">Individual</option>
                    <option value="Company">Company</option>
                    <option value="Law Firm">Law Firm</option>
                    <option value="Government">Government</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Industry</label>
                  <input
                    type="text"
                    name="industry"
                    value={formData.industry}
                    onChange={handleChange}
                    placeholder="e.g. Legal, IT, Finance"
                    className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Street address"
                    className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="City"
                    className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">State</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="State"
                    className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">ZIP Code</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleChange}
                    placeholder="ZIP"
                    className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Country</label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    placeholder="Country"
                    className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Notes</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Additional notes about this client..."
                    className="w-full h-auto rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition-all focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10 resize-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Account Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    if (sessionStorage.getItem('pendingClientName')) {
                      sessionStorage.removeItem('pendingClientName');
                      sessionStorage.removeItem('returnTo');
                    }
                    setShowModal(false);
                  }}
                  className="h-12 rounded-xl px-8 text-sm font-bold text-slate-500 transition-colors hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F4C75] to-[#3282B8] px-8 text-sm font-bold text-white shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5"
                >
                  {editingClient ? 'Save Changes' : 'Create Client'}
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
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="p-8">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-600 mb-4 shadow-lg shadow-rose-100/50">
                <FaExclamationTriangle className="text-2xl" />
              </div>
              <h3 className="text-center text-lg font-bold text-slate-900">Delete Client Account</h3>
              <p className="mt-2 text-center text-sm text-slate-500">
                Are you sure you want to remove <span className="font-bold text-slate-800">{deleteConfirm.name}</span>?<br />
                This action cannot be undone.
              </p>

              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteConfirm(null)}
                  className="h-12 flex-1 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(deleteConfirm._id || deleteConfirm.id)}
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 text-sm font-bold text-white shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5"
                >
                  <FaTrash />
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;