import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { 
  FaTimes, FaPaperclip, FaFileAlt, FaUpload, FaTrash, FaPlus,
  FaFilePdf, FaFileWord, FaFileExcel, FaFileImage, FaFile,
  FaEdit, FaEye, FaDownload, FaPrint,
  FaUser, FaUserTie, FaUserCog, FaGavel, FaBalanceScale,
  FaCalendarAlt, FaChevronDown, FaSpinner, FaSave,
  FaClipboardList, FaBuilding, FaPhone, FaMapMarkerAlt
} from 'react-icons/fa';
import { GiScales } from 'react-icons/gi';

// ============================================
// HELPER UTILITIES
// ============================================
const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const getFileIcon = (filename = '') => {
  const ext = filename.split('.').pop()?.toLowerCase();
  if (ext === 'pdf') return <FaFilePdf className="text-red-500 text-base shrink-0" />;
  if (['doc', 'docx'].includes(ext)) return <FaFileWord className="text-blue-500 text-base shrink-0" />;
  if (['xls', 'xlsx'].includes(ext)) return <FaFileExcel className="text-green-500 text-base shrink-0" />;
  if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext)) return <FaFileImage className="text-purple-500 text-base shrink-0" />;
  return <FaFile className="text-gray-500 text-base shrink-0" />;
};

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substring(2, 5);

// ============================================
// COMBOBOX COMPONENT
// ============================================
const Combobox = ({ options = [], value = '', onChange, placeholder, label, required, className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredOptions, setFilteredOptions] = useState(options);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setSearchTerm(value || '');
  }, [value]);

  useEffect(() => {
    if (searchTerm) {
      setFilteredOptions(options.filter(opt => 
        opt.toLowerCase().includes(searchTerm.toLowerCase())
      ));
    } else {
      setFilteredOptions(options);
    }
  }, [searchTerm, options]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    onChange(val);
    setIsOpen(true);
  };

  const handleSelectOption = (option) => {
    onChange(option);
    setSearchTerm(option);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {label && (
        <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={() => {
            setIsOpen(true);
            setFilteredOptions(options);
          }}
          placeholder={placeholder}
          aria-expanded={isOpen}
          className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] placeholder-[#9CA3AF] text-sm shadow-sm"
        />
        <button
          type="button"
          onClick={() => {
            setIsOpen(!isOpen);
            if (!isOpen) setFilteredOptions(options);
          }}
          tabIndex={-1}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#1B262C] transition-colors"
        >
          <FaChevronDown className={`text-xs transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {isOpen && (
        <div className="absolute z-[9999] w-full mt-1 bg-white border border-[#BBE1FA] rounded-xl shadow-2xl max-h-48 overflow-y-auto py-1">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleSelectOption(option)}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-[#3282B8]/10 transition-colors ${
                  value === option ? 'bg-[#3282B8]/10 text-[#0F4C75] font-medium' : 'text-[#1B262C]'
                }`}
              >
                {option}
              </button>
            ))
          ) : (
            <div className="px-4 py-3 text-xs text-[#6B7280]">
              {searchTerm ? 'No matching options found.' : 'No options available.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================
// SECTION CARD COMPONENT
// ============================================
const SectionCard = ({ title, icon: Icon, children, className = "" }) => (
  <div className={`relative border border-[#BBE1FA]/60 rounded-xl overflow-visible bg-white shadow-sm hover:shadow-md transition-all duration-200 ${className}`}>
    <div className="bg-gradient-to-r from-[#0F4C75]/5 to-[#3282B8]/5 px-4 py-3 border-b border-[#BBE1FA]/40 flex items-center gap-3">
      <div className="w-7 h-7 rounded-lg bg-gradient-to-r from-[#0F4C75] to-[#3282B8] flex items-center justify-center shadow-sm shadow-[#0F4C75]/20">
        <Icon className="text-white text-xs" />
      </div>
      <h3 className="text-xs font-bold text-[#0F4C75] uppercase tracking-wider">{title}</h3>
    </div>
    <div className="p-4">
      {children}
    </div>
  </div>
);

// ============================================
// MAIN EDIT CASE MODAL
// ============================================
const EditCaseModal = ({ isOpen, case: caseData, onClose, onUpdate, onRefresh }) => {
  const [formData, setFormData] = useState({
    division: '',
    district: '',
    caseNumber: '',
    titleOfCase: '',
    plaintiff: '',
    defendant: '',
    nameOfCourt: '',
    natureOfCase: '',
    nextDateOfHearing: '',
    copyOfSummon: null,
    copyOfSummonName: '',
    copyOfPlaint: null,
    copyOfPlaintName: '',
    relevantDepartmentalRecord: null,
    relevantDepartmentalRecordName: '',
    writtenStatements: [],
    lawOfficer: {
      type: 'Department Representative',
      name: '',
      designation: '',
      officeAddress: '',
      officialNumber: '',
      cellNumber: '',
    },
    alternateLawOfficer: {
      type: 'Department Representative',
      name: '',
      designation: '',
      officeAddress: '',
      officialNumber: '',
      cellNumber: '',
    },
  });

  const [loading, setLoading] = useState(false);
  const [showStatementEditor, setShowStatementEditor] = useState(false);
  const [editingStatementId, setEditingStatementId] = useState(null);
  const [statementTitle, setStatementTitle] = useState('');
  const [statementContent, setStatementContent] = useState('');
  const [statementFile, setStatementFile] = useState(null);

  const summonInputRef = useRef(null);
  const plaintInputRef = useRef(null);
  const deptInputRef = useRef(null);
  const statementFileInputRef = useRef(null);

  // ===== POPULATE FORM WITH CASE DATA =====
  useEffect(() => {
    if (caseData && isOpen) {
      const attachments = caseData.attachments || {};
      const documents = caseData.documents || {};
      
      const title = caseData.caseTitle || caseData.title || caseData.caseName || '';
      const courtName = caseData.nameOfCourt || caseData.courtName || caseData.courtDetails?.courtName || '';
      const nature = caseData.natureOfCase || caseData.caseNature?.trial || caseData.caseNature?.type || caseData.caseType || '';
      const nextDate = caseData.nextDateOfHearing || caseData.nextDate || caseData.nexthearing || caseData.courtDetails?.nextDate || '';
      
      const summonName = caseData.copyOfSummon || attachments.copyOfSummon || documents.copyOfSummon || '';
      const plaintName = caseData.copyOfPlaint || attachments.copyOfPlaint || documents.copyOfPlaint || '';
      const deptRecordName = caseData.relevantDepartmentalRecord || attachments.relevantDepartmentalRecord || documents.relevantDepartmentalRecord || '';
      
      const lawOfficer = caseData.lawOfficer || {};
      const alternateLawOfficer = caseData.alternateLawOfficer || {};
      const writtenStatements = caseData.writtenStatements || [];

      setFormData({
        division: caseData.division || '',
        district: caseData.district || '',
        caseNumber: caseData.caseNumber || '',
        titleOfCase: title || '',
        plaintiff: caseData.plaintiff || '',
        defendant: caseData.defendant || '',
        nameOfCourt: courtName || '',
        natureOfCase: nature || '',
        nextDateOfHearing: nextDate ? nextDate.split('T')[0] : '',
        copyOfSummon: null,
        copyOfSummonName: summonName,
        copyOfPlaint: null,
        copyOfPlaintName: plaintName,
        relevantDepartmentalRecord: null,
        relevantDepartmentalRecordName: deptRecordName,
        writtenStatements: writtenStatements.map(s => ({
          ...s,
          file: null, // Files cannot be restored from DB
        })),
        lawOfficer: {
          type: lawOfficer.type || 'Department Representative',
          name: lawOfficer.name || '',
          designation: lawOfficer.designation || '',
          officeAddress: lawOfficer.officeAddress || '',
          officialNumber: lawOfficer.officialNumber || '',
          cellNumber: lawOfficer.cellNumber || '',
        },
        alternateLawOfficer: {
          type: alternateLawOfficer.type || 'Department Representative',
          name: alternateLawOfficer.name || '',
          designation: alternateLawOfficer.designation || '',
          officeAddress: alternateLawOfficer.officeAddress || '',
          officialNumber: alternateLawOfficer.officialNumber || '',
          cellNumber: alternateLawOfficer.cellNumber || '',
        },
      });
    }
  }, [caseData, isOpen]);

  // ===== CHANGE HANDLERS =====
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLawOfficerChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      lawOfficer: { ...prev.lawOfficer, [name]: value }
    }));
  };

  const handleAlternateLawOfficerChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      alternateLawOfficer: { ...prev.alternateLawOfficer, [name]: value }
    }));
  };

  // ===== ATTACHMENT HANDLERS =====
  const handleFileSelect = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      const keyMap = {
        summon: { fileKey: 'copyOfSummon', nameKey: 'copyOfSummonName' },
        plaint: { fileKey: 'copyOfPlaint', nameKey: 'copyOfPlaintName' },
        departmental: { fileKey: 'relevantDepartmentalRecord', nameKey: 'relevantDepartmentalRecordName' }
      };

      if (keyMap[type]) {
        setFormData(prev => ({
          ...prev,
          [keyMap[type].fileKey]: file,
          [keyMap[type].nameKey]: file.name
        }));
        toast.success(`${file.name} selected!`);
      }
    }
    e.target.value = '';
  };

  const handleRemoveAttachment = (type) => {
    const keyMap = {
      summon: { fileKey: 'copyOfSummon', nameKey: 'copyOfSummonName' },
      plaint: { fileKey: 'copyOfPlaint', nameKey: 'copyOfPlaintName' },
      departmental: { fileKey: 'relevantDepartmentalRecord', nameKey: 'relevantDepartmentalRecordName' }
    };
    if (keyMap[type]) {
      setFormData(prev => ({
        ...prev,
        [keyMap[type].fileKey]: null,
        [keyMap[type].nameKey]: ''
      }));
      toast.success('File removed');
    }
  };

  // ===== STATEMENT HANDLERS =====
  const handleOpenStatementEditor = (statement = null) => {
    if (statement) {
      setEditingStatementId(statement.id);
      setStatementTitle(statement.title || '');
      setStatementContent(statement.content || '');
      setStatementFile(null);
    } else {
      setEditingStatementId(null);
      setStatementTitle('');
      setStatementContent('');
      setStatementFile(null);
    }
    setShowStatementEditor(true);
  };

  const handleStatementFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      const newStatements = files.map((file, idx) => ({
        id: generateId() + idx,
        title: file.name.replace(/\.[^/.]+$/, ""),
        content: '',
        file,
        fileName: file.name,
        fileSize: file.size,
        createdAt: new Date().toISOString(),
      }));

      setFormData(prev => ({
        ...prev,
        writtenStatements: [...prev.writtenStatements, ...newStatements]
      }));
      
      toast.success(`${files.length} file(s) attached as written statement(s).`);
    }
    e.target.value = '';
  };

  const handleSaveStatement = () => {
    if (!statementTitle.trim()) {
      toast.error('Please enter a statement title');
      return;
    }

    if (!statementContent.trim() && !statementFile) {
      toast.error('Please add written text or attach a document file');
      return;
    }

    const statementData = {
      id: editingStatementId || generateId(),
      title: statementTitle.trim(),
      content: statementContent.trim(),
      file: statementFile || null,
      fileName: statementFile?.name || '',
      fileSize: statementFile?.size || 0,
      createdAt: new Date().toISOString(),
    };

    if (editingStatementId) {
      setFormData(prev => ({
        ...prev,
        writtenStatements: prev.writtenStatements.map(s => s.id === editingStatementId ? statementData : s)
      }));
      toast.success('Statement updated!');
    } else {
      setFormData(prev => ({
        ...prev,
        writtenStatements: [...prev.writtenStatements, statementData]
      }));
      toast.success('Statement added!');
    }

    setShowStatementEditor(false);
    setEditingStatementId(null);
    setStatementTitle('');
    setStatementContent('');
    setStatementFile(null);
    if (statementFileInputRef.current) {
      statementFileInputRef.current.value = '';
    }
  };

  const handleRemoveStatement = (id) => {
    setFormData(prev => ({
      ...prev,
      writtenStatements: prev.writtenStatements.filter(s => s.id !== id)
    }));
    toast.success('Statement removed');
  };

  const handleViewStatement = (statement) => {
    if (statement.file) {
      const url = URL.createObjectURL(statement.file);
      window.open(url, '_blank');
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } else if (statement.content) {
      const printWindow = window.open('', '_blank', 'width=800,height=600');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>${statement.title || 'Written Statement'}</title>
              <style>
                body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.8; max-width: 800px; margin: 0 auto; }
                h1 { color: #0F4C75; border-bottom: 2px solid #0F4C75; padding-bottom: 10px; }
                .content { white-space: pre-wrap; word-wrap: break-word; font-family: Arial, sans-serif; font-size: 14px; line-height: 1.8; }
                .meta { color: #6B7280; font-size: 12px; margin-top: 10px; border-top: 1px solid #E5E7EB; padding-top: 10px; }
              </style>
            </head>
            <body>
              <h1>${statement.title || 'Written Statement'}</h1>
              <hr/>
              <div class="content">${statement.content}</div>
              <div class="meta">
                <p>Created: ${new Date(statement.createdAt).toLocaleDateString()}</p>
                <p>Words: ${statement.content.trim().split(/\s+/).filter(w => w).length}</p>
                <p>Characters: ${statement.content.length}</p>
              </div>
            </body>
          </html>
        `);
        printWindow.document.close();
      }
    }
  };

  const handleDownloadStatement = (statement) => {
    if (statement.file) {
      const url = URL.createObjectURL(statement.file);
      const a = document.createElement('a');
      a.href = url;
      a.download = statement.fileName || 'statement';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      toast.success(`Downloading: ${statement.fileName}`);
    } else if (statement.content) {
      const content = `
        Title: ${statement.title || 'Written Statement'}
        Date: ${new Date(statement.createdAt).toLocaleDateString()}
        ${'='.repeat(50)}
        
        ${statement.content}
        
        ${'='.repeat(50)}
        Words: ${statement.content.trim().split(/\s+/).filter(w => w).length}
        Characters: ${statement.content.length}
      `;
      
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${statement.title || 'written-statement'}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      toast.success('Downloading written statement');
    }
  };

  const handlePrintStatement = (statement) => {
    if (statement.file) {
      const url = URL.createObjectURL(statement.file);
      const printWindow = window.open(url, '_blank');
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print();
        };
      }
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } else if (statement.content) {
      const printWindow = window.open('', '_blank', 'width=800,height=600');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>${statement.title || 'Written Statement'} - Print</title>
              <style>
                body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.8; max-width: 800px; margin: 0 auto; }
                h1 { color: #0F4C75; border-bottom: 2px solid #0F4C75; padding-bottom: 10px; }
                .content { white-space: pre-wrap; word-wrap: break-word; font-family: Arial, sans-serif; font-size: 14px; line-height: 1.8; }
                .meta { color: #6B7280; font-size: 12px; margin-top: 10px; border-top: 1px solid #E5E7EB; padding-top: 10px; }
              </style>
            </head>
            <body>
              <h1>${statement.title || 'Written Statement'}</h1>
              <hr/>
              <div class="content">${statement.content}</div>
              <div class="meta">
                <p>Created: ${new Date(statement.createdAt).toLocaleDateString()}</p>
                <p>Words: ${statement.content.trim().split(/\s+/).filter(w => w).length}</p>
                <p>Characters: ${statement.content.length}</p>
              </div>
              <script>
                window.onload = function() { window.print(); }
              <\/script>
            </body>
          </html>
        `);
        printWindow.document.close();
      }
    }
  };

  // ===== SUBMIT =====
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const caseId = caseData._id || caseData.id;
      if (!caseId) {
        toast.error('Invalid Case ID. Cannot update record.');
        setLoading(false);
        return;
      }

      const hasNewFiles = formData.copyOfSummon || 
                          formData.copyOfPlaint || 
                          formData.relevantDepartmentalRecord ||
                          formData.writtenStatements.some(s => s.file);

      let updateData;

      if (hasNewFiles) {
        const formDataToSend = new FormData();
        
        // Basic fields
        formDataToSend.append('division', formData.division);
        formDataToSend.append('district', formData.district);
        formDataToSend.append('caseNumber', formData.caseNumber);
        formDataToSend.append('caseTitle', formData.titleOfCase);
        formDataToSend.append('title', formData.titleOfCase);
        formDataToSend.append('plaintiff', formData.plaintiff);
        formDataToSend.append('defendant', formData.defendant);
        formDataToSend.append('nameOfCourt', formData.nameOfCourt);
        formDataToSend.append('natureOfCase', formData.natureOfCase);
        formDataToSend.append('nextDateOfHearing', formData.nextDateOfHearing);
        formDataToSend.append('status', 'active');
        
        // Law Officers
        formDataToSend.append('lawOfficer', JSON.stringify(formData.lawOfficer));
        formDataToSend.append('alternateLawOfficer', JSON.stringify(formData.alternateLawOfficer));
        
        // Statements
        const statementsData = formData.writtenStatements.map(s => ({
          id: s.id,
          title: s.title,
          content: s.content || '',
          fileName: s.fileName || '',
          fileSize: s.fileSize || 0,
          createdAt: s.createdAt,
        }));
        formDataToSend.append('writtenStatements', JSON.stringify(statementsData));
        
        // Attachment names
        formDataToSend.append('copyOfSummon', formData.copyOfSummonName || '');
        formDataToSend.append('copyOfPlaint', formData.copyOfPlaintName || '');
        formDataToSend.append('relevantDepartmentalRecord', formData.relevantDepartmentalRecordName || '');
        
        // Attachment files
        if (formData.copyOfSummon) formDataToSend.append('summonFile', formData.copyOfSummon);
        if (formData.copyOfPlaint) formDataToSend.append('plaintFile', formData.copyOfPlaint);
        if (formData.relevantDepartmentalRecord) formDataToSend.append('departmentalFile', formData.relevantDepartmentalRecord);
        
        // Statement files
        formData.writtenStatements.forEach((s, idx) => {
          if (s.file) formDataToSend.append(`statementFile_${idx}`, s.file);
        });

        updateData = formDataToSend;
      } else {
        const statementsData = formData.writtenStatements.map(s => ({
          id: s.id,
          title: s.title,
          content: s.content || '',
          fileName: s.fileName || '',
          fileSize: s.fileSize || 0,
          createdAt: s.createdAt,
        }));

        updateData = {
          division: formData.division,
          district: formData.district,
          caseNumber: formData.caseNumber,
          status: 'active',
          caseTitle: formData.titleOfCase,
          title: formData.titleOfCase,
          plaintiff: formData.plaintiff,
          defendant: formData.defendant,
          nameOfCourt: formData.nameOfCourt,
          courtName: formData.nameOfCourt,
          courtDetails: {
            courtName: formData.nameOfCourt,
            district: formData.district,
            nextDate: formData.nextDateOfHearing,
          },
          natureOfCase: formData.natureOfCase,
          nextDateOfHearing: formData.nextDateOfHearing,
          copyOfSummon: formData.copyOfSummonName || '',
          copyOfPlaint: formData.copyOfPlaintName || '',
          relevantDepartmentalRecord: formData.relevantDepartmentalRecordName || '',
          attachments: {
            copyOfSummon: formData.copyOfSummonName || '',
            copyOfPlaint: formData.copyOfPlaintName || '',
            relevantDepartmentalRecord: formData.relevantDepartmentalRecordName || '',
          },
          writtenStatements: statementsData,
          lawOfficer: formData.lawOfficer,
          alternateLawOfficer: formData.alternateLawOfficer,
          party: formData.plaintiff && formData.defendant ? `${formData.plaintiff} VS ${formData.defendant}` : 'N/A',
        };
      }

      const result = await onUpdate(caseId, updateData);
      
      if (result && (result.success || result._id || result.id)) {
        toast.success('Case details updated successfully!');
        onClose();
        if (onRefresh && typeof onRefresh === 'function') {
          setTimeout(() => onRefresh(), 300);
        }
      } else {
        toast.error(result?.error || 'Failed to update case record');
      }
    } catch (error) {
      console.error('Update Case Error:', error);
      toast.error(error.message || 'Error occurred while updating case');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // ===== DROPDOWN OPTIONS =====
  const lawOfficerTypes = [
    'Department Representative',
    'Law Officer',
    'Government Pleader',
    'Assistant Attorney General',
    'Deputy Attorney General'
  ];

  const divisionOptions = ['Lahore', 'Gujranwala', 'Rawalpindi', 'Multan', 'Faisalabad', 'Sahiwal', 'Sargodha', 'Bahawalpur', 'Dera Ghazi Khan'];
  const districtOptions = ['Lahore', 'Sheikhupura', 'Kasur', 'Nankana Sahib', 'Gujranwala', 'Sialkot', 'Gujrat', 'Rawalpindi', 'Multan', 'Faisalabad', 'Sahiwal', 'Sargodha'];
  const courtOptions = ['Civil Judge 1st Class', 'Civil Judge 2nd Class', 'Additional District Judge', 'District Judge', 'Session Judge', 'High Court', 'Supreme Court'];
  const natureOfCaseOptions = ['Suit for declaration', 'Suit for recovery', 'Suit for possession', 'Suit for injunction', 'Civil appeal', 'Writ petition'];
  const titleOfCaseOptions = ['Plaintiff(s)', 'Defendant(s)', 'Appellant(s)', 'Respondent(s)', 'Petitioner(s)'];

  return (
    <div className="fixed inset-0 z-50 bg-[#1B262C]/75 backdrop-blur-sm flex items-center justify-center overflow-y-auto p-4 sm:p-6">
      <div className="w-full max-w-4xl my-auto">
        <div className="bg-white rounded-2xl shadow-2xl border border-[#3282B8]/20 overflow-hidden flex flex-col max-h-[90vh]">
          
          {/* ===== HEADER ===== */}
          <div className="relative bg-gradient-to-r from-[#0F4C75] to-[#3282B8] px-6 py-5 flex-shrink-0">
            <div className="absolute inset-0 bg-white/5 pointer-events-none"></div>
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center shadow-lg border border-white/20">
                  <GiScales className="text-2xl text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">Edit Case Record</h2>
                  <p className="text-white/80 text-xs font-medium">
                    Updating case registry entry #{formData.caseNumber || 'N/A'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors border border-white/10"
              >
                <FaTimes className="text-sm" />
              </button>
            </div>
          </div>

          {/* ===== FORM BODY ===== */}
          <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6 flex-grow">
            
            {/* SECTION 1: GENERAL INFORMATION */}
            <SectionCard title="General Case Details" icon={FaGavel}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Combobox
                  label="Division"
                  required
                  value={formData.division}
                  onChange={(val) => setFormData(prev => ({ ...prev, division: val }))}
                  placeholder="Select Division"
                  options={divisionOptions}
                />
                <Combobox
                  label="District"
                  required
                  value={formData.district}
                  onChange={(val) => setFormData(prev => ({ ...prev, district: val }))}
                  placeholder="Select District"
                  options={districtOptions}
                />
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                    Case Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="caseNumber"
                    value={formData.caseNumber}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl bg-gray-100 text-[#6B7280] font-medium text-sm cursor-not-allowed focus:outline-none"
                    readOnly
                  />
                </div>
                <Combobox
                  label="Title of Case"
                  required
                  value={formData.titleOfCase}
                  onChange={(val) => setFormData(prev => ({ ...prev, titleOfCase: val }))}
                  placeholder="e.g. Plaintiff(s)"
                  options={titleOfCaseOptions}
                />
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                    Plaintiff / Petitioner <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="plaintiff"
                    value={formData.plaintiff}
                    onChange={handleChange}
                    placeholder="Enter Plaintiff Name"
                    className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] placeholder-[#9CA3AF] text-sm shadow-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                    Defendant / Respondent <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="defendant"
                    value={formData.defendant}
                    onChange={handleChange}
                    placeholder="Enter Defendant Name"
                    className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] placeholder-[#9CA3AF] text-sm shadow-sm"
                    required
                  />
                </div>
                <Combobox
                  label="Name of Court"
                  required
                  value={formData.nameOfCourt}
                  onChange={(val) => setFormData(prev => ({ ...prev, nameOfCourt: val }))}
                  placeholder="Select Court"
                  options={courtOptions}
                />
                <Combobox
                  label="Nature of Case"
                  required
                  value={formData.natureOfCase}
                  onChange={(val) => setFormData(prev => ({ ...prev, natureOfCase: val }))}
                  placeholder="Select Case Nature"
                  options={natureOfCaseOptions}
                />
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                    <FaCalendarAlt className="inline text-[#3282B8] mr-1.5" /> Next Date of Hearing
                  </label>
                  <input
                    type="date"
                    name="nextDateOfHearing"
                    value={formData.nextDateOfHearing}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] text-sm shadow-sm"
                  />
                </div>
              </div>
            </SectionCard>

            {/* SECTION 2: PRIMARY LAW OFFICER */}
            <SectionCard title="Primary Department Representative / Law Officer" icon={FaUserTie}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">Officer Designation Type</label>
                  <select
                    name="type"
                    value={formData.lawOfficer.type}
                    onChange={handleLawOfficerChange}
                    className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] text-sm shadow-sm"
                  >
                    {lawOfficerTypes.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.lawOfficer.name}
                    onChange={handleLawOfficerChange}
                    placeholder="e.g. John Doe"
                    className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] text-sm shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">Official Designation</label>
                  <input
                    type="text"
                    name="designation"
                    value={formData.lawOfficer.designation}
                    onChange={handleLawOfficerChange}
                    placeholder="e.g. Legal Director"
                    className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] text-sm shadow-sm"
                  />
                </div>
                <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                      <FaMapMarkerAlt className="inline text-[#3282B8] mr-1" /> Office Address
                    </label>
                    <input
                      type="text"
                      name="officeAddress"
                      value={formData.lawOfficer.officeAddress}
                      onChange={handleLawOfficerChange}
                      placeholder="Address details"
                      className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] text-sm shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                      <FaBuilding className="inline text-[#3282B8] mr-1" /> Official Tel Number
                    </label>
                    <input
                      type="text"
                      name="officialNumber"
                      value={formData.lawOfficer.officialNumber}
                      onChange={handleLawOfficerChange}
                      placeholder="Telephone"
                      className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] text-sm shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                      <FaPhone className="inline text-[#3282B8] mr-1" /> Cell Number
                    </label>
                    <input
                      type="text"
                      name="cellNumber"
                      value={formData.lawOfficer.cellNumber}
                      onChange={handleLawOfficerChange}
                      placeholder="Mobile contact"
                      className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] text-sm shadow-sm"
                    />
                  </div>
                </div>
              </div>
            </SectionCard>

            {/* SECTION 3: ALTERNATE LAW OFFICER */}
            <SectionCard title="Alternate Department Representative / Law Officer" icon={FaUserCog}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">Officer Designation Type</label>
                  <select
                    name="type"
                    value={formData.alternateLawOfficer.type}
                    onChange={handleAlternateLawOfficerChange}
                    className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] text-sm shadow-sm"
                  >
                    {lawOfficerTypes.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.alternateLawOfficer.name}
                    onChange={handleAlternateLawOfficerChange}
                    placeholder="e.g. Jane Smith"
                    className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] text-sm shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">Official Designation</label>
                  <input
                    type="text"
                    name="designation"
                    value={formData.alternateLawOfficer.designation}
                    onChange={handleAlternateLawOfficerChange}
                    placeholder="e.g. Assistant Attorney"
                    className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] text-sm shadow-sm"
                  />
                </div>
                <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                      <FaMapMarkerAlt className="inline text-[#3282B8] mr-1" /> Office Address
                    </label>
                    <input
                      type="text"
                      name="officeAddress"
                      value={formData.alternateLawOfficer.officeAddress}
                      onChange={handleAlternateLawOfficerChange}
                      placeholder="Address details"
                      className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] text-sm shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                      <FaBuilding className="inline text-[#3282B8] mr-1" /> Official Tel Number
                    </label>
                    <input
                      type="text"
                      name="officialNumber"
                      value={formData.alternateLawOfficer.officialNumber}
                      onChange={handleAlternateLawOfficerChange}
                      placeholder="Telephone"
                      className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] text-sm shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                      <FaPhone className="inline text-[#3282B8] mr-1" /> Cell Number
                    </label>
                    <input
                      type="text"
                      name="cellNumber"
                      value={formData.alternateLawOfficer.cellNumber}
                      onChange={handleAlternateLawOfficerChange}
                      placeholder="Mobile contact"
                      className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] text-sm shadow-sm"
                    />
                  </div>
                </div>
              </div>
            </SectionCard>

            {/* SECTION 4: WRITTEN STATEMENTS */}
            <SectionCard title="Written Statements & Submissions" icon={FaClipboardList}>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenStatementEditor()}
                    className="px-3 py-2 bg-[#3282B8] hover:bg-[#0F4C75] text-white text-xs font-medium rounded-xl transition-colors flex items-center gap-1.5 shadow-sm"
                  >
                    <FaPlus className="text-xs" /> Add Statement Text
                  </button>
                  <label className="px-3 py-2 bg-[#0F4C75]/10 hover:bg-[#0F4C75]/20 text-[#0F4C75] text-xs font-medium rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 border border-[#0F4C75]/20">
                    <FaUpload className="text-xs" /> Upload Statement Files
                    <input
                      ref={statementFileInputRef}
                      type="file"
                      multiple
                      className="hidden"
                      onChange={handleStatementFileSelect}
                    />
                  </label>
                </div>

                {/* STATEMENT EDITOR MODAL */}
                {showStatementEditor && (
                  <div className="p-4 border-2 border-[#3282B8]/30 rounded-xl bg-[#3282B8]/5 space-y-3">
                    <div className="flex justify-between items-center border-b border-[#3282B8]/20 pb-2">
                      <h4 className="text-xs font-bold text-[#0F4C75]">
                        {editingStatementId ? 'Edit Statement Entry' : 'Create New Statement Entry'}
                      </h4>
                      <button
                        type="button"
                        onClick={() => setShowStatementEditor(false)}
                        className="text-[#6B7280] hover:text-[#1B262C]"
                      >
                        <FaTimes className="text-xs" />
                      </button>
                    </div>
                    <div>
                      <input
                        type="text"
                        value={statementTitle}
                        onChange={(e) => setStatementTitle(e.target.value)}
                        placeholder="Statement Title (e.g. Defense Response)"
                        className="w-full px-3 py-2 border border-[#BBE1FA] rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#3282B8]"
                      />
                    </div>
                    <div>
                      <textarea
                        rows={4}
                        value={statementContent}
                        onChange={(e) => setStatementContent(e.target.value)}
                        placeholder="Type statement content details directly here..."
                        className="w-full px-3 py-2 border border-[#BBE1FA] rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#3282B8]"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <label className="text-xs text-[#3282B8] font-medium cursor-pointer hover:underline flex items-center gap-1">
                          <FaPaperclip className="text-xs" /> Attach file reference
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => setStatementFile(e.target.files[0] || null)}
                          />
                        </label>
                        {statementFile && (
                          <span className="text-xs text-[#6B7280] bg-white px-2 py-0.5 rounded border border-[#BBE1FA]">
                            {statementFile.name}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setShowStatementEditor(false)}
                          className="px-3 py-1.5 border border-[#6B7280]/30 text-[#6B7280] rounded-lg text-xs font-medium hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveStatement}
                          className="px-3 py-1.5 bg-[#0F4C75] text-white rounded-lg text-xs font-medium hover:bg-[#1B262C] flex items-center gap-1"
                        >
                          <FaSave className="text-xs" /> Save Statement
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* STATEMENT LIST */}
                {formData.writtenStatements.length > 0 ? (
                  <div className="space-y-2">
                    {formData.writtenStatements.map((stmt) => (
                      <div
                        key={stmt.id}
                        className="p-3 border border-[#BBE1FA]/60 rounded-xl bg-white flex items-center justify-between shadow-sm hover:border-[#3282B8]/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          {getFileIcon(stmt.fileName || stmt.title)}
                          <div className="truncate">
                            <p className="text-xs font-semibold text-[#1B262C] truncate">{stmt.title}</p>
                            <p className="text-[10px] text-[#6B7280]">
                              {stmt.fileName ? `File: ${stmt.fileName} (${formatFileSize(stmt.fileSize)})` : 'Text document'} • {new Date(stmt.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => handleViewStatement(stmt)}
                            className="p-1.5 text-[#3282B8] hover:bg-[#3282B8]/10 rounded-lg transition-colors"
                            title="View"
                          >
                            <FaEye className="text-xs" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadStatement(stmt)}
                            className="p-1.5 text-[#0F4C75] hover:bg-[#0F4C75]/10 rounded-lg transition-colors"
                            title="Download"
                          >
                            <FaDownload className="text-xs" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePrintStatement(stmt)}
                            className="p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Print"
                          >
                            <FaPrint className="text-xs" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenStatementEditor(stmt)}
                            className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <FaEdit className="text-xs" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveStatement(stmt.id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <FaTrash className="text-xs" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#9CA3AF] italic text-center py-2">
                    No written statements attached to this case record.
                  </p>
                )}
              </div>
            </SectionCard>

            {/* SECTION 5: DOCUMENT ATTACHMENTS */}
            <SectionCard title="Key Case Documents & Evidentiary Records" icon={FaPaperclip}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* SUMMON */}
                <div className="p-3 border border-[#BBE1FA]/60 rounded-xl bg-white space-y-2">
                  <label className="block text-xs font-semibold text-[#0F4C75]">Copy of Summon / Notice</label>
                  {formData.copyOfSummonName ? (
                    <div className="flex items-center gap-2 bg-[#3282B8]/5 p-2 rounded-lg border border-[#BBE1FA]">
                      {getFileIcon(formData.copyOfSummonName)}
                      <span className="text-xs text-[#1B262C] truncate flex-1 font-medium">{formData.copyOfSummonName}</span>
                    </div>
                  ) : (
                    <p className="text-xs text-[#9CA3AF] italic">No document attached</p>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <input
                      ref={summonInputRef}
                      type="file"
                      className="hidden"
                      onChange={(e) => handleFileSelect(e, 'summon')}
                    />
                    <button
                      type="button"
                      onClick={() => summonInputRef.current?.click()}
                      className="text-xs font-medium text-[#3282B8] hover:text-[#0F4C75] flex items-center gap-1"
                    >
                      <FaUpload className="text-xs" /> {formData.copyOfSummonName ? 'Change' : 'Upload'}
                    </button>
                    {formData.copyOfSummonName && (
                      <button
                        type="button"
                        onClick={() => handleRemoveAttachment('summon')}
                        className="text-xs text-red-500 hover:text-red-700 p-1"
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>
                </div>

                {/* PLAINT */}
                <div className="p-3 border border-[#BBE1FA]/60 rounded-xl bg-white space-y-2">
                  <label className="block text-xs font-semibold text-[#0F4C75]">Copy of Plaint / Petition</label>
                  {formData.copyOfPlaintName ? (
                    <div className="flex items-center gap-2 bg-[#3282B8]/5 p-2 rounded-lg border border-[#BBE1FA]">
                      {getFileIcon(formData.copyOfPlaintName)}
                      <span className="text-xs text-[#1B262C] truncate flex-1 font-medium">{formData.copyOfPlaintName}</span>
                    </div>
                  ) : (
                    <p className="text-xs text-[#9CA3AF] italic">No document attached</p>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <input
                      ref={plaintInputRef}
                      type="file"
                      className="hidden"
                      onChange={(e) => handleFileSelect(e, 'plaint')}
                    />
                    <button
                      type="button"
                      onClick={() => plaintInputRef.current?.click()}
                      className="text-xs font-medium text-[#3282B8] hover:text-[#0F4C75] flex items-center gap-1"
                    >
                      <FaUpload className="text-xs" /> {formData.copyOfPlaintName ? 'Change' : 'Upload'}
                    </button>
                    {formData.copyOfPlaintName && (
                      <button
                        type="button"
                        onClick={() => handleRemoveAttachment('plaint')}
                        className="text-xs text-red-500 hover:text-red-700 p-1"
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>
                </div>

                {/* DEPARTMENTAL RECORD */}
                <div className="p-3 border border-[#BBE1FA]/60 rounded-xl bg-white space-y-2">
                  <label className="block text-xs font-semibold text-[#0F4C75]">Departmental Record</label>
                  {formData.relevantDepartmentalRecordName ? (
                    <div className="flex items-center gap-2 bg-[#3282B8]/5 p-2 rounded-lg border border-[#BBE1FA]">
                      {getFileIcon(formData.relevantDepartmentalRecordName)}
                      <span className="text-xs text-[#1B262C] truncate flex-1 font-medium">{formData.relevantDepartmentalRecordName}</span>
                    </div>
                  ) : (
                    <p className="text-xs text-[#9CA3AF] italic">No document attached</p>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <input
                      ref={deptInputRef}
                      type="file"
                      className="hidden"
                      onChange={(e) => handleFileSelect(e, 'departmental')}
                    />
                    <button
                      type="button"
                      onClick={() => deptInputRef.current?.click()}
                      className="text-xs font-medium text-[#3282B8] hover:text-[#0F4C75] flex items-center gap-1"
                    >
                      <FaUpload className="text-xs" /> {formData.relevantDepartmentalRecordName ? 'Change' : 'Upload'}
                    </button>
                    {formData.relevantDepartmentalRecordName && (
                      <button
                        type="button"
                        onClick={() => handleRemoveAttachment('departmental')}
                        className="text-xs text-red-500 hover:text-red-700 p-1"
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>
                </div>

              </div>
            </SectionCard>

            {/* ===== FOOTER ACTIONS ===== */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#BBE1FA]/40">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-5 py-2.5 rounded-xl border border-[#6B7280]/30 text-[#6B7280] text-xs font-semibold hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0F4C75] to-[#3282B8] hover:from-[#1B262C] hover:to-[#0F4C75] text-white text-xs font-bold transition-all duration-200 shadow-md hover:shadow-lg flex items-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <FaSpinner className="animate-spin text-sm" /> Saving Changes...
                  </>
                ) : (
                  <>
                    <FaSave className="text-sm" /> Update Case Record
                  </>
                )}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default EditCaseModal;