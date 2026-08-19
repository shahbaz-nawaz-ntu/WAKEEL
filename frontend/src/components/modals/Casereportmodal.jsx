// src/components/modals/CaseReportModal.jsx
import React, { useRef, useState, useEffect } from 'react';
import { 
  FaTimes, 
  FaDownload, 
  FaPlusCircle, 
  FaFilePdf, 
  FaFileWord, 
  FaChevronDown, 
  FaSpinner,
  FaPrint,
  FaShare,
  FaCheckSquare,
  FaRegSquare
} from 'react-icons/fa';
import { GiScales } from 'react-icons/gi';
import toast from 'react-hot-toast';

// ============================================
// Field helpers - ONLY 6 FIELDS
// ============================================
const getCourtName = (c) => c?.nameOfCourt || c?.courtDetails?.courtName || c?.courtName || 'N/A';
const getNatureOfCase = (c) => c?.natureOfCase || c?.caseType || c?.natureOfSuit || 'N/A';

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

const getNextHearingDate = (c) => {
  const date = c?.nextDateOfHearing || c?.nextHearing || c?.nexthearing || c?.courtDetails?.nextDate;
  return formatDateLong(date);
};

const CaseReportModal = ({ isOpen, onClose, caseData, onAddHearing }) => {
  // ✅ ALL HOOKS MUST BE CALLED BEFORE ANY CONDITIONAL RETURNS
  const reportRef = useRef(null);
  const [showDownloadOptions, setShowDownloadOptions] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // ✅ useEffect - Called unconditionally
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (showDownloadOptions && !e.target.closest('.download-dropdown-container')) {
        setShowDownloadOptions(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showDownloadOptions]);

  // ✅ Conditional return AFTER all hooks
  if (!isOpen || !caseData) return null;

  const generatedOn = new Date().toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  // Get all cases - if caseData has _isAllCases flag, show all cases
  const allCases = caseData._isAllCases ? caseData.allCases : [caseData];

  // ============================================
  // GENERATE REPORT CONTENT
  // ============================================
  const generateReportContent = () => {
    if (!reportRef.current) return null;
    return reportRef.current.innerHTML;
  };

  // ============================================
  // GENERATE FULL HTML REPORT
  // ============================================
  const generateFullHTML = () => {
    const content = generateReportContent();
    if (!content) return null;

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Case Report</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Arial, sans-serif;
      background: #ffffff;
      color: #000000;
      padding: 40px;
      max-width: 210mm;
      margin: 0 auto;
      line-height: 1.6;
    }
    .report-header {
      text-align: center;
      border-bottom: 2px solid #000000;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .report-header h1 {
      font-size: 28px;
      color: #000000;
      margin: 0;
      font-weight: 700;
    }
    .report-header .subtitle {
      font-size: 13px;
      color: #555555;
      margin-top: 4px;
      letter-spacing: 2px;
      text-transform: uppercase;
    }
    .report-header .generated-date {
      font-size: 13px;
      color: #555555;
      margin-top: 8px;
    }
    
    .section-title {
      font-size: 16px;
      font-weight: 700;
      color: #000000;
      border-bottom: 2px solid #000000;
      padding-bottom: 8px;
      margin-bottom: 16px;
      margin-top: 24px;
      text-transform: uppercase;
    }
    
    .report-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      margin-bottom: 16px;
    }
    .report-table th {
      text-align: left;
      padding: 10px 8px;
      border-bottom: 2px solid #000000;
      font-weight: 700;
      color: #000000;
      text-transform: uppercase;
      font-size: 11px;
      letter-spacing: 0.5px;
    }
    .report-table td {
      padding: 10px 8px;
      border-bottom: 1px solid #dddddd;
      color: #000000;
      vertical-align: top;
    }
    .report-table tr:last-child td {
      border-bottom: none;
    }
    .report-table .check-mark {
      color: #000000;
      font-weight: 700;
    }
    
    .empty-box {
      display: inline-block;
      width: 80px;
      height: 24px;
      border: 1px solid #999999;
      background: #ffffff;
    }
    
    @media print {
      body { padding: 20px; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  ${content}
</body>
</html>
    `;
  };

  // ============================================
  // ✅ DOWNLOAD AS PDF (.pdf) - Using Print
  // ============================================
  const downloadAsPDF = async () => {
    setIsDownloading(true);
    
    try {
      const content = generateFullHTML();
      if (!content) {
        toast.error('Report content not available');
        setIsDownloading(false);
        return;
      }

      const printWindow = window.open('', '_blank', 'width=900,height=700');
      if (!printWindow) {
        toast.error('Please allow popups to print');
        setIsDownloading(false);
        return;
      }

      printWindow.document.write(content);
      printWindow.document.close();

      setTimeout(() => {
        try {
          printWindow.focus();
          printWindow.print();
          setIsDownloading(false);
          setShowDownloadOptions(false);
          toast.success('✅ PDF saved successfully!');
          setTimeout(() => printWindow.close(), 1000);
        } catch (err) {
          console.error('Print error:', err);
          setIsDownloading(false);
          toast.error('Please allow popups and try again');
        }
      }, 500);

    } catch (error) {
      console.error('PDF download error:', error);
      toast.error('Failed to generate PDF');
      setIsDownloading(false);
    }
  };

  // ============================================
  // ✅ DOWNLOAD AS WORD (.docx) - Using Blob
  // ============================================
  const downloadAsWord = () => {
    setIsDownloading(true);
    
    try {
      const content = generateReportContent();
      if (!content) {
        toast.error('Report content not available');
        setIsDownloading(false);
        return;
      }

      const wordContent = `
<html xmlns:o='urn:schemas-microsoft-com:office:office' 
      xmlns:w='urn:schemas-microsoft-com:office:word' 
      xmlns='http://www.w3.org/TR/REC-html40'>
<head>
  <meta charset="UTF-8">
  <title>Case Report</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    body { 
      font-family: 'Segoe UI', Arial, sans-serif;
      font-size: 12pt;
      margin: 40px;
      line-height: 1.6;
      color: #000000;
    }
    .report-header {
      text-align: center;
      border-bottom: 2px solid #000000;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .report-header h1 {
      font-size: 28pt;
      color: #000000;
      margin: 0;
      font-weight: 700;
    }
    .report-header .subtitle {
      font-size: 13pt;
      color: #555555;
      margin-top: 4px;
      letter-spacing: 2px;
      text-transform: uppercase;
    }
    .report-header .generated-date {
      font-size: 13pt;
      color: #555555;
      margin-top: 8px;
    }
    
    .section-title {
      font-size: 16pt;
      font-weight: 700;
      color: #000000;
      border-bottom: 2px solid #000000;
      padding-bottom: 8px;
      margin-bottom: 16px;
      margin-top: 24px;
      text-transform: uppercase;
    }
    
    .report-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12pt;
      margin-bottom: 16px;
    }
    .report-table th {
      text-align: left;
      padding: 10px 8px;
      border-bottom: 2px solid #000000;
      font-weight: 700;
      color: #000000;
      text-transform: uppercase;
      font-size: 11pt;
    }
    .report-table td {
      padding: 10px 8px;
      border-bottom: 1px solid #dddddd;
      color: #000000;
      vertical-align: top;
    }
    .report-table tr:last-child td {
      border-bottom: none;
    }
    .report-table .check-mark {
      color: #000000;
      font-weight: 700;
    }
    
    .empty-box {
      display: inline-block;
      width: 80pt;
      height: 24pt;
      border: 1px solid #999999;
      background: #ffffff;
    }
  </style>
</head>
<body>
  ${content}
</body>
</html>
      `;

      const blob = new Blob([wordContent], { 
        type: 'application/msword;charset=utf-8' 
      });
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Case_Report_${new Date().toISOString().split('T')[0]}.doc`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);
      
      toast.success('✅ Word document downloaded!');
      setShowDownloadOptions(false);
      setIsDownloading(false);
    } catch (error) {
      console.error('Word download error:', error);
      toast.error('Failed to generate Word document');
      setIsDownloading(false);
    }
  };

  // ============================================
  // PRINT REPORT
  // ============================================
  const handlePrint = () => {
    const content = generateFullHTML();
    if (!content) {
      toast.error('Report content not available');
      return;
    }

    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      toast.error('Please allow popups to print');
      return;
    }

    printWindow.document.write(content);
    printWindow.document.close();

    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
      setTimeout(() => printWindow.close(), 1000);
    }, 500);
  };

  // ============================================
  // SHARE REPORT
  // ============================================
  const handleShare = () => {
    let text = `📋 Case Report\n\n`;
    allCases.forEach((c, index) => {
      text += `${index + 1}. Case: ${c.caseNumber || 'N/A'}\n`;
      text += `   Title: ${c.caseTitle || c.title || 'N/A'}\n`;
      text += `   Plaintiff VS Defendant: ${c.plaintiff || 'N/A'} VS ${c.defendant || 'N/A'}\n`;
      text += `   Court: ${getCourtName(c)}\n`;
      text += `   Nature: ${getNatureOfCase(c)}\n`;
      text += `   Hearing: ${getNextHearingDate(c)}\n\n`;
    });
    text += `Generated by JurisFlow · ${generatedOn}`;
    
    if (navigator.share) {
      navigator.share({
        title: `Case Report`,
        text: text,
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(text).then(() => {
        toast.success('📋 Report copied to clipboard!');
      }).catch(() => {
        toast.info('Share this report via email or message');
      });
    }
  };

  // ============================================
  // TOGGLE DOWNLOAD OPTIONS
  // ============================================
  const toggleDownloadOptions = () => {
    setShowDownloadOptions(!showDownloadOptions);
  };

  // ============================================
  // DOWNLOAD OPTIONS - ONLY PDF & WORD
  // ============================================
  const downloadOptions = [
    { 
      id: 'pdf', 
      label: 'PDF Document', 
      icon: FaFilePdf, 
      color: 'text-red-500',
      bg: 'hover:bg-red-50',
      action: downloadAsPDF,
      description: 'Save as PDF (.pdf)'
    },
    { 
      id: 'word', 
      label: 'Word Document', 
      icon: FaFileWord, 
      color: 'text-blue-500',
      bg: 'hover:bg-blue-50',
      action: downloadAsWord,
      description: 'Microsoft Word (.doc)'
    }
  ];

  return (
    <React.Fragment>
      <div className="report-overlay no-print" onClick={onClose} />

      <div className="report-viewport no-print">
        <div className="report-toolbar">
          <div className="report-toolbar-left">
            <div className="report-toolbar-icon">
              <GiScales />
            </div>
            <div>
              <p className="report-toolbar-title">Case Report</p>
              <p className="report-toolbar-sub">{allCases.length} case{allCases.length > 1 ? 's' : ''}</p>
            </div>
          </div>
          <div className="report-toolbar-actions">
            {onAddHearing && allCases.length === 1 && (
              <button className="report-btn report-btn-primary" onClick={() => onAddHearing(caseData)}>
                <FaPlusCircle /> Add Hearing
              </button>
            )}
            
            <button className="report-btn report-btn-primary" onClick={handlePrint}>
              <FaPrint /> Print
            </button>
            
            <button className="report-btn report-btn-primary" onClick={handleShare}>
              <FaShare /> Share
            </button>
            
            <div className="download-dropdown-container relative">
              <button 
                className="report-btn report-btn-primary flex items-center gap-2" 
                onClick={toggleDownloadOptions}
                disabled={isDownloading}
              >
                {isDownloading ? (
                  <FaSpinner className="animate-spin" />
                ) : (
                  <FaDownload />
                )}
                {isDownloading ? 'Generating...' : 'Download'} 
                <FaChevronDown className={`text-xs transition-transform duration-200 ${showDownloadOptions ? 'rotate-180' : ''}`} />
              </button>
              
              {showDownloadOptions && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl py-2 z-50 border border-gray-300 overflow-hidden">
                  {downloadOptions.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => {
                        setShowDownloadOptions(false);
                        option.action();
                      }}
                      disabled={isDownloading}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 ${option.bg} transition-all duration-200 border-b border-gray-100 last:border-0 disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
                        <option.icon className={`text-lg ${option.color}`} />
                      </div>
                      <div className="flex-1 text-left">
                        <div className="font-medium">{option.label}</div>
                        <div className="text-xs text-gray-500">{option.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            <button className="report-btn report-btn-close" onClick={onClose}>
              <FaTimes /> Close
            </button>
          </div>
        </div>

        <div className="report-page-wrap">
          <div id="case-report-a4" className="report-page" ref={reportRef}>

            {/* Header - Black and white only */}
            <div className="report-header">
              <h1>#JurisFlow</h1>
              <div className="subtitle">LEGAL CASE MANAGEMENT SYSTEM</div>
              <div className="generated-date">Generated: {generatedOn}</div>
            </div>

            {/* Case Information - Table format matching the image */}
            <div className="section-title">CASE DETAIL REPORT</div>
            
            <table className="report-table">
              <thead>
                <tr>
                  <th>Case No.</th>
                  <th>Title of Case</th>
                  <th>Plaintiff VS Defendant</th>
                  <th>Court Name</th>
                  <th>Nature of Case</th>
                  <th>Next Hearing</th>
                </tr>
              </thead>
              <tbody>
                {allCases.map((c, index) => (
                  <tr key={index}>
                    <td>#{c.caseNumber || 'N/A'}</td>
                    <td>{c.caseTitle || c.title || 'N/A'}</td>
                    <td>
                      <span className="check-mark">☑</span> {c.plaintiff || 'N/A'} VS {c.defendant || 'N/A'}
                    </td>
                    <td>
                      <span className="check-mark">☑</span> {getCourtName(c)}
                    </td>
                    <td>{getNatureOfCase(c)}</td>
                    <td>
                      <div className="empty-box"></div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* FOOTER REMOVED - Nothing below the table */}
          </div>
        </div>
      </div>

      <style>{`
        .report-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          z-index: 300;
        }
        .report-viewport {
          position: fixed;
          inset: 0;
          z-index: 301;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 10px;
        }
        .report-toolbar {
          position: sticky;
          top: 0;
          z-index: 5;
          width: 100%;
          max-width: 1100px;
          margin: 0 auto 10px;
          background: #1B262C;
          border: 1px solid #3282B8;
          border-radius: 12px;
          padding: 10px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 8px 24px rgba(0,0,0,0.4);
          flex-wrap: wrap;
          gap: 8px;
        }
        .report-toolbar-left {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #fff;
        }
        .report-toolbar-icon {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: rgba(255,255,255,0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          color: #3282B8;
        }
        .report-toolbar-title { font-size: 14px; font-weight: 700; margin: 0; color: #fff; }
        .report-toolbar-sub { font-size: 11px; margin: 0; color: rgba(255,255,255,0.6); }
        .report-toolbar-actions { display: flex; gap: 6px; flex-wrap: wrap; }
        .report-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 500;
          padding: 6px 12px;
          border-radius: 8px;
          background: rgba(255,255,255,0.1);
          color: #fff;
          border: none;
          cursor: pointer;
          transition: background 0.15s ease;
        }
        .report-btn:hover { background: rgba(255,255,255,0.2); }
        .report-btn-primary { background: #3282B8; color: #fff; }
        .report-btn-primary:hover { background: #0F4C75; }
        .report-btn-close { background: rgba(255,0,0,0.2); }
        .report-btn-close:hover { background: rgba(255,0,0,0.3); }

        .download-dropdown-container {
          position: relative;
        }
        .download-dropdown-container .absolute {
          animation: slideDown 0.2s ease-out;
        }
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .report-page-wrap {
          padding: 10px 0 40px;
          display: flex;
          justify-content: center;
          width: 100%;
        }
        .report-page {
          width: 210mm;
          min-height: 297mm;
          background: #ffffff;
          color: #000000;
          font-family: 'Segoe UI', Arial, sans-serif;
          padding: 18mm 16mm;
          box-shadow: 0 10px 40px rgba(0,0,0,0.3);
          box-sizing: border-box;
        }

        .report-header {
          text-align: center;
          border-bottom: 2px solid #000000;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .report-header h1 {
          font-size: 28px;
          color: #000000;
          margin: 0;
          font-weight: 700;
        }
        .report-header .subtitle {
          font-size: 13px;
          color: #555555;
          margin-top: 4px;
          letter-spacing: 2px;
          text-transform: uppercase;
        }
        .report-header .generated-date {
          font-size: 13px;
          color: #555555;
          margin-top: 8px;
        }
        
        .section-title {
          font-size: 16px;
          font-weight: 700;
          color: #000000;
          border-bottom: 2px solid #000000;
          padding-bottom: 8px;
          margin-bottom: 16px;
          margin-top: 24px;
          text-transform: uppercase;
        }
        
        .report-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
          margin-bottom: 16px;
        }
        .report-table th {
          text-align: left;
          padding: 10px 8px;
          border-bottom: 2px solid #000000;
          font-weight: 700;
          color: #000000;
          text-transform: uppercase;
          font-size: 11px;
          letter-spacing: 0.5px;
        }
        .report-table td {
          padding: 10px 8px;
          border-bottom: 1px solid #dddddd;
          color: #000000;
          vertical-align: top;
        }
        .report-table tr:last-child td {
          border-bottom: none;
        }
        .report-table .check-mark {
          color: #000000;
          font-weight: 700;
        }
        
        .empty-box {
          display: inline-block;
          width: 80px;
          height: 24px;
          border: 1px solid #999999;
          background: #ffffff;
        }

        @media print {
          .no-print, .report-overlay, .report-toolbar { display: none !important; }
          .report-viewport {
            position: static !important;
            overflow: visible !important;
            padding: 0 !important;
          }
          .report-page-wrap { padding: 0 !important; }
          .report-page {
            width: 210mm;
            min-height: 297mm;
            box-shadow: none !important;
            margin: 0;
            padding: 14mm 14mm;
          }
        }

        .report-viewport::-webkit-scrollbar {
          width: 6px;
        }
        .report-viewport::-webkit-scrollbar-track {
          background: rgba(255,255,255,0.05);
        }
        .report-viewport::-webkit-scrollbar-thumb {
          background: #3282B8;
          border-radius: 3px;
        }
      `}</style>
    </React.Fragment>
  );
};

export default CaseReportModal;