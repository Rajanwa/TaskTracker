// components/admin/ExportData.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { Download, FileText, Database, Calendar, User, FileDown, Filter, RefreshCw, X, ChevronDown } from 'lucide-react';
import { getAllMISEntries, getAllUsers } from '../../../utils/api';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';

// PDF Helper functions
const addFooter = (doc: jsPDF, pageWidth: number) => {
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text(`Page ${doc.getNumberOfPages()}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
};

// Text wrapping function for PDF
const wrapText = (text: string, maxWidth: number, doc: jsPDF, fontSize: number = 7): string[] => {
  if (!text || text === 'N/A') return [text || 'N/A'];
  
  doc.setFontSize(fontSize);
  const lines: string[] = [];
  const words = text.split(' ');
  let currentLine = words[0];

  for (let i = 1; i < words.length; i++) {
    const word = words[i];
    const testLine = currentLine + ' ' + word;
    const testWidth = doc.getTextWidth(testLine);
    
    if (testWidth < maxWidth) {
      currentLine = testLine;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }
  lines.push(currentLine);
  return lines;
};

// Create table with proper formatting
const createDataTable = (doc: jsPDF, headers: string[], rows: any[][], startY: number, pageWidth: number) => {
  const margin = 20;
  const availableWidth = pageWidth - 40;
  
  // Column widths matching your table structure
  const colWidths = [
    availableWidth * 0.15, // User Name
    availableWidth * 0.15, // Date
    availableWidth * 0.10, // Hours
    availableWidth * 0.30, // Services
    availableWidth * 0.20, // Clients
    availableWidth * 0.10  // Status
  ];
  
  let yPosition = startY;

  // Table header
  doc.setFillColor(59, 130, 246); // Blue header
  doc.rect(margin, yPosition, availableWidth, 8, 'F');
  
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  
  let xPosition = margin;
  headers.forEach((header, index) => {
    const headerLines = wrapText(header, colWidths[index] - 4, doc, 8);
    doc.text(headerLines[0], xPosition + 2, yPosition + 5);
    xPosition += colWidths[index];
  });
  
  yPosition += 8;

  // Table rows
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);

  rows.forEach((row, rowIndex) => {
    // Check if we need a new page
    if (yPosition > doc.internal.pageSize.getHeight() - 40) {
      addFooter(doc, pageWidth);
      doc.addPage();
      yPosition = 20;
      
      // Redraw header on new page
      doc.setFillColor(59, 130, 246);
      doc.rect(margin, yPosition, availableWidth, 8, 'F');
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      
      xPosition = margin;
      headers.forEach((header, index) => {
        const headerLines = wrapText(header, colWidths[index] - 4, doc, 8);
        doc.text(headerLines[0], xPosition + 2, yPosition + 5);
        xPosition += colWidths[index];
      });
      yPosition += 8;
      
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
    }

    // Alternate row background
    if (rowIndex % 2 === 0) {
      doc.setFillColor(249, 250, 251); // Light gray
      doc.rect(margin, yPosition, availableWidth, 8, 'F');
    }

    let maxLines = 1;
    const cellLines: string[][] = [];

    // Calculate text wrapping for all cells
    row.forEach((cell, cellIndex) => {
      const cellText = String(cell || 'N/A');
      const maxCellWidth = colWidths[cellIndex] - 4;
      const lines = wrapText(cellText, maxCellWidth, doc, 7);
      cellLines.push(lines);
      maxLines = Math.max(maxLines, lines.length);
    });

    // Adjust row height based on content
    const rowHeight = 8 + ((maxLines - 1) * 3);

    // Redraw background for adjusted row height
    if (rowIndex % 2 === 0) {
      doc.setFillColor(249, 250, 251);
      doc.rect(margin, yPosition, availableWidth, rowHeight, 'F');
    }

    // Draw cell content
    for (let lineIndex = 0; lineIndex < maxLines; lineIndex++) {
      xPosition = margin;
      
      row.forEach((cell, cellIndex) => {
        const lines = cellLines[cellIndex];
        const lineText = lines[lineIndex] || '';
        
        // Set text color based on status
        if (headers[cellIndex] === 'Status') {
          if (lineText === 'Empty') {
            doc.setTextColor(156, 163, 175); // Gray for empty
          } else {
            doc.setTextColor(22, 163, 74); // Green for data
          }
        } else {
          doc.setTextColor(0, 0, 0); // Black for other cells
        }
        
        doc.text(lineText, xPosition + 2, yPosition + 5 + (lineIndex * 3));
        xPosition += colWidths[cellIndex];
      });
    }

    // Reset text color
    doc.setTextColor(0, 0, 0);
    
    // Move yPosition based on the maximum number of lines in this row
    yPosition += rowHeight;
  });

  return yPosition + 10;
};

// Helper function to extract and clean client names
const getClientNames = (entry: any): string => {
  if (entry.clientNames && Array.isArray(entry.clientNames) && entry.clientNames.length > 0) {
    const clients = entry.clientNames
      .map((client: string) => {
        if (!client || client === 'Empty') return null;
        // Clean up client name
        return client
          .replace(/\s+/g, ' ')
          .replace(/\s*:\s*/g, ' - ')
          .replace(/\s*-\s*/g, ' - ')
          .trim();
      })
      .filter(Boolean);
    
    return clients.length > 0 ? clients.join(', ') : 'N/A';
  }
  
  // Fallback to service items if available
  if (entry.serviceItems && Array.isArray(entry.serviceItems) && entry.serviceItems.length > 0) {
    const clients = entry.serviceItems
      .map((service: any) => {
        if (service.client && service.client !== 'Empty') {
          return service.client
            .replace(/\s+/g, ' ')
            .replace(/\s*:\s*/g, ' - ')
            .replace(/\s*-\s*/g, ' - ')
            .trim();
        }
        return null;
      })
      .filter(Boolean);
    
    return clients.length > 0 ? clients.join(', ') : 'N/A';
  }
  
  // Extract client from service description as last resort
  if (entry.services) {
    const service = entry.services.replace(/\s+/g, ' ').trim();
    const dashIndex = service.indexOf(' - ');
    if (dashIndex > -1) {
      return service.substring(0, dashIndex).trim();
    }
  }
  
  return 'N/A';
};

// Helper function to extract individual client names for filtering
const extractClientNames = (entry: any): string[] => {
  const clientNamesSet = new Set<string>();
  
  // Extract from clientNames array
  if (entry.clientNames && Array.isArray(entry.clientNames)) {
    entry.clientNames.forEach((client: string) => {
      if (client && client !== 'Empty') {
        const cleanClient = client
          .replace(/\s+/g, ' ')
          .replace(/\s*:\s*/g, ' - ')
          .replace(/\s*-\s*/g, ' - ')
          .trim();
        if (cleanClient) clientNamesSet.add(cleanClient);
      }
    });
  }
  
  // Extract from service items
  if (entry.serviceItems && Array.isArray(entry.serviceItems)) {
    entry.serviceItems.forEach((service: any) => {
      if (service.client && service.client !== 'Empty') {
        const cleanClient = service.client
          .replace(/\s+/g, ' ')
          .replace(/\s*:\s*/g, ' - ')
          .replace(/\s*-\s*/g, ' - ')
          .trim();
        if (cleanClient) clientNamesSet.add(cleanClient);
      }
    });
  }
  
  // Extract from services field
  if (entry.services && entry.services !== 'Empty') {
    const service = entry.services.replace(/\s+/g, ' ').trim();
    const dashIndex = service.indexOf(' - ');
    if (dashIndex > -1) {
      const client = service.substring(0, dashIndex).trim();
      if (client) clientNamesSet.add(client);
    }
  }
  
  return Array.from(clientNamesSet);
};

// Helper function to get service description
const getServiceDescription = (entry: any): string => {
  if (entry.services && entry.services !== 'Empty') {
    return entry.services
      .replace(/\s+/g, ' ')
      .replace(/\s*:\s*/g, ' - ')
      .replace(/\s*-\s*/g, ' - ')
      .trim();
  }
  
  // Fallback to service items if available
  if (entry.serviceItems && Array.isArray(entry.serviceItems) && entry.serviceItems.length > 0) {
    const services = entry.serviceItems
      .map((service: any) => {
        if (service.service && service.service !== 'Empty') {
          return service.service
            .replace(/\s+/g, ' ')
            .replace(/\s*:\s*/g, ' - ')
            .replace(/\s*-\s*/g, ' - ')
            .trim();
        }
        return null;
      })
      .filter(Boolean);
    
    return services.length > 0 ? services.join(', ') : 'N/A';
  }
  
  return 'N/A';
};

// Format date to DD/MM/YYYY
const formatDate = (dateString: string): string => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  } catch (error) {
    return 'N/A';
  }
};

type ExportFormat = 'excel' | 'csv' | 'json' | 'pdf';
type DataScope = 'all' | 'filtered';

export const ExportData: React.FC = () => {
  const [misEntries, setMisEntries] = useState<any[]>([]);
  const [userRoleUsers, setUserRoleUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [clientSearch, setClientSearch] = useState('');
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  
  const [exportConfig, setExportConfig] = useState({
    format: 'pdf' as ExportFormat,
    scope: 'all' as DataScope,
    userName: '',
    startDate: '',
    endDate: '',
    includeEmpty: false,
    clientNames: [] as string[]
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [entries, usersData] = await Promise.all([
          getAllMISEntries(),
          getAllUsers()
        ]);
        
        setMisEntries(entries);
        
        const activeUserRoleUsers = usersData.filter(user => 
          user.status === 'active'
        );
        setUserRoleUsers(activeUserRoleUsers);
        
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Extract all unique client names from the data
  const allClientNames = useMemo(() => {
    const clientSet = new Set<string>();
    
    misEntries.forEach(entry => {
      const clients = extractClientNames(entry);
      clients.forEach(client => clientSet.add(client));
    });
    
    return Array.from(clientSet).sort((a, b) => a.localeCompare(b));
  }, [misEntries]);

  // Filter client names based on search input
  const filteredClientNames = useMemo(() => {
    if (!clientSearch.trim()) return allClientNames;
    const searchLower = clientSearch.toLowerCase();
    return allClientNames.filter(client => 
      client.toLowerCase().includes(searchLower)
    );
  }, [allClientNames, clientSearch]);

  const getFilteredData = () => {
    let filtered = [...misEntries];

    if (exportConfig.scope === 'filtered') {
      if (exportConfig.userName) {
        filtered = filtered.filter(entry => entry.userName === exportConfig.userName);
      }

      if (exportConfig.startDate) {
        filtered = filtered.filter(entry => {
          const entryDate = new Date(entry.date);
          const startDate = new Date(exportConfig.startDate);
          return entryDate >= startDate;
        });
      }

      if (exportConfig.endDate) {
        filtered = filtered.filter(entry => {
          const entryDate = new Date(entry.date);
          const endDate = new Date(exportConfig.endDate);
          endDate.setHours(23, 59, 59, 999);
          return entryDate <= endDate;
        });
      }

      // Filter by selected client names
      if (exportConfig.clientNames.length > 0) {
        filtered = filtered.filter(entry => {
          const entryClients = extractClientNames(entry);
          return exportConfig.clientNames.some(selectedClient =>
            entryClients.some(entryClient => 
              entryClient.toLowerCase().includes(selectedClient.toLowerCase()) ||
              selectedClient.toLowerCase().includes(entryClient.toLowerCase())
            )
          );
        });
      }
    }

    if (!exportConfig.includeEmpty) {
      filtered = filtered.filter(entry => !entry.isEmptyEntry);
    }

    return filtered;
  };

  const calculateTotalHours = (entry: any) => {
    if (entry.hoursWorked && entry.hoursWorked > 0) {
      return parseFloat(entry.hoursWorked) || 0;
    }
    
    if (entry.serviceItems && entry.serviceItems.length > 0) {
      return entry.serviceItems.reduce((total: number, service: any) => {
        return total + (parseFloat(service.hours) || 0);
      }, 0);
    }
    
    return 0;
  };

  const flattenEntry = (entry: any) => {
    const totalHours = calculateTotalHours(entry);
    const clientNamesList = extractClientNames(entry);
    
    return {
      'User Name': entry.userName || 'N/A',
      'Date': formatDate(entry.date),
      'Total Hours': totalHours.toFixed(1),
      'Services': getServiceDescription(entry),
      'Description': entry.description || 'N/A',
      'Achievements': entry.achievements || 'N/A',
      'Challenges': entry.challenges || 'N/A',
      'Client Names': clientNamesList.length > 0 ? clientNamesList.join('; ') : 'N/A',
      'Individual Client Names': clientNamesList.join('; '),
      'Service Types': Array.isArray(entry.serviceTypes) ? entry.serviceTypes.join('; ') : 'N/A',
      'Work Descriptions': Array.isArray(entry.workDescriptions) ? entry.workDescriptions.join('; ') : 'N/A',
      'Durations': Array.isArray(entry.durations) ? entry.durations.join('; ') : 'N/A',
      'Service Items Count': entry.serviceItems?.length || 0,
      'Is Empty Entry': entry.isEmptyEntry ? 'Yes' : 'No',
      'Created At': entry.createdAt ? new Date(entry.createdAt).toLocaleString() : 'N/A',
      'Updated At': entry.updatedAt ? new Date(entry.updatedAt).toLocaleString() : 'N/A'
    };
  };

  const exportToExcel = (data: any[]) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'MIS Data');
    
    const fileName = `mis-data-export-${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  const exportToCSV = (data: any[]) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `mis-data-export-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToJSON = (data: any[]) => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `mis-data-export-${new Date().toISOString().split('T')[0]}.json`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = (data: any[]) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    
    // Title
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('MIS Data Export Report', pageWidth / 2, 20, { align: 'center' });
    
    // Export Information
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    let yPosition = 35;
    
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, margin, yPosition);
    yPosition += 6;
    doc.text(`Total Records: ${data.length}`, margin, yPosition);
    yPosition += 6;
    
    if (exportConfig.scope === 'filtered') {
      if (exportConfig.userName) {
        doc.text(`User: ${exportConfig.userName}`, margin, yPosition);
        yPosition += 6;
      }
      if (exportConfig.startDate || exportConfig.endDate) {
        doc.text(`Date Range: ${exportConfig.startDate || 'Start'} to ${exportConfig.endDate || 'End'}`, margin, yPosition);
        yPosition += 6;
      }
      if (exportConfig.clientNames.length > 0) {
        const clientText = exportConfig.clientNames.length > 2 
          ? `${exportConfig.clientNames.slice(0, 2).join(', ')} and ${exportConfig.clientNames.length - 2} more...`
          : exportConfig.clientNames.join(', ');
        doc.text(`Clients: ${clientText}`, margin, yPosition);
        yPosition += 6;
      }
    }
    
    yPosition += 10;

    // Prepare table data with exact structure from your example
    const headers = [
      'User Name',
      'Date',
      'Hours',
      'Services',
      'Clients',
      'Status'
    ];

    const tableRows = data.map(entry => {
      const totalHours = calculateTotalHours(entry);
      const serviceDesc = getServiceDescription(entry);
      const clientNames = getClientNames(entry);
      
      return [
        entry.userName || 'N/A',
        formatDate(entry.date),
        `${totalHours.toFixed(1)}h`,
        serviceDesc,
        clientNames,
        entry.isEmptyEntry ? 'Empty' : 'Data'
      ];
    });

    // Sort by date descending (most recent first)
    tableRows.sort((a, b) => {
      const dateA = a[1].split('/').reverse().join('-');
      const dateB = b[1].split('/').reverse().join('-');
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });

    if (tableRows.length > 0) {
      yPosition = createDataTable(doc, headers, tableRows, yPosition, pageWidth);
    }

    const fileName = `All_MIS-Report-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
  };

  const handleExport = async () => {
    const dataToExport = getFilteredData();
    
    if (dataToExport.length === 0) {
      alert('No data available for export with the current filters');
      return;
    }

    setExporting(true);
    try {
      const flattenedData = dataToExport.map(flattenEntry);

      switch (exportConfig.format) {
        case 'excel':
          exportToExcel(flattenedData);
          break;
        case 'csv':
          exportToCSV(flattenedData);
          break;
        case 'json':
          exportToJSON(dataToExport);
          break;
        case 'pdf':
          exportToPDF(dataToExport);
          break;
      }

      setTimeout(() => {
        setExporting(false);
      }, 1000);

    } catch (error) {
      console.error('Error exporting data:', error);
      alert('Error exporting data. Please check the console for details.');
      setExporting(false);
    }
  };

  const handleResetFilters = () => {
    setExportConfig({
      format: 'pdf',
      scope: 'all',
      userName: '',
      startDate: '',
      endDate: '',
      includeEmpty: false,
      clientNames: []
    });
    setClientSearch('');
  };

  const getExportStats = () => {
    const filteredData = getFilteredData();
    const totalHours = filteredData.reduce((sum, entry) => sum + calculateTotalHours(entry), 0);
    
    return {
      totalRecords: filteredData.length,
      totalHours: totalHours.toFixed(1),
      uniqueUsers: [...new Set(filteredData.map(entry => entry.userName))].length,
      uniqueClients: [...new Set(filteredData.flatMap(entry => extractClientNames(entry)))].length,
      dateRange: filteredData.length > 0 ? {
        start: formatDate(filteredData[filteredData.length - 1].date),
        end: formatDate(filteredData[0].date)
      } : null
    };
  };

  const toggleClientSelection = (clientName: string) => {
    setExportConfig(prev => {
      if (prev.clientNames.includes(clientName)) {
        return {
          ...prev,
          clientNames: prev.clientNames.filter(name => name !== clientName)
        };
      } else {
        return {
          ...prev,
          clientNames: [...prev.clientNames, clientName]
        };
      }
    });
    setClientSearch('');
  };

  const removeClientFilter = (clientName: string) => {
    setExportConfig(prev => ({
      ...prev,
      clientNames: prev.clientNames.filter(name => name !== clientName)
    }));
  };

  const stats = getExportStats();

  const exportFormatOptions = [
    { value: 'pdf' as ExportFormat, label: 'PDF', icon: FileDown, color: 'bg-red-500 hover:bg-red-600' },
    { value: 'excel' as ExportFormat, label: 'Excel', icon: FileText, color: 'bg-green-500 hover:bg-green-600' },
    { value: 'csv' as ExportFormat, label: 'CSV', icon: Database, color: 'bg-blue-500 hover:bg-blue-600' },
    { value: 'json' as ExportFormat, label: 'JSON', icon: FileText, color: 'bg-yellow-500 hover:bg-yellow-600' },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/30 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="mb-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-8 py-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-white mb-2">Data Export</h1>
                  <p className="text-indigo-100 text-sm">Export MIS data in various formats for analysis and reporting</p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4 mt-4 lg:mt-0">
                  {/* Format Selection */}
                  <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                    <div className="flex flex-wrap gap-1">
                      {exportFormatOptions.map((option) => {
                        const Icon = option.icon;
                        const isActive = exportConfig.format === option.value;
                        return (
                          <button
                            key={option.value}
                            onClick={() => setExportConfig(prev => ({ ...prev, format: option.value }))}
                            className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                              isActive
                                ? 'bg-white text-gray-900 shadow-sm'
                                : 'text-white hover:bg-white/20'
                            }`}
                          >
                            <Icon className="h-4 w-4 mr-1" />
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Export Button */}
                  <button
                    onClick={handleExport}
                    disabled={exporting || stats.totalRecords === 0}
                    className="flex items-center justify-center px-6 py-3 bg-white text-indigo-600 rounded-lg hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold shadow-sm min-w-[140px]"
                  >
                    {exporting ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Exporting...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Export Data
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Filters */}
          <div className="lg:col-span-1 space-y-6">
            {/* Filter Settings */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Export Settings</h3>
                <Filter className="h-5 w-5 text-gray-400" />
              </div>
              
              <div className="space-y-6">
                {/* Data Scope */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Data Scope
                  </label>
                  <div className="space-y-3">
                    <label className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-indigo-300 transition-colors cursor-pointer">
                      <input
                        type="radio"
                        name="scope"
                        value="all"
                        checked={exportConfig.scope === 'all'}
                        onChange={(e) => setExportConfig(prev => ({ ...prev, scope: e.target.value as DataScope }))}
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                      />
                      <span className="ml-3 text-sm text-gray-700 font-medium">All Data</span>
                    </label>
                    <label className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-indigo-300 transition-colors cursor-pointer">
                      <input
                        type="radio"
                        name="scope"
                        value="filtered"
                        checked={exportConfig.scope === 'filtered'}
                        onChange={(e) => setExportConfig(prev => ({ ...prev, scope: e.target.value as DataScope }))}
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                      />
                      <span className="ml-3 text-sm text-gray-700 font-medium">Filtered Data</span>
                    </label>
                  </div>
                </div>

                {/* Filters */}
                {exportConfig.scope === 'filtered' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        User Filter
                      </label>
                      <select
                        value={exportConfig.userName}
                        onChange={(e) => setExportConfig(prev => ({ ...prev, userName: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white transition-colors"
                      >
                        <option value="">All Users</option>
                        {userRoleUsers.map(user => (
                          <option key={user.id} value={user.name}>{user.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Client Filter */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Client Filter
                      </label>
                      <div className="relative">
                        <div 
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white cursor-pointer flex items-center justify-between"
                          onClick={() => setShowClientDropdown(!showClientDropdown)}
                        >
                          <span className="text-gray-700">
                            {exportConfig.clientNames.length > 0 
                              ? `${exportConfig.clientNames.length} client${exportConfig.clientNames.length > 1 ? 's' : ''} selected`
                              : 'Select clients...'
                            }
                          </span>
                          <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${showClientDropdown ? 'rotate-180' : ''}`} />
                        </div>
                        
                        {showClientDropdown && (
                          <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                            <div className="p-2 border-b border-gray-100">
                              <input
                                type="text"
                                placeholder="Search clients..."
                                value={clientSearch}
                                onChange={(e) => setClientSearch(e.target.value)}
                                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                onClick={(e) => e.stopPropagation()}
                              />
                            </div>
                            <div className="max-h-48 overflow-y-auto">
                              {filteredClientNames.length > 0 ? (
                                filteredClientNames.map(client => (
                                  <div
                                    key={client}
                                    className="flex items-center px-3 py-2 hover:bg-gray-50 cursor-pointer"
                                    onClick={() => toggleClientSelection(client)}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={exportConfig.clientNames.includes(client)}
                                      onChange={() => {}}
                                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                    />
                                    <span className="ml-2 text-sm text-gray-700">{client}</span>
                                  </div>
                                ))
                              ) : (
                                <div className="px-3 py-2 text-sm text-gray-500 text-center">
                                  No clients found
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Selected Clients Chips */}
                      {exportConfig.clientNames.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {exportConfig.clientNames.map(client => (
                            <div
                              key={client}
                              className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-100 text-indigo-800"
                            >
                              <span className="truncate max-w-[120px]">{client}</span>
                              <button
                                type="button"
                                onClick={() => removeClientFilter(client)}
                                className="ml-1.5 text-indigo-600 hover:text-indigo-900"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Start Date
                        </label>
                        <input
                          type="date"
                          value={exportConfig.startDate}
                          onChange={(e) => setExportConfig(prev => ({ ...prev, startDate: e.target.value }))}
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          End Date
                        </label>
                        <input
                          type="date"
                          value={exportConfig.endDate}
                          onChange={(e) => setExportConfig(prev => ({ ...prev, endDate: e.target.value }))}
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white transition-colors"
                        />
                      </div>
                    </div>

       
                  </div>
                )}

                {/* Reset Button */}
                <div className="pt-4 border-t border-gray-100">
                  <button
                    onClick={handleResetFilters}
                    className="w-full px-4 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg border border-gray-200 transition-colors duration-200"
                  >
                    Reset All Filters
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Preview */}
          <div className="lg:col-span-2">
            {/* Data Preview */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Data Preview</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Showing {Math.min(5, getFilteredData().length)} of {getFilteredData().length} records
                    </p>
                  </div>
                  <div className="text-sm text-gray-600">
                    {exportConfig.clientNames.length > 0 && (
                      <span className="inline-flex items-center px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full">
                        Filtered by {exportConfig.clientNames.length} client{exportConfig.clientNames.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hours</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clients</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {getFilteredData()
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .slice(0, 5)
                      .map((entry, index) => {
                        const clients = extractClientNames(entry);
                        return (
                          <tr key={index} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="text-sm font-medium text-gray-900">{entry.userName}</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-600">{formatDate(entry.date)}</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-600">{calculateTotalHours(entry).toFixed(1)}h</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-600 max-w-[200px] truncate" title={clients.join(', ')}>
                                {clients.length > 0 ? clients.join(', ') : 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${
                                entry.isEmptyEntry 
                                  ? 'bg-gray-100 text-gray-800' 
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}>
                                {entry.isEmptyEntry ? 'Empty' : 'Data'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
                
                {getFilteredData().length === 0 && (
                  <div className="text-center py-12">
                    <Database className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-gray-500 text-sm">No data available for export with current filters</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-6 grid grid-cols-2 gap-4">
              <button
                onClick={handleResetFilters}
                className="px-4 py-3 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-white rounded-lg border border-gray-200 transition-colors duration-200 bg-white"
              >
                Clear All Filters
              </button>
              <button
                onClick={handleExport}
                disabled={exporting || stats.totalRecords === 0}
                className="px-4 py-3 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors duration-200 flex items-center justify-center"
              >
                {exporting ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    Export Now
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportData;