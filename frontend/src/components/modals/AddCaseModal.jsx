// src/components/modals/AddCaseModal.jsx - PROFESSIONAL CARD DESIGN
import React, { useState, useRef, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { 
  FaTimes, FaPaperclip, FaFileAlt, FaUpload, FaTrash, FaPlus,
  FaFilePdf, FaFileWord, FaFileExcel, FaFileImage, FaFile,
  FaEdit, FaEye, FaDownload, FaPrint, FaUser, FaBuilding, FaPhone, FaMapMarkerAlt,
  FaChevronDown, FaSearch, FaUsers, FaUserPlus, FaUserTie, FaUserCircle,
  FaSave, FaSpinner, FaArrowRight, FaCity, FaGlobe, FaIndustry, FaStickyNote, FaLink,
  FaUserCheck, FaUserCog, FaBriefcase, FaClipboardList, FaCalendarCheck, FaGavel
} from 'react-icons/fa';
import { GiScales } from 'react-icons/gi';

// ===== COMBOBOX COMPONENT =====
const Combobox = ({ options, value, onChange, placeholder, label, required, className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredOptions, setFilteredOptions] = useState(options || []);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (searchTerm) {
      setFilteredOptions(
        (options || []).filter(opt => 
          opt.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    } else {
      setFilteredOptions(options || []);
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
          value={value || ''}
          onChange={handleInputChange}
          onFocus={() => {
            setIsOpen(true);
            setFilteredOptions(options || []);
          }}
          placeholder={placeholder}
          className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] placeholder-[#9CA3AF] text-sm shadow-sm"
        />
        <button
          type="button"
          onClick={() => {
            setIsOpen(!isOpen);
            if (!isOpen) {
              setFilteredOptions(options || []);
            }
          }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#1B262C] transition-colors"
        >
          <FaChevronDown className={`text-xs transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>
      {isOpen && (
        <div 
          className="absolute z-[9999] w-full mt-1 bg-white border border-[#BBE1FA] rounded-xl shadow-2xl max-h-48 overflow-y-auto"
          style={{ 
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            minWidth: '100%',
          }}
        >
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

// ===== FILE ICON HELPER =====
const getFileIcon = (fileName) => {
  const extension = fileName.split('.').pop()?.toLowerCase() || '';
  const iconClass = "mt-0.5 flex-shrink-0";
  
  switch(extension) {
    case 'pdf':
      return <FaFilePdf className={`${iconClass} text-red-500 text-base`} />;
    case 'doc':
    case 'docx':
      return <FaFileWord className={`${iconClass} text-blue-500 text-base`} />;
    case 'xls':
    case 'xlsx':
      return <FaFileExcel className={`${iconClass} text-green-500 text-base`} />;
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
    case 'svg':
      return <FaFileImage className={`${iconClass} text-purple-500 text-base`} />;
    default:
      return <FaFile className={`${iconClass} text-gray-500 text-base`} />;
  }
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
// MAIN MODAL
// ============================================
const AddCaseModal = ({ isOpen, onClose, onAdd, clients = [], associates = [] }) => {
  const navigate = useNavigate();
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
    assignedTo: '',
    assignedToEmail: '',
    assignedToName: '',
    assignedToId: '',
    clientId: '',
    clientName: '',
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
  
  const fileInputRef = useRef(null);
  const statementFileInputRef = useRef(null);

  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  };

  // ===== GENERATE UNIQUE CASE NUMBER =====
  const generateUniqueCaseNumber = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `${year}-CV-${random}`;
  };

  // ===== CLIENT OPTIONS FOR COMBOBOX =====
  const clientOptions = clients.map(c => {
    if (c.name) {
      return `${c.name} (${c.email || c.phone || 'No contact'})`;
    }
    return null;
  }).filter(Boolean);
  
  // ===== ASSOCIATE OPTIONS FOR COMBOBOX =====
  const associateOptions = associates.map(a => {
    if (a.name) {
      return `${a.name} (${a.email})`;
    }
    return null;
  }).filter(Boolean);

  // ============================================
  // CHECK FOR PENDING DATA ON MOUNT
  // ============================================
  useEffect(() => {
    if (!isOpen) return;
    
    const pendingClient = sessionStorage.getItem('pendingClientName');
    const pendingAssociate = sessionStorage.getItem('pendingAssociateName');
    const returnTo = sessionStorage.getItem('returnTo');
    
    if (returnTo === 'add-case') {
      if (pendingClient) {
        const matchingClient = clients.find(c => 
          c.name?.toLowerCase() === pendingClient.toLowerCase() ||
          c.email?.toLowerCase() === pendingClient.toLowerCase() ||
          c.phone?.toLowerCase() === pendingClient.toLowerCase()
        );
        if (matchingClient) {
          setFormData(prev => ({
            ...prev,
            clientId: matchingClient._id || matchingClient.id,
            clientName: matchingClient.name,
            plaintiff: prev.plaintiff || matchingClient.name,
          }));
          toast.success(`✅ Client "${matchingClient.name}" found and selected!`);
          sessionStorage.removeItem('pendingClientName');
          sessionStorage.removeItem('pendingClientAction');
        }
      }
      
      if (pendingAssociate) {
        const matchingAssociate = associates.find(a => 
          a.name?.toLowerCase() === pendingAssociate.toLowerCase() ||
          a.email?.toLowerCase() === pendingAssociate.toLowerCase()
        );
        if (matchingAssociate) {
          setFormData(prev => ({
            ...prev,
            assignedTo: matchingAssociate.email,
            assignedToEmail: matchingAssociate.email,
            assignedToName: matchingAssociate.name,
            assignedToId: matchingAssociate._id || matchingAssociate.id,
          }));
          toast.success(`✅ Associate "${matchingAssociate.name}" found and assigned!`);
          sessionStorage.removeItem('pendingAssociateName');
          sessionStorage.removeItem('pendingAssociateAction');
        }
      }
      
      sessionStorage.removeItem('returnTo');
    }
  }, [clients, associates, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLawOfficerChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      lawOfficer: {
        ...prev.lawOfficer,
        [name]: value
      }
    }));
  };

  const handleAlternateLawOfficerChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      alternateLawOfficer: {
        ...prev.alternateLawOfficer,
        [name]: value
      }
    }));
  };

  // ===== CLIENT HANDLERS =====
  const handleClientSelect = (selected) => {
    if (selected) {
      const client = clients.find(c => {
        const optionText = `${c.name} (${c.email || c.phone || 'No contact'})`;
        return optionText === selected;
      });
      if (client) {
        setFormData(prev => ({
          ...prev,
          clientId: client._id || client.id,
          clientName: client.name,
          plaintiff: prev.plaintiff || client.name,
        }));
        toast.success(`Client "${client.name}" selected`);
      } else {
        setFormData(prev => ({
          ...prev,
          clientName: selected,
        }));
      }
    }
  };

  // ===== ASSOCIATE HANDLERS =====
  const handleAssociateSelect = (selected) => {
    if (selected) {
      const associate = associates.find(a => {
        const optionText = `${a.name} (${a.email})`;
        return optionText === selected;
      });
      if (associate) {
        setFormData(prev => ({
          ...prev,
          assignedTo: associate.email,
          assignedToEmail: associate.email,
          assignedToName: associate.name,
          assignedToId: associate._id || associate.id,
        }));
        toast.success(`Associate "${associate.name}" assigned`);
      }
    }
  };

  // ===== ATTACHMENT HANDLERS =====
  const handleFileSelect = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      const fileNames = {
        summon: 'Copy of summon/Notices/Request to defend',
        plaint: 'Copy of plaint / petition',
        departmental: 'Relevant Departmental Record',
        other: file.name
      };
      
      const nameKey = {
        summon: 'copyOfSummonName',
        plaint: 'copyOfPlaintName',
        departmental: 'relevantDepartmentalRecordName'
      };
      
      const fileKey = {
        summon: 'copyOfSummon',
        plaint: 'copyOfPlaint',
        departmental: 'relevantDepartmentalRecord'
      };
      
      setFormData(prev => ({
        ...prev,
        [fileKey[type]]: file,
        [nameKey[type]]: file.name
      }));
      
      toast.success(`${fileNames[type] || file.name} uploaded!`);
    }
    e.target.value = '';
  };

  // ===== WRITTEN STATEMENT HANDLERS =====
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
      files.forEach((file, index) => {
        const statementData = {
          id: generateId() + index,
          title: file.name.replace(/\.[^/.]+$/, ""),
          content: '',
          file: file,
          fileName: file.name,
          fileSize: file.size,
          createdAt: new Date().toISOString(),
        };
        
        setFormData(prev => ({
          ...prev,
          writtenStatements: [...prev.writtenStatements, statementData]
        }));
      });
      
      toast.success(`${files.length} statement file(s) uploaded!`);
    }
    e.target.value = '';
  };

  const handleSaveStatement = () => {
    if (!statementTitle.trim()) {
      toast.error('Please enter a title for the statement');
      return;
    }

    if (!statementContent.trim() && !statementFile) {
      toast.error('Please enter content or select a file');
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
        writtenStatements: prev.writtenStatements.map(s => 
          s.id === editingStatementId ? statementData : s
        )
      }));
      toast.success('Statement updated successfully!');
    } else {
      setFormData(prev => ({
        ...prev,
        writtenStatements: [...prev.writtenStatements, statementData]
      }));
      toast.success('Statement added successfully!');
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

  // ===== STATEMENT VIEW/DOWNLOAD/PRINT =====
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
                body { 
                  font-family: Arial, sans-serif; 
                  padding: 40px; 
                  line-height: 1.8; 
                  max-width: 800px; 
                  margin: 0 auto; 
                }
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
                body { 
                  font-family: Arial, sans-serif; 
                  padding: 40px; 
                  line-height: 1.8; 
                  max-width: 800px; 
                  margin: 0 auto; 
                }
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

  // ============================================
  // REDIRECT HANDLERS
  // ============================================
  const handleGoToClients = () => {
    sessionStorage.setItem('addCaseFormData', JSON.stringify(formData));
    sessionStorage.setItem('returnTo', 'add-case');
    sessionStorage.setItem('pendingClientAction', 'add');
    onClose?.();
    navigate('/clients');
  };

  const handleGoToAssociates = () => {
    sessionStorage.setItem('addCaseFormData', JSON.stringify(formData));
    sessionStorage.setItem('returnTo', 'add-case');
    sessionStorage.setItem('pendingAssociateAction', 'add');
    onClose?.();
    navigate('/associates');
  };

  // ===== RESTORE FORM DATA ON REOPEN =====
  useEffect(() => {
    if (isOpen) {
      const savedFormData = sessionStorage.getItem('addCaseFormData');
      if (savedFormData) {
        try {
          const parsed = JSON.parse(savedFormData);
          setFormData(prev => ({ ...prev, ...parsed }));
          sessionStorage.removeItem('addCaseFormData');
        } catch (e) {
          console.error('Error restoring form data:', e);
        }
      }
    }
  }, [isOpen]);

  // ===== SUBMIT =====
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.division) {
      toast.error('Please enter Division');
      return;
    }
    if (!formData.district) {
      toast.error('Please enter District');
      return;
    }
    if (!formData.caseNumber) {
      toast.error('Please enter Case Number');
      return;
    }
    if (!formData.titleOfCase) {
      toast.error('Please enter Title of the Case');
      return;
    }
    if (!formData.plaintiff) {
      toast.error('Please enter Plaintiff');
      return;
    }
    if (!formData.defendant) {
      toast.error('Please enter Defendant');
      return;
    }
    if (!formData.nameOfCourt) {
      toast.error('Please enter Name of the Court');
      return;
    }
    if (!formData.natureOfCase) {
      toast.error('Please enter Nature of the Case');
      return;
    }
    if (!formData.nextDateOfHearing) {
      toast.error('Please select Next Date of Hearing');
      return;
    }
    if (!formData.assignedTo) {
      toast.error('Please assign this case to an associate');
      return;
    }

    setLoading(true);
    
    try {
      const formDataToSend = new FormData();
      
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
      formDataToSend.append('caseType', 'Civil');
      formDataToSend.append('priority', 'Medium');
      formDataToSend.append('party', 'N/A');
      formDataToSend.append('amount', 'N/A');
      formDataToSend.append('judge', 'N/A');
      
      formDataToSend.append('assignedTo', formData.assignedTo);
      formDataToSend.append('assignedToEmail', formData.assignedToEmail);
      formDataToSend.append('assignedToName', formData.assignedToName);
      formDataToSend.append('assignedToId', formData.assignedToId);
      
      if (formData.clientId) {
        formDataToSend.append('clientId', formData.clientId);
      }
      
      formDataToSend.append('hearings', '0');
      formDataToSend.append('date', new Date().toISOString().split('T')[0]);
      
      formDataToSend.append('lawOfficer', JSON.stringify(formData.lawOfficer));
      formDataToSend.append('alternateLawOfficer', JSON.stringify(formData.alternateLawOfficer));
      
      const statementsData = formData.writtenStatements.map(s => ({
        title: s.title,
        content: s.content || '',
        fileName: s.fileName || '',
        fileSize: s.fileSize || 0,
        createdAt: s.createdAt,
      }));
      formDataToSend.append('writtenStatements', JSON.stringify(statementsData));
      
      formDataToSend.append('copyOfSummon', formData.copyOfSummonName || '');
      formDataToSend.append('copyOfPlaint', formData.copyOfPlaintName || '');
      formDataToSend.append('relevantDepartmentalRecord', formData.relevantDepartmentalRecordName || '');
      
      formDataToSend.append('attachments', JSON.stringify({
        copyOfSummon: formData.copyOfSummonName || '',
        copyOfPlaint: formData.copyOfPlaintName || '',
        relevantDepartmentalRecord: formData.relevantDepartmentalRecordName || '',
      }));
      
      if (formData.copyOfSummon) {
        formDataToSend.append('summonFile', formData.copyOfSummon);
      }
      if (formData.copyOfPlaint) {
        formDataToSend.append('plaintFile', formData.copyOfPlaint);
      }
      if (formData.relevantDepartmentalRecord) {
        formDataToSend.append('departmentalFile', formData.relevantDepartmentalRecord);
      }
      
      formData.writtenStatements.forEach((s, index) => {
        if (s.file) {
          formDataToSend.append(`statementFile_${index}`, s.file);
        }
      });

      const result = await onAdd(formDataToSend);
      
      if (result && result.success) {
        toast.success('Case added successfully!');
        sessionStorage.removeItem('addCaseFormData');
        sessionStorage.removeItem('returnTo');
        resetForm();
        onClose();
        if (window.__handleRefresh) {
          setTimeout(() => window.__handleRefresh(), 300);
        }
      } else {
        toast.error(result?.error || 'Failed to add case');
      }
    } catch (error) {
      console.error('❌ Add case error:', error);
      
      if (error.message && error.message.includes('E11000 duplicate key error')) {
        const newCaseNumber = generateUniqueCaseNumber();
        toast.error(`Case number "${formData.caseNumber}" already exists. Please use a different case number.`);
        setFormData(prev => ({ ...prev, caseNumber: newCaseNumber }));
      } else {
        toast.error(error.message || 'Failed to add case');
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      division: '',
      district: '',
      caseNumber: '',
      titleOfCase: '',
      plaintiff: '',
      defendant: '',
      nameOfCourt: '',
      natureOfCase: '',
      nextDateOfHearing: '',
      assignedTo: '',
      assignedToEmail: '',
      assignedToName: '',
      assignedToId: '',
      clientId: '',
      clientName: '',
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
    setShowStatementEditor(false);
    setEditingStatementId(null);
    setStatementTitle('');
    setStatementContent('');
    setStatementFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (statementFileInputRef.current) {
      statementFileInputRef.current.value = '';
    }
    sessionStorage.removeItem('addCaseFormData');
    sessionStorage.removeItem('returnTo');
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

  const divisionOptions = [
    'Lahore',
    'Gujranwala',
    'Rawalpindi',
    'Multan',
    'Faisalabad',
    'Sahiwal',
    'Sargodha',
    'Bahawalpur',
    'Dera Ghazi Khan'
  ];

  const districtOptions = [
    'Lahore',
    'Sheikhupura',
    'Kasur',
    'Nankana Sahib',
    'Gujranwala',
    'Sialkot',
    'Gujrat',
    'Mandi Bahauddin',
    'Hafizabad',
    'Rawalpindi',
    'Attock',
    'Jhelum',
    'Chakwal',
    'Multan',
    'Khanewal',
    'Vehari',
    'Lodhran',
    'Faisalabad',
    'Toba Tek Singh',
    'Jhang',
    'Chiniot',
    'Sahiwal',
    'Okara',
    'Pakpattan',
    'Sargodha',
    'Khushab',
    'Bhakkar',
    'Mianwali'
  ];

  const courtOptions = [
    'Civil Judge 1st Class',
    'Civil Judge 2nd Class',
    'Civil Judge 3rd Class',
    'Additional District Judge',
    'District Judge',
    'Session Judge',
    'High Court',
    'Supreme Court',
    'Family Court',
    'Labour Court'
  ];

  const natureOfCaseOptions = [
    'Suit for declaration',
    'Suit for recovery',
    'Suit for possession',
    'Suit for injunction',
    'Suit for damages',
    'Criminal case',
    'Civil appeal',
    'Constitutional petition',
    'Writ petition',
    'Family case',
    'Labour dispute'
  ];

  const titleOfCaseOptions = [
    'Plaintiff(s)',
    'Defendant(s)',
    'Appellant(s)',
    'Respondent(s)',
    'Petitioner(s)'
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#1B262C]/75 backdrop-blur-sm flex items-center justify-center overflow-y-auto p-4 sm:p-6">
      <div className="w-full max-w-4xl my-auto">
        <div className="bg-white rounded-2xl shadow-2xl border border-[#3282B8]/20 overflow-hidden animate-in zoom-in duration-200 flex flex-col max-h-[90vh]">
          
          {/* ===== HEADER ===== */}
          <div className="relative bg-gradient-to-r from-[#0F4C75] to-[#3282B8] px-6 py-5 flex-shrink-0">
            <div className="absolute inset-0 bg-white/5 pointer-events-none"></div>
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center shadow-lg border border-white/20">
                  <GiScales className="text-2xl text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">Add New Case</h2>
                  <p className="text-white/80 text-xs font-medium">Fill in the case details below to create a new entry</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sessionStorage.removeItem('addCaseFormData');
                  sessionStorage.removeItem('returnTo');
                  onClose();
                }}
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
                  options={divisionOptions}
                  value={formData.division}
                  onChange={(val) => setFormData(prev => ({ ...prev, division: val }))}
                  placeholder="Select or type division"
                  required
                />
                <Combobox
                  label="District"
                  options={districtOptions}
                  value={formData.district}
                  onChange={(val) => setFormData(prev => ({ ...prev, district: val }))}
                  placeholder="Select or type district"
                  required
                />
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                    Case Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="caseNumber"
                      value={formData.caseNumber}
                      onChange={handleChange}
                      placeholder="e.g. 2026-CV-0142"
                      className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] placeholder-[#9CA3AF] text-sm shadow-sm"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, caseNumber: generateUniqueCaseNumber() }))}
                      className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 bg-[#3282B8]/10 hover:bg-[#3282B8]/20 text-[#0F4C75] text-xs font-semibold rounded-md transition-colors"
                    >
                      Auto
                    </button>
                  </div>
                </div>
                <Combobox
                  label="Title of Case"
                  options={titleOfCaseOptions}
                  value={formData.titleOfCase}
                  onChange={(val) => setFormData(prev => ({ ...prev, titleOfCase: val }))}
                  placeholder="Select or type case title role"
                  required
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
                  options={courtOptions}
                  value={formData.nameOfCourt}
                  onChange={(val) => setFormData(prev => ({ ...prev, nameOfCourt: val }))}
                  placeholder="Select or type court name"
                  required
                />
                <Combobox
                  label="Nature of Case"
                  options={natureOfCaseOptions}
                  value={formData.natureOfCase}
                  onChange={(val) => setFormData(prev => ({ ...prev, natureOfCase: val }))}
                  placeholder="Select or type case nature"
                  required
                />
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                    Next Date of Hearing <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="nextDateOfHearing"
                    value={formData.nextDateOfHearing}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border-2 border-[#BBE1FA] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3282B8] focus:border-transparent transition-all duration-200 bg-white text-[#1B262C] text-sm shadow-sm"
                    required
                  />
                </div>
              </div>
            </SectionCard>

            {/* SECTION 2: ASSIGNMENT & CLIENT MAPPING */}
            <SectionCard title="Assignment & Client Linkage" icon={FaUsers}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider">
                      Client Profile
                    </label>
                    <button
                      type="button"
                      onClick={handleGoToClients}
                      className="text-xs font-medium text-[#3282B8] hover:text-[#0F4C75] flex items-center gap-1 transition-colors"
                    >
                      <FaUserPlus className="text-xs" /> New Client
                    </button>
                  </div>
                  <Combobox
                    options={clientOptions}
                    value={formData.clientName ? (clientOptions.find(o => o.startsWith(formData.clientName)) || formData.clientName) : ''}
                    onChange={handleClientSelect}
                    placeholder="Search or select existing client"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider">
                      Assigned Associate <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleGoToAssociates}
                      className="text-xs font-medium text-[#3282B8] hover:text-[#0F4C75] flex items-center gap-1 transition-colors"
                    >
                      <FaUserTie className="text-xs" /> Add Associate
                    </button>
                  </div>
                  <Combobox
                    options={associateOptions}
                    value={formData.assignedToName ? `${formData.assignedToName} (${formData.assignedToEmail})` : ''}
                    onChange={handleAssociateSelect}
                    placeholder="Search or select associate"
                    required
                  />
                </div>
              </div>
            </SectionCard>

            {/* SECTION 3: LAW OFFICERS */}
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
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">Office Address</label>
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
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">Official Tel Number</label>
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
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">Cell Number</label>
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

            {/* SECTION 4: ALTERNATE LAW OFFICERS */}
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
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">Office Address</label>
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
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">Official Tel Number</label>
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
                    <label className="block text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">Cell Number</label>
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

            {/* SECTION 5: WRITTEN STATEMENTS */}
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

                {/* STATEMENT MODAL / EDITOR */}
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

                {/* STATEMENT LIST DISPLAY */}
                {formData.writtenStatements.length > 0 ? (
                  <div className="space-y-2">
                    {formData.writtenStatements.map((stmt) => (
                      <div
                        key={stmt.id}
                        className="p-3 border border-[#BBE1FA]/60 rounded-xl bg-white flex items-center justify-between shadow-sm hover:border-[#3282B8]/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          {getFileIcon(stmt.fileName || 'file.txt')}
                          <div className="truncate">
                            <p className="text-xs font-semibold text-[#1B262C] truncate">{stmt.title}</p>
                            <p className="text-[10px] text-[#6B7280]">
                              {stmt.fileName ? `File: ${stmt.fileName}` : 'Text document'} • {new Date(stmt.createdAt).toLocaleDateString()}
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
                    No written statements attached yet.
                  </p>
                )}
              </div>
            </SectionCard>

            {/* SECTION 6: DOCUMENT ATTACHMENTS */}
            <SectionCard title="Key Case Documents & Evidentiary Records" icon={FaPaperclip}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* SUMMON ATTACHMENT */}
                <div className="p-3 border border-[#BBE1FA]/60 rounded-xl bg-white space-y-2">
                  <label className="block text-xs font-semibold text-[#0F4C75]">
                    Copy of Summon / Notice
                  </label>
                  <label className="w-full flex flex-col items-center justify-center p-3 border-2 border-dashed border-[#BBE1FA] hover:border-[#3282B8] rounded-xl cursor-pointer bg-[#3282B8]/5 transition-colors">
                    <FaUpload className="text-[#3282B8] text-sm mb-1" />
                    <span className="text-[11px] text-[#6B7280] text-center font-medium">
                      {formData.copyOfSummonName ? formData.copyOfSummonName : 'Choose or drop file'}
                    </span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => handleFileSelect(e, 'summon')}
                    />
                  </label>
                </div>

                {/* PLAINT ATTACHMENT */}
                <div className="p-3 border border-[#BBE1FA]/60 rounded-xl bg-white space-y-2">
                  <label className="block text-xs font-semibold text-[#0F4C75]">
                    Copy of Plaint / Petition
                  </label>
                  <label className="w-full flex flex-col items-center justify-center p-3 border-2 border-dashed border-[#BBE1FA] hover:border-[#3282B8] rounded-xl cursor-pointer bg-[#3282B8]/5 transition-colors">
                    <FaUpload className="text-[#3282B8] text-sm mb-1" />
                    <span className="text-[11px] text-[#6B7280] text-center font-medium">
                      {formData.copyOfPlaintName ? formData.copyOfPlaintName : 'Choose or drop file'}
                    </span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => handleFileSelect(e, 'plaint')}
                    />
                  </label>
                </div>

                {/* DEPARTMENTAL RECORD */}
                <div className="p-3 border border-[#BBE1FA]/60 rounded-xl bg-white space-y-2">
                  <label className="block text-xs font-semibold text-[#0F4C75]">
                    Departmental Record
                  </label>
                  <label className="w-full flex flex-col items-center justify-center p-3 border-2 border-dashed border-[#BBE1FA] hover:border-[#3282B8] rounded-xl cursor-pointer bg-[#3282B8]/5 transition-colors">
                    <FaUpload className="text-[#3282B8] text-sm mb-1" />
                    <span className="text-[11px] text-[#6B7280] text-center font-medium">
                      {formData.relevantDepartmentalRecordName ? formData.relevantDepartmentalRecordName : 'Choose or drop file'}
                    </span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => handleFileSelect(e, 'departmental')}
                    />
                  </label>
                </div>

              </div>
            </SectionCard>

            {/* ===== FOOTER ACTIONS ===== */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#BBE1FA]/40">
              <button
                type="button"
                onClick={() => {
                  sessionStorage.removeItem('addCaseFormData');
                  sessionStorage.removeItem('returnTo');
                  onClose();
                }}
                className="px-5 py-2.5 rounded-xl border border-[#6B7280]/30 text-[#6B7280] text-xs font-semibold hover:bg-gray-100 transition-colors"
                disabled={loading}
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
                    <FaSpinner className="animate-spin text-sm" /> Saving...
                  </>
                ) : (
                  <>
                    <FaSave className="text-sm" /> Create Case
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

export default AddCaseModal;