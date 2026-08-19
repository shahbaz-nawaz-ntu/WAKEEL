// src/components/clients/ClientsList.jsx - SIMPLIFIED CASE LAYOUT (no card wrapper)

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  FaSearch,
  FaEdit,
  FaTrash,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaBriefcase,
  FaCheckCircle,
  FaExclamationTriangle,
  FaArrowLeft,
  FaUserPlus,
  FaUsers,
  FaFilter,
  FaTimes,
  FaSpinner,
  FaSync,
  FaEye,
  FaFolderOpen,
  FaFileAlt,
  FaCalendarAlt,
  FaUserCircle,
  FaUserCog,
  FaChevronLeft,
  FaChevronRight,
  FaAngleDoubleLeft,
  FaAngleDoubleRight,
  FaArrowRight,
  FaBuilding,
  FaGavel,
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import { api } from '../../api/client';

// ============================================
// STATUS BADGE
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
      {status || 'active'}
    </span>
  );
};

// ============================================
// CASE STATUS CONFIG (shared)
// ============================================
const getCaseStatusConfig = (status) => {
  const configs = {
    active: { label: 'Active', bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500' },
    pending: { label: 'Pending', bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
    closed: { label: 'Closed', bg: 'bg-gray-50', text: 'text-gray-700', dot: 'bg-gray-500' },
  };
  return configs[status?.toLowerCase()] || configs.pending;
};

const getFullCaseTitle = (caseItem) => {
  const plaintiff = caseItem.plaintiff || '';
  const defendant = caseItem.defendant || '';
  const caseTitle = caseItem.caseTitle || caseItem.title || '';
  if (plaintiff && defendant) return `${plaintiff} VS ${defendant}`;
  if (plaintiff) return plaintiff;
  if (defendant) return defendant;
  if (caseTitle) return caseTitle;
  return 'Untitled Case';
};

const formatCaseDate = (date) => {
  if (!date) return '—';
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
};

// ============================================
// SIMPLE CASE ROW - NO CARD WRAPPER
// Plain row: icon, title + meta on one line, status, actions.
// ============================================
const ClientCaseRow = ({ caseItem, onViewCase, onEditCase }) => {
  if (!caseItem) return null;

  const statusConfig = getCaseStatusConfig(caseItem.status);
  const caseNumber = caseItem.caseNumber || caseItem.case_no || '';
  const nextHearing = caseItem.nextDateOfHearing || caseItem.nextHearing || caseItem.nexthearing;
  const court = caseItem.nameOfCourt || caseItem.court || '';
  const nature = caseItem.natureOfCase || caseItem.caseType || '';
  const fullTitle = getFullCaseTitle(caseItem);

  return (
    <div className="flex items-center gap-4 py-3.5 px-1 border-b border-slate-100 last:border-b-0">
      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-[#0F4C75]/10 text-[#0F4C75]">
        <FaGavel className="text-sm" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h4 className="font-semibold text-[#1B262C] text-sm truncate" title={fullTitle}>
            {fullTitle}
          </h4>
          {caseNumber && (
            <span className="text-[11px] text-slate-400 font-mono">#{caseNumber}</span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 flex-wrap">
          {nature && <span>{nature}</span>}
          {nature && court && <span>•</span>}
          {court && <span>{court}</span>}
          {(nature || court) && nextHearing && <span>•</span>}
          {nextHearing && <span>Next hearing: {formatCaseDate(nextHearing)}</span>}
        </div>
      </div>

      <span className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium flex-shrink-0 ${statusConfig.bg} ${statusConfig.text}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} />
        {statusConfig.label}
      </span>

      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button
          onClick={() => onViewCase?.(caseItem)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors text-[#0F4C75] bg-[#3282B8]/10 hover:bg-[#3282B8]/20"
        >
          <FaEye className="text-[10px]" /> View
        </button>
        <button
          onClick={() => onEditCase?.(caseItem)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors text-[#0F4C75] bg-[#3282B8]/10 hover:bg-[#3282B8]/20"
        >
          <FaEdit className="text-[10px]" /> Edit
        </button>
      </div>
    </div>
  );
};

// ============================================
// HELPER FUNCTIONS
// ============================================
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

const getInitials = (name) => {
  if (!name) return 'C';
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => p[0]).join('').toUpperCase();
};

const getClientId = (client) => client?._id || client?.id || null;

// ============================================
// PAGE NUMBER GENERATOR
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
          <span className="font-semibold text-slate-800">{totalItems}</span> clients
        </p>
        <div className="flex items-center gap-2">
          <label htmlFor="clientsPerPage" className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Rows
          </label>
          <select
            id="clientsPerPage"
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
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className={`${baseBtn} border border-slate-200 text-slate-500 hover:border-[#3282B8] hover:text-[#0F4C75]`}
          title="First page"
        >
          <FaAngleDoubleLeft className="text-[10px]" />
        </button>
        <button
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
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className={`${baseBtn} border border-slate-200 text-slate-500 hover:border-[#3282B8] hover:text-[#0F4C75]`}
          title="Next page"
        >
          <FaChevronRight className="text-[10px]" />
        </button>
        <button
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
// CLIENT CARD
// ============================================
const ClientCard = ({ client, onView, onEdit, onDelete }) => {
  const [isHovered, setIsHovered] = useState(false);

  if (!client) return null;

  const id = getClientId(client);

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
      <div className="h-1 bg-gradient-to-r from-[#1B262C] via-[#0F4C75] to-[#3282B8]"></div>
      <div className="p-4">
        <div className="flex items-start justify-between mb-1">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F4C75] to-[#3282B8] text-xs font-bold text-white shadow-sm">
                {getInitials(client.name)}
              </div>
              <div>
                <h3 className="font-bold text-[#1B262C] text-sm truncate">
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
                  <FaBuilding className="text-[8px]" />
                  {client.company}
                </span>
              )}
              <StatusBadge status={client.status || 'active'} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 mt-2">
          {client.type && (
            <div className="bg-gray-50 rounded-lg p-1.5 border border-gray-200">
              <p className="text-[6px] text-gray-400 tracking-wider font-medium">TYPE</p>
              <p className="text-[8px] font-semibold text-[#1B262C] truncate">{client.type}</p>
            </div>
          )}
          {client.address && (
            <div className="bg-gray-50 rounded-lg p-1.5 border border-gray-200">
              <p className="text-[6px] text-gray-400 tracking-wider font-medium">LOCATION</p>
              <p className="text-[8px] font-semibold text-[#1B262C] truncate">{client.address || 'N/A'}</p>
            </div>
          )}
        </div>

        {client.industry && (
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg border bg-gray-50 border-gray-200 mt-2">
            <FaBriefcase className="text-[10px] text-[#3282B8] flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[6px] text-gray-400 tracking-wider font-medium">INDUSTRY</p>
              <p className="text-[8px] text-[#1B262C] truncate font-medium">{client.industry}</p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border bg-gray-50 border-gray-200 mt-2">
          <div className="flex items-center gap-1.5">
            <FaCalendarAlt className="text-gray-400 text-[10px]" />
            <span className="text-[9px] font-medium text-[#1B262C]">Joined</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-medium text-[#6B7280]">
              {client.createdAt ? formatDate(client.createdAt) : 'N/A'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-gray-200 mt-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => onView?.(client)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-medium rounded-lg transition-all duration-200 text-[#0F4C75] bg-[#3282B8]/10 hover:bg-[#3282B8]/20"
            >
              <FaEye className="text-[8px]" /> View
            </button>
            <button
              onClick={() => onEdit?.(client)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-medium rounded-lg transition-all duration-200 text-[#0F4C75] bg-[#3282B8]/10 hover:bg-[#3282B8]/20"
            >
              <FaEdit className="text-[8px]" /> Edit
            </button>
            <button
              onClick={() => onDelete?.(client)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-medium rounded-lg transition-all duration-200 text-rose-500 hover:bg-rose-50"
            >
              <FaTrash className="text-[8px]" /> Delete
            </button>
          </div>
          <FaArrowRight className={`text-[10px] transition-all duration-200 ${isHovered ? 'text-[#0F4C75] translate-x-0.5' : 'text-[#9CA3AF]'}`} />
        </div>
      </div>
    </div>
  );
};

// ============================================
// CLIENT DETAIL MODAL
// ============================================
const ClientDetailModal = ({
  isOpen,
  client,
  onClose,
  onEdit,
  clientCases,
  loadingCases,
  onViewCase,
  onEditCase,
  fetchClientCases,
  caseFetchError,
}) => {
  if (!isOpen || !client) return null;

  const getStatus = (client) => {
    const normalized = String(client?.status || 'active').toLowerCase();
    return normalized === 'inactive' ? 'inactive' : 'active';
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F0F4F8] overflow-y-auto">
      <div className="min-h-screen w-full">
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200/80 shadow-sm px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#0F4C75] transition-all shadow-sm">
                <FaArrowLeft className="text-sm" />
              </button>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#0F4C75] to-[#3282B8] text-white shadow-md shadow-[#0F4C75]/20">
                  <FaUserCircle className="text-xl" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Client Details</h2>
                  <p className="text-sm text-slate-500">View complete information and assigned cases</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => { onClose(); onEdit(client); }} className="flex h-10 items-center gap-2 rounded-xl bg-[#0F4C75] text-white px-4 text-sm font-semibold hover:bg-[#0B3B5C] transition-colors shadow-sm shadow-[#0F4C75]/20">
                <FaEdit className="text-xs" /> Edit Profile
              </button>
              <button onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 transition-colors">
                <FaTimes className="text-sm" />
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8">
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
                  <p className="text-sm font-semibold text-slate-700 mt-0.5">{client.name || 'N/A'}</p>
                </div>
                <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                  <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Email Address</p>
                  <p className="text-sm font-semibold text-slate-700 mt-0.5 truncate">{client.email || 'N/A'}</p>
                </div>
                <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                  <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Phone Number</p>
                  <p className="text-sm font-semibold text-slate-700 mt-0.5">{client.phone || 'N/A'}</p>
                </div>
                <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                  <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Company</p>
                  <p className="text-sm font-semibold text-slate-700 mt-0.5">{client.company || 'N/A'}</p>
                </div>
                <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                  <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Client Type</p>
                  <p className="text-sm font-semibold text-slate-700 mt-0.5">{client.type || 'Individual'}</p>
                </div>
                <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                  <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Account Status</p>
                  <p className="text-sm font-semibold capitalize mt-0.5">
                    <span className={`inline-flex items-center gap-1.5 ${getStatus(client) === 'active' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${getStatus(client) === 'active' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      {getStatus(client)}
                    </span>
                  </p>
                </div>
                <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                  <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Client ID</p>
                  <p className="text-sm font-semibold text-slate-700 font-mono mt-0.5">{client._id || client.id || 'N/A'}</p>
                </div>
                <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                  <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Created Date</p>
                  <p className="text-sm font-semibold text-slate-700 mt-0.5">{formatDateLong(client.createdAt)}</p>
                </div>
                <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 transition-all hover:border-[#3282B8]/20 hover:bg-white/80">
                  <p className="text-[9px] text-gray-400 uppercase tracking-wider font-bold">Associated Cases</p>
                  <p className="text-sm font-semibold text-[#0F4C75] mt-0.5">{clientCases.length}</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-[#0F4C75] to-[#3282B8] shadow-md shadow-[#0F4C75]/20">
                  <FaFolderOpen className="text-white text-lg" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-slate-800">Associated Cases</h4>
                  <p className="text-sm text-slate-500">Cases associated with this client</p>
                </div>
                <span className="bg-[#0F4C75]/10 text-[#0F4C75] px-4 py-1.5 rounded-full text-sm font-semibold border border-[#0F4C75]/20 shadow-sm">
                  {loadingCases ? '...' : clientCases.length} Cases
                </span>
              </div>
              <button
                onClick={() => fetchClientCases(client)}
                className="flex items-center gap-2 text-sm font-medium text-[#3282B8] hover:text-[#0F4C75] transition-colors px-4 py-2 rounded-xl bg-white border border-slate-200/60 shadow-sm hover:shadow-md"
                disabled={loadingCases}
              >
                <FaSync className={`text-xs ${loadingCases ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            {/* ===== SIMPLE CASE LIST — no card wrapper, just a plain sheet with rows ===== */}
            {loadingCases ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
                <FaSpinner className="animate-spin text-4xl text-[#0F4C75] mb-4" />
                <span className="text-sm text-slate-500 font-medium">Loading cases...</span>
              </div>
            ) : clientCases.length > 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm px-4">
                {clientCases.map((caseItem) => (
                  <ClientCaseRow
                    key={caseItem._id || caseItem.id || Math.random().toString()}
                    caseItem={caseItem}
                    onViewCase={onViewCase}
                    onEditCase={onEditCase}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300/50 shadow-sm">
                <FaFileAlt className="mx-auto text-5xl text-slate-300 mb-4" />
                <p className="text-base text-slate-600 font-medium">No cases assigned</p>
                <p className="text-sm text-slate-400 mt-1">Cases will appear here when assigned to this client</p>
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
  );
};

// ============================================
// MAIN CLIENTS LIST COMPONENT
// ============================================
const ClientsList = ({ clients, onAddClient, onEditClient, onDeleteClient }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE_OPTIONS = [4, 8, 12, 20];
  const [itemsPerPage, setItemsPerPage] = useState(4);
  const [selectedClient, setSelectedClient] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [clientCases, setClientCases] = useState([]);
  const [loadingCases, setLoadingCases] = useState(false);
  const [allCases, setAllCases] = useState([]);
  const [caseFetchError, setCaseFetchError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    client: null,
    clientName: '',
  });

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    type: 'Individual',
    status: 'active',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    notes: '',
    gst: '',
    pan: '',
    website: '',
    industry: '',
  });

  // ============================================
  // FETCH ALL CASES
  // ============================================
  const fetchAllCases = useCallback(async () => {
    try {
      const response = await api.get('/cases');
      let data = [];
      if (response?.data?.data) {
        data = response.data.data;
      } else if (response?.data) {
        data = response.data;
      } else if (Array.isArray(response)) {
        data = response;
      }
      const casesArray = Array.isArray(data) ? data : [];
      setAllCases(casesArray);
      return casesArray;
    } catch (error) {
      console.error('Error fetching cases:', error);
      setCaseFetchError(error.message);
      return [];
    }
  }, []);

  // ============================================
  // FETCH CASES FOR A SPECIFIC CLIENT
  // ============================================
  const fetchClientCases = useCallback(async (client) => {
    if (!client) return;

    const clientId = client._id || client.id;
    const clientName = (client.name || '').toLowerCase().trim();

    setLoadingCases(true);
    setClientCases([]);
    setCaseFetchError(null);

    try {
      let cases = [];
      if (allCases.length === 0) {
        cases = await fetchAllCases();
      } else {
        cases = allCases;
      }

      if (cases.length === 0) {
        setClientCases([]);
        setLoadingCases(false);
        return;
      }

      // Filter cases that match the client
      const filteredCases = cases.filter(c => {
        // Check exact match by clientId
        const cClientId = c.clientId || c.client?._id || c.client?.id || c.client_id || c.client;
        if (cClientId?.toString() === clientId?.toString()) {
          return true;
        }

        // Check if client name appears in plaintiff, defendant, or party fields
        const plaintiff = (c.plaintiff || '').toLowerCase();
        const defendant = (c.defendant || '').toLowerCase();
        const party = (c.party || '').toLowerCase();
        const caseTitle = (c.caseTitle || c.title || '').toLowerCase();
        
        return plaintiff.includes(clientName) || 
               defendant.includes(clientName) ||
               party.includes(clientName) || 
               caseTitle.includes(clientName);
      });

      // Remove duplicates
      const uniqueMatches = filteredCases.filter((caseItem, index, self) => {
        const caseId = caseItem._id || caseItem.id;
        return index === self.findIndex(c => (c._id || c.id) === caseId);
      });

      setClientCases(uniqueMatches);
      
      if (uniqueMatches.length === 0) {
        toast.info('No cases found for this client');
      }
      
    } catch (error) {
      console.error('Error fetching client cases:', error);
      setCaseFetchError(error.message);
      toast.error('Failed to load client cases');
      setClientCases([]);
    } finally {
      setLoadingCases(false);
    }
  }, [allCases, fetchAllCases]);

  useEffect(() => {
    fetchAllCases();
  }, [fetchAllCases]);

  useEffect(() => {
    const pendingClient = sessionStorage.getItem('pendingClientName');
    const returnTo = sessionStorage.getItem('returnTo');
    if (pendingClient && returnTo === 'add-case') {
      setIsAddModalOpen(true);
      setFormData(prev => ({ ...prev, name: pendingClient }));
      toast.success(`📝 Pre-filling client name: "${pendingClient}"`);
    }
  }, []);

  const filteredClients = useMemo(() => {
    let result = clients.filter(client => {
      const matchesSearch = client.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.phone?.includes(searchQuery);

      const matchesStatus = selectedStatus === 'all' || client.status === selectedStatus;
      const matchesType = selectedType === 'all' || client.type === selectedType;

      return matchesSearch && matchesStatus && matchesType;
    });

    result.sort((a, b) => {
      let aVal = a[sortField] || '';
      let bVal = b[sortField] || '';
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [clients, searchQuery, selectedStatus, selectedType, sortField, sortDirection]);

  const totalPages = Math.ceil(filteredClients.length / itemsPerPage) || 1;
  const paginatedClients = useMemo(() => {
    return filteredClients.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );
  }, [filteredClients, currentPage, itemsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const handleItemsPerPageChange = (value) => {
    setItemsPerPage(value);
    setCurrentPage(1);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!formData.name?.trim()) {
        toast.error('Client name is required');
        return;
      }

      let result;
      if (editingClient) {
        const clientId = getClientId(editingClient);
        if (!clientId) {
          toast.error('Invalid client ID');
          return;
        }
        result = await onEditClient(clientId, formData);
      } else {
        result = await onAddClient(formData);
      }

      if (result?.success) {
        toast.success(editingClient ? 'Client updated successfully!' : 'Client added successfully!');
        const returnTo = sessionStorage.getItem('returnTo');
        if (returnTo === 'add-case') {
          sessionStorage.removeItem('pendingClientName');
          sessionStorage.removeItem('returnTo');
          toast.success('✅ Client created! You can now assign them to a case.');
        }

        if (!editingClient) {
          const newTotal = clients.length + 1;
          const newTotalPages = Math.ceil(newTotal / itemsPerPage) || 1;
          setCurrentPage(newTotalPages);
        }

        setIsAddModalOpen(false);
        setEditingClient(null);
        setFormData({
          name: '', email: '', phone: '', company: '', type: 'Individual',
          status: 'active', address: '', city: '', state: '', zipCode: '',
          country: '', notes: '', gst: '', pan: '', website: '', industry: '',
        });
      } else {
        toast.error(result?.error || 'Failed to save client');
      }
    } catch (error) {
      console.error('Error saving client:', error);
      toast.error(error.message || 'Failed to save client');
    }
  };

  const handleEdit = (client) => {
    const clientId = getClientId(client);
    if (!clientId) {
      toast.error('Cannot edit client - invalid data');
      return;
    }
    setEditingClient(client);
    setFormData({
      name: client.name || '',
      email: client.email || '',
      phone: client.phone || '',
      company: client.company || '',
      type: client.type || 'Individual',
      status: client.status || 'active',
      address: client.address || '',
      city: client.city || '',
      state: client.state || '',
      zipCode: client.zipCode || '',
      country: client.country || '',
      notes: client.notes || '',
      gst: client.gst || '',
      pan: client.pan || '',
      website: client.website || '',
      industry: client.industry || '',
    });
    setIsAddModalOpen(true);
  };

  const handleDelete = async (client) => {
    const clientId = getClientId(client);
    if (!clientId) {
      toast.error('Invalid client ID');
      return;
    }
    setDeleteModal({ isOpen: true, client, clientName: client.name || 'this client' });
  };

  const confirmDelete = async () => {
    const client = deleteModal.client;
    const clientId = getClientId(client);
    if (!clientId) {
      toast.error('Invalid client ID');
      setDeleteModal({ isOpen: false, client: null, clientName: '' });
      return;
    }
    try {
      const result = await onDeleteClient(clientId);
      if (result?.success) {
        toast.success('Client deleted successfully!');
        setDeleteModal({ isOpen: false, client: null, clientName: '' });
      } else {
        toast.error(result?.error || 'Failed to delete client');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete client');
    }
  };

  const handleViewDetails = async (client) => {
    setSelectedClient(client);
    setIsDetailModalOpen(true);
    await fetchClientCases(client);
  };

  const handleViewCase = (caseItem) => {
    setIsDetailModalOpen(false);
    setSelectedClient(null);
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
    setIsDetailModalOpen(false);
    setSelectedClient(null);
    setClientCases([]);

    setTimeout(() => {
      if (typeof window.__editCase === 'function') {
        window.__editCase(caseItem);
      } else {
        toast.info(`Opening edit for: ${caseItem.caseNumber || caseItem.title || 'Untitled'}`);
      }
    }, 300);
  };

  const handleBack = () => {
    const returnTo = sessionStorage.getItem('returnTo');
    if (returnTo === 'add-case') {
      sessionStorage.removeItem('pendingClientName');
      sessionStorage.removeItem('returnTo');
      window.location.href = '/cases';
    } else {
      window.location.href = '/dashboard';
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAllCases();
    if (selectedClient) {
      await fetchClientCases(selectedClient);
    }
    toast.success('Data refreshed');
    setRefreshing(false);
  };

  return (
    <div className="min-h-screen w-full bg-[#F0F4F8]">
      <div className="w-full px-4 py-4 sm:px-6 lg:px-8">
        {/* Back Navigation */}
        <div className="mb-4">
          <button
            onClick={handleBack}
            className="group inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 shadow-sm transition-all hover:border-[#3282B8]/40 hover:bg-slate-50 hover:text-[#0F4C75]"
          >
            <FaArrowLeft className="text-[10px] transition-transform group-hover:-translate-x-1" />
            {sessionStorage.getItem('returnTo') === 'add-case' ? 'Back to Cases' : 'Back to Dashboard'}
          </button>
        </div>

        {/* Simple Header with Add Button */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Clients</h1>
            <p className="text-sm text-slate-500">Manage client profiles, active cases, and account information.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-[#0F4C75] disabled:opacity-50"
              title="Refresh Data"
            >
              <FaSync className={`text-sm ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => {
                setEditingClient(null);
                setFormData({
                  name: '', email: '', phone: '', company: '', type: 'Individual',
                  status: 'active', address: '', city: '', state: '', zipCode: '',
                  country: '', notes: '', gst: '', pan: '', website: '', industry: '',
                });
                setIsAddModalOpen(true);
              }}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#0F4C75] px-5 text-xs font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl"
            >
              <FaUserPlus className="text-sm" /> Add Client
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 rounded-2xl bg-white p-4 shadow-sm border border-slate-200/80">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by name, email, or company..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-10 text-sm font-medium text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-[#3282B8] focus:bg-white focus:ring-2 focus:ring-[#3282B8]/10"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600">
                  <FaTimes className="text-xs" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <FaFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400" />
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="h-11 appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-9 text-xs font-semibold text-slate-600 outline-none transition-all hover:border-slate-300 focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                </select>
              </div>

              {(searchQuery || selectedStatus !== 'all') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedStatus('all');
                  }}
                  className="h-11 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-500 transition-colors hover:bg-slate-50 hover:text-[#0F4C75]"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Clients Cards Grid */}
        {filteredClients.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {paginatedClients.map((client) => (
                <ClientCard
                  key={getClientId(client) || Math.random().toString()}
                  client={client}
                  onView={handleViewDetails}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>

            {/* Pagination */}
            <PaginationBar
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredClients.length}
              itemsPerPage={itemsPerPage}
              itemsPerPageOptions={ITEMS_PER_PAGE_OPTIONS}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={handleItemsPerPageChange}
            />
          </>
        ) : (
          <div className="rounded-2xl bg-white p-16 text-center shadow-sm border border-slate-200/80">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-slate-400 mb-4">
              <FaUsers className="text-3xl" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Clients Found</h3>
            <p className="mt-1 text-sm text-slate-500">Try adjusting your search criteria or add a new client record.</p>
            <button
              onClick={() => {
                setEditingClient(null);
                setFormData({
                  name: '', email: '', phone: '', company: '', type: 'Individual',
                  status: 'active', address: '', city: '', state: '', zipCode: '',
                  country: '', notes: '', gst: '', pan: '', website: '', industry: '',
                });
                setIsAddModalOpen(true);
              }}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0F4C75] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#0B3B5C] hover:shadow-md"
            >
              <FaUserPlus /> Add Client
            </button>
          </div>
        )}
      </div>

      {/* Client Detail Modal */}
      <ClientDetailModal
        isOpen={isDetailModalOpen}
        client={selectedClient}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedClient(null);
          setClientCases([]);
        }}
        onEdit={handleEdit}
        clientCases={clientCases}
        loadingCases={loadingCases}
        onViewCase={handleViewCase}
        onEditCase={handleEditCase}
        fetchClientCases={fetchClientCases}
        caseFetchError={caseFetchError}
      />

      {/* Add/Edit Client Modal */}
      {isAddModalOpen && (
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
                onClick={() => {
                  if (sessionStorage.getItem('pendingClientName')) {
                    sessionStorage.removeItem('pendingClientName');
                    sessionStorage.removeItem('returnTo');
                  }
                  setIsAddModalOpen(false);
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
                    onChange={handleInputChange}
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
                    onChange={handleInputChange}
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
                    onChange={handleInputChange}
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
                    onChange={handleInputChange}
                    placeholder="Company name"
                    className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Client Type</label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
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
                    onChange={handleInputChange}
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
                    onChange={handleInputChange}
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
                    onChange={handleInputChange}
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
                    onChange={handleInputChange}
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
                    onChange={handleInputChange}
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
                    onChange={handleInputChange}
                    placeholder="Country"
                    className="w-full h-12 rounded-xl border border-slate-200 px-4 text-sm outline-none transition-all focus:border-[#3282B8] focus:ring-2 focus:ring-[#3282B8]/10"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Notes</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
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
                    onChange={handleInputChange}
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
                    setIsAddModalOpen(false);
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

      {/* Delete Confirmation */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="p-8">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-600 mb-4 shadow-lg shadow-rose-100/50">
                <FaExclamationTriangle className="text-2xl" />
              </div>
              <h3 className="text-center text-lg font-bold text-slate-900">Delete Client Account</h3>
              <p className="mt-2 text-center text-sm text-slate-500">
                Are you sure you want to remove <span className="font-bold text-slate-800">{deleteModal.clientName}</span>?<br />
                This action cannot be undone.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <button
                  onClick={() => setDeleteModal({ isOpen: false, client: null, clientName: '' })}
                  className="h-12 flex-1 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 text-sm font-bold text-white shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5"
                >
                  <FaTrash /> Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientsList;