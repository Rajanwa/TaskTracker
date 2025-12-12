import React, { useState, useEffect, useCallback } from 'react';
import { Download, FileText, Calendar, User, Clock, Filter, X, Phone, RefreshCw } from 'lucide-react';
import { getCombinedMISEntries, getAllUsers } from '../../../utils/api';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Helper functions
const addFooter = (doc: jsPDF, pageWidth: number) => {
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text(`Page ${doc.getNumberOfPages()}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
};

const formatTimeForPDF = (hours: number | string): string => {
  if (!hours || hours === 0) return '00:00:00';
  
  let totalSeconds: number;
  
  if (typeof hours === 'string') {
    const parts = hours.split(':');
    if (parts.length >= 3) {
      const h = parseInt(parts[0]) || 0;
      const m = parseInt(parts[1]) || 0;
      const s = parseInt(parts[2]) || 0;
      totalSeconds = h * 3600 + m * 60 + s;
    } else {
      const decimalHours = parseFloat(hours);
      totalSeconds = isNaN(decimalHours) ? 0 : Math.round(decimalHours * 3600);
    }
  } else {
    totalSeconds = Math.round(hours * 3600);
  }
  
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const calculateHoursFromDuration = (duration: string): number => {
  if (!duration) return 0;
  
  const timeParts = duration.split(':');
  if (timeParts.length >= 2) {
    const hours = parseInt(timeParts[0]) || 0;
    const minutes = parseInt(timeParts[1]) || 0;
    const seconds = timeParts[2] ? parseInt(timeParts[2].split(';')[0]) || 0 : 0;
    return hours + (minutes / 60) + (seconds / 3600);
  }
  return 0;
};

// Improved text wrapping function
const wrapText = (text: string, maxWidth: number, doc: jsPDF): string[] => {
  if (!text) return [''];
  
  const words = text.toString().split(' ');
  const lines: string[] = [];
  let currentLine = '';
  
  words.forEach(word => {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const textWidth = doc.getTextWidth(testLine);
    
    if (textWidth <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) {
        lines.push(currentLine);
      }
      // Handle very long words
      if (doc.getTextWidth(word) > maxWidth) {
        // Break the word
        let tempWord = '';
        for (let i = 0; i < word.length; i++) {
          const testChar = tempWord + word[i];
          if (doc.getTextWidth(testChar) <= maxWidth) {
            tempWord = testChar;
          } else {
            if (tempWord) lines.push(tempWord);
            tempWord = word[i];
          }
        }
        currentLine = tempWord;
      } else {
        currentLine = word;
      }
    }
  });
  
  if (currentLine) {
    lines.push(currentLine);
  }
  
  return lines.length > 0 ? lines : [''];
};

// Improved table creation with better spacing
// Improved table creation with better alignment
const createDynamicTable = (doc: jsPDF, headers: string[], rows: any[][], startY: number, pageWidth: number) => {
  const margin = 15;
  const tableWidth = pageWidth - margin * 2;
  
  // Calculate column widths based on content and available space
  // Client: 20%, Task: 15%, Description: 45%, Time: 20%
  const colWidths = [
    tableWidth * 0.20, // Client Name
    tableWidth * 0.15, // Task Type
    tableWidth * 0.45, // Description
    tableWidth * 0.20  // Time
  ];

  let yPosition = startY;

  // Draw header
  doc.setFillColor(59, 130, 246);
  doc.rect(margin, yPosition, tableWidth, 8, 'F');
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  
  // Draw header text with proper alignment
  let xPosition = margin;
  headers.forEach((header, index) => {
    let textX = xPosition;
    
    // Adjust text position based on column
    if (index === 0 || index === 1 || index === 2) {
      // Left align for Client, Task, Description
      textX += 2;
    } else if (index === 3) {
      // Right align for Time
      const textWidth = doc.getTextWidth(header);
      textX = xPosition + colWidths[index] - textWidth - 2;
    }
    
    doc.text(header, textX, yPosition + 5.5);
    xPosition += colWidths[index];
  });
  
  yPosition += 8;

  // Draw rows
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);

  rows.forEach((row, rowIndex) => {
    // Prepare wrapped text for all cells
    const wrappedCells: string[][] = row.map((cell, colIndex) => {
      const cellText = String(cell || '');
      const maxWidth = colWidths[colIndex] - 4; // 2mm padding on each side
      return wrapText(cellText, maxWidth, doc);
    });
    
    // Calculate row height based on maximum lines in any cell
    const maxLines = Math.max(...wrappedCells.map(cell => cell.length));
    const rowHeight = Math.max(6, maxLines * 3.5 + 2); // Minimum 6mm, 3.5mm per line + 2mm padding
    
    // Check if we need a new page
    if (yPosition + rowHeight > doc.internal.pageSize.getHeight() - 30) {
      addFooter(doc, pageWidth);
      doc.addPage();
      yPosition = 20;
      
      // Redraw header on new page
      doc.setFillColor(59, 130, 246);
      doc.rect(margin, yPosition, tableWidth, 8, 'F');
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      
      xPosition = margin;
      headers.forEach((header, index) => {
        let textX = xPosition;
        
        if (index === 0 || index === 1 || index === 2) {
          textX += 2;
        } else if (index === 3) {
          const textWidth = doc.getTextWidth(header);
          textX = xPosition + colWidths[index] - textWidth - 2;
        }
        
        doc.text(header, textX, yPosition + 5.5);
        xPosition += colWidths[index];
      });
      
      yPosition += 8;
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
    }

    // Alternate row background
    if (rowIndex % 2 === 0) {
      doc.setFillColor(249, 250, 251);
      doc.rect(margin, yPosition, tableWidth, rowHeight, 'F');
    }

    // Draw cell borders
    doc.setDrawColor(229, 231, 235);
    xPosition = margin;
    colWidths.forEach((width, colIndex) => {
      doc.rect(xPosition, yPosition, width, rowHeight);
      xPosition += width;
    });

    // Draw text in cells
    xPosition = margin;
    wrappedCells.forEach((lines, colIndex) => {
      lines.forEach((line, lineIndex) => {
        const textY = yPosition + 4 + (lineIndex * 3.5); // 4mm top padding + line height
        
        if (colIndex === 3) {
          // Right align for Time column
          const textWidth = doc.getTextWidth(line);
          const textX = xPosition + colWidths[colIndex] - textWidth - 2;
          doc.text(line, textX, textY);
        } else {
          // Left align for other columns
          doc.text(line, xPosition + 2, textY);
        }
      });
      xPosition += colWidths[colIndex];
    });

    yPosition += rowHeight;
  });

  return yPosition + 10;
};

const processDataForTable = (entry: any): any[][] => {
  const tableRows: any[][] = [];
  
  if (entry.isEmptyEntry) {
    tableRows.push(['Empty', 'Empty', 'No data submitted', '00:00:00']);
  } else if (entry.serviceItems && entry.serviceItems.length > 0) {
    entry.serviceItems.forEach((service: any) => {
      let clientName = service.client || '';
      let taskType = service.service || '';
      let description = service.work || service.description || '';
      let time = service.duration || formatTimeForPDF(service.hours || 0);
      
      // Clean up data - remove special characters that break PDF
      clientName = clientName.replace(/[^\x20-\x7E]/g, '').trim();
      taskType = taskType.replace(/[^\x20-\x7E]/g, '').trim();
      description = description.replace(/[^\x20-\x7E]/g, '').trim();
      
      // Format time
      if (time.includes(';')) {
        time = time.split(';')[0];
      }
      
      const timeParts = time.split(':');
      if (timeParts.length > 3) {
        time = `${timeParts[0]}:${timeParts[1]}:${timeParts[2]}`;
      }
      
      // Ensure time format is HH:MM:SS
      if (!time.includes(':')) {
        time = formatTimeForPDF(time);
      }
      
      tableRows.push([clientName, taskType, description, time]);
    });
  } else if (entry.clientNames && entry.clientNames.length > 0) {
    entry.clientNames.forEach((client: string, idx: number) => {
      const taskType = entry.serviceTypes?.[idx] || '';
      const description = entry.workDescriptions?.[idx] || '';
      let time = entry.durations?.[idx] || formatTimeForPDF(entry.totalHours || 0);
      
      // Clean up data
      client = client.replace(/[^\x20-\x7E]/g, '').trim();
      const cleanedTaskType = taskType.replace(/[^\x20-\x7E]/g, '').trim();
      const cleanedDescription = description.replace(/[^\x20-\x7E]/g, '').trim();
      
      // Format time
      if (time.includes(';')) {
        time = time.split(';')[0];
      }
      
      const timeParts = time.split(':');
      if (timeParts.length > 3) {
        time = `${timeParts[0]}:${timeParts[1]}:${timeParts[2]}`;
      }
      
      // Ensure time format is HH:MM:SS
      if (!time.includes(':')) {
        time = formatTimeForPDF(time);
      }
      
      tableRows.push([client, cleanedTaskType, cleanedDescription, time]);
    });
  } else {
    tableRows.push([
      'General',
      'Task',
      entry.description || entry.services || 'Work completed',
      formatTimeForPDF(entry.totalHours || 0)
    ]);
  }
  
  return tableRows;
};

const normalizeDate = (dateString: string): string => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      console.warn('Invalid date:', dateString);
      return '';
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error('Error normalizing date:', error, dateString);
    return '';
  }
};

const parseHours = (hours: any): number => {
  if (hours === null || hours === undefined) return 0;
  if (typeof hours === 'number') return hours;
  if (typeof hours === 'string') {
    const parsed = parseFloat(hours);
    return isNaN(parsed) ? 0 : parsed;
  }
  return 0;
};

const formatMobileNumber = (mobile: string): string => {
  if (!mobile) return 'N/A';
  const cleaned = mobile.replace(/\D/g, '');
  
  if (cleaned.length === 10) {
    return `+91 ${cleaned.substring(0, 5)} ${cleaned.substring(5)}`;
  }
  else if (cleaned.length === 12 && cleaned.startsWith('91')) {
    return `+91 ${cleaned.substring(2, 7)} ${cleaned.substring(7)}`;
  }
  else if (cleaned.length >= 10) {
    const last10Digits = cleaned.slice(-10);
    return `+91 ${last10Digits.substring(0, 5)} ${last10Digits.substring(5)}`;
  }
  
  return `+91 ${cleaned}`;
};

type ReportFilter = {
  type: 'daily' | 'user-date';
  userName?: string;
  startDate?: string;
  endDate?: string;
  specificDate?: string;
  combineEntries: boolean;
};

export const AllReports: React.FC = () => {
  const [misEntries, setMisEntries] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [userRoleUsers, setUserRoleUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filter, setFilter] = useState<ReportFilter>({ 
    type: 'daily', 
    specificDate: new Date().toISOString().split('T')[0],
    combineEntries: true
  });
  const [uniqueUsers, setUniqueUsers] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchCombinedData = async () => {
    try {
      setRefreshing(true);
      const [entries, usersData] = await Promise.all([
        getCombinedMISEntries(filter.specificDate),
        getAllUsers()
      ]);
      
      console.log('📊 Combined MIS entries loaded:', entries);
      setMisEntries(entries);
      setAllUsers(usersData);
      
      const activeUserRoleUsers = usersData.filter(user => 
        user.role === 'user' && user.status === 'active'
      );
      setUserRoleUsers(activeUserRoleUsers);
      
      const users = [...new Set(entries.map(entry => entry.userName).filter(Boolean))] as string[];
      setUniqueUsers(users);
      
    } catch (error) {
      console.error('❌ Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCombinedData();
  }, [filter.specificDate]);

  const calculateTotalHours = (entry: any) => {
    if (entry.isEmptyEntry) return 0;
    
    if (entry.hoursWorked && entry.hoursWorked > 0) {
      return parseHours(entry.hoursWorked);
    }
    
    if (entry.serviceItems && entry.serviceItems.length > 0) {
      return entry.serviceItems.reduce((total: number, service: any) => {
        return total + parseHours(service.hours || calculateHoursFromDuration(service.duration) || 0);
      }, 0);
    }
    
    if (entry.durations && entry.durations.length > 0) {
      return entry.durations.reduce((total: number, duration: string) => {
        return total + calculateHoursFromDuration(duration);
      }, 0);
    }
    
    return 0;
  };

  const getUserMobile = (userName: string): string => {
    const user = userRoleUsers.find(user => user.name === userName);
    return user?.mobile || 'N/A';
  };

  const getCombinedDataForDisplay = useCallback(() => {
    const normalizedSelectedDate = filter.specificDate 
      ? normalizeDate(filter.specificDate)
      : normalizeDate(new Date().toISOString().split('T')[0]);

    console.log('📊 Generating display data for:', normalizedSelectedDate);

    const entriesForDate = misEntries.filter(entry => 
      normalizeDate(entry.date) === normalizedSelectedDate
    );

    return userRoleUsers.map(user => {
      const userEntry = entriesForDate.find(entry => entry.userName === user.name);
      
      if (userEntry) {
        const totalHours = calculateTotalHours(userEntry);
        return {
          ...userEntry,
          totalHours,
          isEmptyEntry: false,
          mobile: getUserMobile(user.name),
          submissionCount: userEntry.submissionCount || 1,
          isCombined: userEntry.isCombined || false
        };
      } else {
        return {
          id: `empty-${user.id}-${normalizedSelectedDate}`,
          userName: user.name,
          date: normalizedSelectedDate,
          totalHours: 0,
          services: '',
          description: '',
          achievements: '',
          challenges: '',
          mobile: user.mobile,
          submissionCount: 0,
          isCombined: false,
          serviceItems: [
            {
              client: 'Empty',
              service: 'Empty',
              work: 'No data submitted for this date',
              duration: '00:00:00',
              hours: 0
            }
          ],
          clientNames: ['Empty'],
          serviceTypes: ['Empty'],
          workDescriptions: ['No data submitted for this date'],
          durations: ['00:00:00'],
          isEmptyEntry: true
        };
      }
    });
  }, [misEntries, userRoleUsers, filter.specificDate]);

  const getFilteredDataForUserDate = useCallback(() => {
    let filtered = [...misEntries];
    
    if (filter.userName) {
      filtered = filtered.filter(entry => entry.userName === filter.userName);
    } else {
      const activeUserRoleUserNames = userRoleUsers.map(user => user.name);
      filtered = filtered.filter(entry => activeUserRoleUserNames.includes(entry.userName));
    }
    
    if (filter.startDate) {
      const normalizedStartDate = normalizeDate(filter.startDate);
      filtered = filtered.filter(entry => {
        const entryDate = normalizeDate(entry.date);
        return entryDate >= normalizedStartDate;
      });
    }
    if (filter.endDate) {
      const normalizedEndDate = normalizeDate(filter.endDate);
      filtered = filtered.filter(entry => {
        const entryDate = normalizeDate(entry.date);
        return entryDate <= normalizedEndDate;
      });
    }
    
    return filtered.map(entry => {
      const mobile = getUserMobile(entry.userName);
      return {
        ...entry,
        totalHours: calculateTotalHours(entry),
        isEmptyEntry: false,
        mobile,
        submissionCount: entry.submissionCount || 1,
        isCombined: entry.isCombined || false
      };
    });
  }, [misEntries, userRoleUsers, filter.userName, filter.startDate, filter.endDate]);

  const displayData = filter.type === 'daily' 
    ? getCombinedDataForDisplay()
    : getFilteredDataForUserDate();

  const generatePDF = useCallback(async () => {
    const displayDataForPDF = filter.type === 'daily' 
      ? getCombinedDataForDisplay()
      : getFilteredDataForUserDate();
    
    if (displayDataForPDF.length === 0) {
      alert('No data available for the selected filters');
      return;
    }

    setExporting(true);
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 15;
      
      // Title with date
      const reportTitle = filter.type === 'daily' 
        ? `Daily MIS Report - ${filter.specificDate}`
        : 'MIS Report';
      
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text(reportTitle, pageWidth / 2, 15, { align: 'center' });
      
      let yPosition = 30;

      displayDataForPDF.forEach((entry, index) => {
        // Check if we need a new page for user header
        if (yPosition > 220) {
          addFooter(doc, pageWidth);
          doc.addPage();
          yPosition = 20;
        }

        // User name
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 0, 0);
        doc.text(entry.userName.toUpperCase(), margin, yPosition);
        yPosition += 6;

        // Submission count if multiple
        if (entry.submissionCount > 1) {
          doc.setFontSize(9);
          doc.setFont('helvetica', 'italic');
          doc.setTextColor(100, 100, 100);
          yPosition += 5;
        }

        // Working hours and idle time
        const workingHours = entry.totalHours || 0;
        const workingHoursFormatted = formatTimeForPDF(workingHours);
        const idleHours = Math.max(0, 8 - workingHours);
        const idleTimeFormatted = formatTimeForPDF(idleHours);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(0, 0, 0);
        
        doc.text('Working Hours', margin, yPosition);
        doc.setFont('helvetica', 'bold');
        doc.text(workingHoursFormatted, margin + 32, yPosition);
        
        doc.setFont('helvetica', 'normal');
        doc.text('Idle Time', pageWidth - margin - 45, yPosition);
        doc.setFont('helvetica', 'bold');
        doc.text(idleTimeFormatted, pageWidth - margin - 20, yPosition);
        
        yPosition += 8;

        // Table
        const tableHeaders = ['Client Name', 'Task Type', 'Description', 'Time'];
        const tableRows = processDataForTable(entry);
        
        if (tableRows.length > 0) {
          yPosition = createDynamicTable(doc, tableHeaders, tableRows, yPosition, pageWidth);
        }

        // Add spacing between users
        if (index < displayDataForPDF.length - 1) {
          yPosition += 8;
        }
      });

      addFooter(doc, pageWidth);

      const today = new Date().toISOString().split('T')[0];
      const fileName = filter.type === 'daily' && filter.specificDate 
        ? `combined-reports-${filter.specificDate}.pdf`
        : `mis-reports-${today}.pdf`;
      
      doc.save(fileName);
      
    } catch (error) {
      console.error('❌ Error generating PDF:', error);
      alert('Error generating PDF. Please check the console for details.');
    } finally {
      setExporting(false);
    }
  }, [getCombinedDataForDisplay, getFilteredDataForUserDate, filter, userRoleUsers]);

  const handleManualGeneratePDF = () => {
    generatePDF();
  };

  const handleRefresh = () => {
    fetchCombinedData();
  };

  const handleResetFilters = () => {
    setFilter({ 
      type: 'daily', 
      specificDate: new Date().toISOString().split('T')[0],
      combineEntries: true
    });
  };

  const usersWithData = displayData.filter(entry => !entry.isEmptyEntry).length;
  const usersWithoutData = displayData.filter(entry => entry.isEmptyEntry).length;
  const combinedEntries = displayData.filter(entry => entry.submissionCount > 1).length;
  
  const displayTotalHours = displayData
    .filter(entry => !entry.isEmptyEntry)
    .reduce((sum, entry) => sum + parseHours(entry.totalHours), 0);

  const formatHoursForDisplay = (hours: number): string => {
    return parseHours(hours).toFixed(1);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center bg-gradient-to-r from-blue-600 to-blue-800 p-6 rounded-lg text-white">
        <div>
          <h1 className="text-2xl font-bold">Daily Reports</h1>
          <p className="text-blue-100 mt-1">Combined view of all work reports (multiple submissions combined)</p>
        </div>
        <div className="flex space-x-3">
          {/* <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center px-4 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 disabled:opacity-50 transition-all duration-200"
          >
            {refreshing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Refreshing...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </>
            )}
          </button> */}
          <button
            onClick={handleManualGeneratePDF}
            disabled={exporting}
            className="flex items-center px-6 py-3 bg-white text-blue-600 rounded-lg hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold"
          >
            {exporting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                Generating...
              </>
            ) : (
              <>
                <Download className="h-5 w-5 mr-2" />
                Export PDF
              </>
            )}
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <div className="flex items-center">
            <User className="h-8 w-8 text-blue-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-2xl font-bold text-gray-900">{userRoleUsers.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <div className="flex items-center">
            <FileText className="h-8 w-8 text-green-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">With Data</p>
              <p className="text-2xl font-bold text-gray-900">{usersWithData}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-orange-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">No Data</p>
              <p className="text-2xl font-bold text-gray-900">{usersWithoutData}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-purple-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Total Hours</p>
              <p className="text-2xl font-bold text-gray-900">{formatHoursForDisplay(displayTotalHours)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <div className="flex items-center">
            <div className="h-8 w-8 bg-indigo-100 rounded-full flex items-center justify-center mr-3">
              <span className="text-indigo-600 font-bold">{combinedEntries}</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Combined Users</p>
              <p className="text-2xl font-bold text-gray-900">{combinedEntries}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Date Selector */}
      {/* <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Date
              </label>
              <input
                type="date"
                value={filter.specificDate || ''}
                onChange={(e) => setFilter(prev => ({ ...prev, specificDate: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-center mt-6">
              <input
                type="checkbox"
                id="combineEntries"
                checked={filter.combineEntries}
                onChange={(e) => setFilter(prev => ({ ...prev, combineEntries: e.target.checked }))}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="combineEntries" className="ml-2 text-sm text-gray-700">
                Combine multiple submissions
              </label>
            </div>
          </div>
          <div className="text-sm text-gray-500">
            {filter.specificDate && (
              <p>Showing data for: <span className="font-semibold">{filter.specificDate}</span></p>
            )}
          </div>
        </div>
      </div> */}

      {/* Data Table */}
      <div className="bg-white shadow-lg rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mobile Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submissions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hours Worked
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Idle Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tasks Count
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {displayData.map((entry) => {
                const workingHours = parseHours(entry.totalHours);
                const idleHours = Math.max(0, 8 - workingHours);
                const formattedMobile = formatMobileNumber(entry.mobile);
                const submissionCount = entry.submissionCount || 1;
                const isCombined = entry.isCombined || false;
                
                return (
                  <tr key={entry.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-2 text-gray-400" />
                        {entry.userName}
                        {isCombined && (
                          <span className="ml-2 px-2 py-1 text-xs font-semibold bg-indigo-100 text-indigo-800 rounded-full">
                            Combined
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <Phone className="h-4 w-4 mr-2 text-gray-400" />
                        {formattedMobile}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {entry.date ? new Date(entry.date).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        submissionCount > 1 
                          ? 'bg-yellow-100 text-yellow-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {submissionCount} {submissionCount === 1 ? 'entry' : 'entries'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatHoursForDisplay(workingHours)} hours
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatHoursForDisplay(idleHours)} hours
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {entry.isEmptyEntry ? 0 : entry.serviceItems?.length || entry.clientNames?.length || 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        entry.isEmptyEntry 
                          ? 'bg-gray-100 text-gray-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {entry.isEmptyEntry ? 'No Data' : 'Submitted'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {displayData.length === 0 && (
          <div className="px-4 py-12 text-center">
            <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No data found</h3>
            <p className="text-gray-500">No data matches the current filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AllReports;