// components/leave/LeavePolicy.tsx
import React, { useState } from 'react';
import { 
  FileText, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  DollarSign,
  BookOpen,
  Shield,
  Download
} from 'lucide-react';

export const LeavePolicy: React.FC = () => {
  const [activeSection, setActiveSection] = useState('purpose');

  const policySections = [
    {
      id: 'purpose',
      title: '1. Purpose and Scope',
      icon: <FileText className="h-5 w-5" />,
      content: `This policy outlines the company's rules and procedures regarding working hours, leave entitlements, attendance requirements, and related approvals. It applies to all employees, unless otherwise specified in writing by the management.`
    },
    {
      id: 'definitions',
      title: '2. Definitions',
      icon: <BookOpen className="h-5 w-5" />,
      content: `• Leave: Any authorised or unauthorised absence from work, including paid and unpaid leave.
• Official Holiday: A holiday recognised by the company as per Annexure A.
• Carried-Forward Leave: Leave entitlement from previous months brought forward to the current calendar year.
• Unapproved Leave: Leave taken without prior approval from the designated authority.
• Salary Deduction: Proportionate reduction in monthly wages based on the number of unpaid leave days.`
    },
    {
      id: 'working-hours',
      title: '3. Working Hours',
      icon: <Clock className="h-5 w-5" />,
      content: `The standard working hours are 8 hours per day, excluding a 30-minute lunch break. Employees are required to adhere to the designated work schedule.`
    },
    {
      id: 'monthly-entitlement',
      title: '4. Monthly Leave Entitlement',
      icon: <Calendar className="h-5 w-5" />,
      content: `Employees are permitted to take a maximum of 2 leaves per calendar month.`
    },
    {
      id: 'weekly-limit',
      title: '5. Weekly Leave Limit',
      icon: <AlertTriangle className="h-5 w-5" />,
      content: `An employee may avail up to three (3) consecutive days off in a single week, including Sundays or official holidays, provided that the actual leave days (excluding Sundays and official holidays) do not exceed two (2). In such cases, the Sunday or official holiday will remain paid.

If an employee avails three (3) actual leave days within the same week, whether consecutive or not, any intervening Sunday or official holiday listed in Annexure A shall also be treated as unpaid leave and deducted from salary.

If an employee avails two (2) actual leave days that are linked to both a Sunday and an official holiday in the same sequence, the Sunday shall be treated as unpaid leave and deducted from salary.`
    },
    {
      id: 'holidays',
      title: '6. Holidays',
      icon: <Calendar className="h-5 w-5" />,
      content: `The company shall observe the official holidays as specified in Annexure A. These holidays shall be applicable to all employees, irrespective of department or designation, unless explicitly exempted by written notification.`
    },
    {
      id: 'overtime',
      title: '7. Overtime Policy',
      icon: <Clock className="h-5 w-5" />,
      content: `Employees serving additional time beyond the required working hours will be compensated for overtime.

Overtime will be calculated on an hourly basis, using the employee's applicable hourly wage rate, in accordance with statutory requirements and company policy. The method and rate of payment, or the granting of compensatory leave in lieu of payment, shall be determined by the company's approved overtime guidelines.`
    },
    {
      id: 'application-process',
      title: '8. Leave Application Process',
      icon: <CheckCircle className="h-5 w-5" />,
      content: `All leave requests must be submitted in writing via the company's approved leave application method (e.g., E-mail, or standard leave form).

Except in cases of emergency, leave requests should be made at least two (2) working days in advance. Emergency leave must be reported to the reporting manager as soon as practicable.`
    },
    {
      id: 'compliance-staff',
      title: '9. Leave Policy for Compliance Staff Only',
      icon: <Shield className="h-5 w-5" />,
      content: `Compliance staff shall not be permitted to avail leave on the dates specified in Annexure B, except in cases where a valid and documented justification is provided in advance and approved.

If leave is taken without prior justification and the notification is made on the same day, the employee shall be subject to a salary deduction at the rate of 1.5 times the daily wage for the duration of such leave.`
    },
    {
      id: 'approved-unapproved',
      title: '10. Approved and Unapproved Leave',
      icon: <XCircle className="h-5 w-5" />,
      content: `Any leave request submitted on the same day of absence shall be classified as unapproved leave, unless a valid and verifiable justification is provided and subsequently approved by the reporting authority.

Unapproved leave shall result in a proportionate salary deduction for the period of absence.`
    },
    {
      id: 'carry-forward',
      title: '11. Carry Forward of Unused Leaves',
      icon: <Calendar className="h-5 w-5" />,
      content: `Employees who do not utilise their monthly leave entitlement, as specified in Point 4, may carry forward the unused leave until 31st December of the same calendar year.

Any carried-forward leave remaining unused as of 31st December shall be encashed in accordance with company policy.

The Weekly Leave Limit provisions outlined in Point 5 shall not apply to carried-forward leave. In other words, if they are using carried-forward leave from earlier in the year, Point 5's restrictions do not apply, and Sundays/holidays in between are not deducted from salary.`
    },
    {
      id: 'salary-deduction',
      title: '12. Automatic Salary Deduction and Overtime Calculation',
      icon: <DollarSign className="h-5 w-5" />,
      content: `Salary will be automatically calculated based on the actual recorded Time In and Time Out. No grace period is allowed for late arrivals or extended working hours.

Any late arrival will result in a deduction at 1.25x the employee's salary for the duration of the late time. Overtime will continue to be calculated based on actual hours worked beyond official working hours, without any grace period.`
    }
  ];

  const annexures = [
    {
      id: 'annexure-a',
      title: 'Annexure A – List of Official Holidays',
      icon: <Calendar className="h-5 w-5" />,
      content: `The following holidays shall be observed by the company during the calendar year. These dates apply to all employees unless otherwise notified by management:

## Official Holidays:
1. **Lohri** – 13 January
2. **Republic Day** – 26 January
3. **Holi** – 14 March
4. **Raksha Bandhan** – 9 August
5. **Independence Day** – 15 August
6. **Dussehra** – 2 October
7. **Diwali** – 20 October
8. **Vishwakarma Day** – 21 October

## Important Notes:
- If any of the above holidays falls on a Sunday, no compensatory holiday will be granted unless expressly approved by management.
- The company reserves the right to amend the list of holidays in line with statutory requirements or operational needs.
- These holidays are applicable to all employees across all departments.`
    },
    {
      id: 'annexure-b',
      title: 'Annexure B – Restricted Leave Dates for Compliance Staff',
      icon: <Shield className="h-5 w-5" />,
      content: `The following dates are designated as **restricted leave periods** for employees in Compliance roles. Leave shall not be granted during these periods except in cases of valid, documented justification approved in advance by management:

## Restricted Periods:
1. **5th to 7th** of every month
2. **9th to 11th** of every month
3. **18th to 20th** of every month
4. **22nd to 24th** of the month immediately following each quarter-ending month
5. **28th to 31st** of the month immediately following each quarter-ending month
6. **21st to 31st** of every year-ending month (December)
7. **28th to 31st** of May

## Operational Context:
- These dates align with operational, financial, and regulatory deadlines that require the mandatory presence of Compliance staff.
- Critical reporting periods include month-end, quarter-end, and year-end closures.
- Compliance staff must ensure availability during statutory filing deadlines.

## Exception Process:
- Exceptions shall only be considered for genuine emergencies or exceptional circumstances.
- All exception requests require written approval by the authorised manager or department head.
- Documentation supporting the emergency must be provided for approval consideration.`
    }
  ];

  const illustrativeExamples = [
    {
      id: 'point5-examples',
      title: 'Point 5 - Weekly Leave Limit Examples',
      explanation: 'This provision ensures that employees do not extend their time off by combining leave days with weekends or official holidays in a way that results in additional paid days without formal leave approval. The rule limits the number of paid days off in such cases and specifies when Sundays or official holidays will be counted as unpaid leave.',
      examples: [
        {
          number: '5.1',
          title: 'No Deduction Scenario',
          scenario: 'Leave on Friday and Saturday; Sunday is a weekly holiday.',
          application: 'Only Friday and Saturday are counted as leave. Sunday remains a paid holiday.',
          deduction: 'No deduction for Sunday'
        },
        {
          number: '5.2',
          title: 'Deduction for 3 Consecutive Leave Days',
          scenario: 'Leave on Thursday, Friday, and Saturday; Sunday is a weekly holiday.',
          application: 'Sunday is also counted as unpaid leave. Total deduction = 4 days (Thursday, Friday, Saturday, Sunday).',
          deduction: '4 days deducted'
        },
        {
          number: '5.3',
          title: 'Deduction with Official Holiday',
          scenario: 'Friday = Leave; Saturday = Official Holiday; Sunday = Weekly Holiday; Monday = Leave.',
          application: 'Sunday is counted as unpaid leave. The official holiday (Saturday) remains paid.',
          deduction: '3 days deducted (Friday, Sunday, Monday)'
        },
        {
          number: '5.4',
          title: 'Deduction for 3 Non-Consecutive Leave Days',
          scenario: 'Monday = Leave; Wednesday = Leave; Friday = Leave; Sunday = Weekly Holiday.',
          application: 'Since the employee has availed three actual (non-consecutive) leave days within the same week, the intervening Sunday is also counted as unpaid leave.',
          deduction: '4 days deducted (Monday, Wednesday, Friday, Sunday)'
        }
      ]
    },
    {
      id: 'point11-examples',
      title: 'Point 11 - Carry Forward Leave Examples',
      explanation: 'When carried-forward leave is used, the Weekly Leave Limit in Point 5 does not apply. Sundays and official holidays falling within a carried-forward leave period are not deducted from salary and are not counted as consumed days from the carried-forward balance.',
      examples: [
        {
          number: '11.1',
          title: 'Weekly Limit Not Applicable',
          scenario: 'An employee has 5 days of carried-forward leave. They apply for leave from Thursday to Monday (5 days), which includes a Sunday.',
          application: 'Because the leave is taken from carried-forward balance, Point 5 does not apply. Sunday remains paid and is not counted against leave balance.',
          deduction: 'No deduction for Sunday'
        },
        {
          number: '11.2',
          title: 'Monthly vs Carried-Forward Leave Comparison',
          scenario: 'Leave from Thursday to Monday with Sunday in between.',
          application: [
            'Scenario A (Monthly Entitlement): Sunday counted as unpaid leave, deducted from salary',
            'Scenario B (Carried-Forward): Sunday remains paid holiday, no deduction'
          ],
          deduction: 'Different treatment based on leave type'
        }
      ]
    }
  ];

  const currentSection = [...policySections, ...annexures].find(section => section.id === activeSection) || policySections[0];

  const handleDownloadPolicy = () => {
    // Create a simple text file instead of pretending it's a PDF
    const policyContent = `
EMPLOYEE LEAVE AND ATTENDANCE POLICY
Comprehensive guidelines for leave entitlements, attendance, and related procedures

Last Updated: ${new Date().toLocaleDateString()}

MAIN POLICY SECTIONS:
${policySections.map(section => `
${section.title}
${section.content.replace(/\*/g, '').replace(/##/g, '')}
`).join('\n')}

ANNEXURES:
${annexures.map(annexure => `
${annexure.title}
${annexure.content.replace(/\*/g, '').replace(/##/g, '')}
`).join('\n')}

IMPORTANT POLICY NOTES:
• This policy is subject to periodic review and may be updated at the company's discretion
• Non-compliance with these policies may result in disciplinary actions as per the company rules
• Employees are responsible for familiarizing themselves with this policy
• All leave applications must follow the prescribed process

For the most up-to-date version of this policy, please refer to the company portal or contact HR.
    `.trim();

    // Create a text file instead of PDF
    const blob = new Blob([policyContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Employee_Leave_Attendance_Policy.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Alternative: Open in new tab as printable HTML
  const handlePrintPolicy = () => {
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Employee Leave and Attendance Policy</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }
          h1 { color: #1f2937; border-bottom: 2px solid #3b82f6; padding-bottom: 10px; }
          h2 { color: #374151; margin-top: 30px; border-left: 4px solid #3b82f6; padding-left: 10px; }
          h3 { color: #4b5563; margin-top: 25px; }
          ul { margin: 10px 0; }
          li { margin: 5px 0; }
          .section { margin-bottom: 30px; }
          .notes { background: #fef3cd; padding: 20px; border-radius: 8px; margin: 20px 0; }
          @media print {
            body { margin: 20px; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <h1>Employee Leave and Attendance Policy</h1>
        <p><em>Comprehensive guidelines for leave entitlements, attendance, and related procedures</em></p>
        <p><strong>Last Updated:</strong> ${new Date().toLocaleDateString()}</p>

        <div class="section">
          <h2>Main Policy</h2>
          ${policySections.map(section => `
            <div class="policy-section">
              <h3>${section.title}</h3>
              <div>${section.content.split('\n').map(line => `<p>${line}</p>`).join('')}</div>
            </div>
          `).join('')}
        </div>

        <div class="section">
          <h2>Annexures</h2>
          ${annexures.map(annexure => `
            <div class="annexure">
              <h3>${annexure.title}</h3>
              <div>${annexure.content.split('\n').map(line => `<p>${line}</p>`).join('')}</div>
            </div>
          `).join('')}
        </div>

        <div class="notes">
          <h2>Important Policy Notes</h2>
          <ul>
            <li>This policy is subject to periodic review and may be updated at the company's discretion</li>
            <li>Non-compliance with these policies may result in disciplinary actions as per the company rules</li>
            <li>Employees are responsible for familiarizing themselves with this policy and seeking clarification from HR when needed</li>
            <li>All leave applications must follow the prescribed process outlined in Section 8</li>
          </ul>
        </div>

        <div class="no-print">
          <p><em>This document was generated on ${new Date().toLocaleString()}</em></p>
        </div>

        <script>
          window.onload = function() {
            window.print();
          }
        </script>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
    }
  };

  const renderContent = (content: string) => {
    return content.split('\n').map((line, index) => {
      if (line.startsWith('## ')) {
        return (
          <h3 key={index} className="text-lg font-semibold text-gray-900 mt-4 mb-2">
            {line.replace('## ', '')}
          </h3>
        );
      }
      if (line.startsWith('• ')) {
        return (
          <li key={index} className="flex items-start ml-4">
            <span className="mr-2">•</span>
            <span>{line.replace('• ', '')}</span>
          </li>
        );
      }
      if (line.trim() === '') {
        return <br key={index} />;
      }
      if (/^\d+\.\s+\*\*.*\*\*/.test(line)) {
        const parts = line.split(' – ');
        return (
          <p key={index} className="text-gray-700 mb-1">
            <strong>{parts[0]}</strong>
            {parts[1] && ` – ${parts[1]}`}
          </p>
        );
      }
      return (
        <p key={index} className="text-gray-700 mb-2">
          {line}
        </p>
      );
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Employee Leave and Attendance Policy</h1>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">
            Comprehensive guidelines for leave entitlements, attendance, and related procedures
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={handleDownloadPolicy}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors w-full sm:w-auto justify-center"
          >
            <Download className="h-4 w-4 mr-2" />
            Download TXT
          </button>
          <button
            onClick={handlePrintPolicy}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors w-full sm:w-auto justify-center"
          >
            <FileText className="h-4 w-4 mr-2" />
            Print View
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:w-1/4">
          <div className="bg-white rounded-lg shadow border border-gray-200 p-4 sticky top-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Policy Contents</h3>
            
            {/* Main Policy Sections */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">Main Policy</h4>
              <nav className="space-y-1">
                {policySections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-start px-3 py-2 text-sm font-medium rounded-lg transition-colors text-left ${
                      activeSection === section.id
                        ? 'bg-blue-100 text-blue-700 border border-blue-200'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span className="mr-3 mt-0.5 flex-shrink-0">{section.icon}</span>
                    <span className="flex-1 text-left">{section.title}</span>
                  </button>
                ))}
              </nav>
            </div>

            {/* Annexures */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">Annexures</h4>
              <nav className="space-y-1">
                {annexures.map((annexure) => (
                  <button
                    key={annexure.id}
                    onClick={() => setActiveSection(annexure.id)}
                    className={`w-full flex items-start px-3 py-2 text-sm font-medium rounded-lg transition-colors text-left ${
                      activeSection === annexure.id
                        ? 'bg-blue-100 text-blue-700 border border-blue-200'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span className="mr-3 mt-0.5 flex-shrink-0">{annexure.icon}</span>
                    <span className="flex-1 text-left">{annexure.title}</span>
                  </button>
                ))}
              </nav>
            </div>

            {/* Illustrative Examples */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">Examples</h4>
              <nav className="space-y-1">
                {illustrativeExamples.map((example) => (
                  <button
                    key={example.id}
                    onClick={() => setActiveSection(example.id)}
                    className={`w-full flex items-start px-3 py-2 text-sm font-medium rounded-lg transition-colors text-left ${
                      activeSection === example.id
                        ? 'bg-blue-100 text-blue-700 border border-blue-200'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <BookOpen className="h-4 w-4 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="flex-1 text-left">{example.title}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:w-3/4">
          {/* Policy Section Content */}
          {!illustrativeExamples.find(ex => ex.id === activeSection) && (
            <div className="bg-white rounded-lg shadow border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg mr-4">
                    {currentSection.icon}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{currentSection.title}</h2>
                    <p className="text-sm text-gray-600 mt-1">Employee Leave and Attendance Policy</p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="text-gray-700 leading-relaxed space-y-3">
                  {renderContent(currentSection.content)}
                </div>
              </div>
            </div>
          )}

          {/* Illustrative Examples Content */}
          {illustrativeExamples.map((exampleGroup) => (
            exampleGroup.id === activeSection && (
              <div key={exampleGroup.id} className="bg-white rounded-lg shadow border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center">
                    <BookOpen className="h-6 w-6 text-blue-600 mr-3" />
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">{exampleGroup.title}</h2>
                      <p className="text-sm text-gray-600 mt-1">Illustrative examples for policy interpretation</p>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  {/* Explanation */}
                  <div className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h3 className="font-semibold text-blue-900 mb-2">Explanation</h3>
                    <p className="text-blue-800 text-sm">{exampleGroup.explanation}</p>
                  </div>

                  {/* Examples */}
                  <div className="space-y-6">
                    {exampleGroup.examples.map((example) => (
                      <div key={example.number} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                        <div className="flex items-start justify-between mb-3">
                          <h4 className="font-semibold text-gray-900">
                            Example {example.number} - {example.title}
                          </h4>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                            {example.deduction}
                          </span>
                        </div>
                        
                        <div className="grid md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <h5 className="font-medium text-gray-700 mb-2">Scenario:</h5>
                            <p className="text-gray-600 bg-gray-50 p-3 rounded">{example.scenario}</p>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-700 mb-2">Application:</h5>
                            {Array.isArray(example.application) ? (
                              <div className="space-y-2">
                                {example.application.map((app, index) => (
                                  <p key={index} className="text-gray-600 bg-gray-50 p-3 rounded text-sm">
                                    {app}
                                  </p>
                                ))}
                              </div>
                            ) : (
                              <p className="text-gray-600 bg-gray-50 p-3 rounded">{example.application}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          ))}

          {/* Policy Notes */}
          <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <div className="flex">
              <AlertTriangle className="h-6 w-6 text-yellow-600 mr-4 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="text-lg font-semibold text-yellow-800 mb-3">Important Policy Notes</h4>
                <ul className="text-yellow-700 space-y-2 text-sm">
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>This policy is subject to periodic review and may be updated at the company's discretion</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Non-compliance with these policies may result in disciplinary actions as per the company rules</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>Employees are responsible for familiarizing themselves with this policy and seeking clarification from HR when needed</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>All leave applications must follow the prescribed process outlined in Section 8</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Quick Reference Card */}
          <div className="mt-6 grid md:grid-cols-2 gap-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h5 className="font-semibold text-green-800 mb-2">Key Entitlements</h5>
              <ul className="text-green-700 text-sm space-y-1">
                <li>• 2 leaves per calendar month</li>
                <li>• Carry forward unused leaves until Dec 31st</li>
                <li>• Overtime compensation as per policy</li>
                <li>• Official holidays as per Annexure A</li>
              </ul>
            </div>
            
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h5 className="font-semibold text-red-800 mb-2">Important Restrictions</h5>
              <ul className="text-red-700 text-sm space-y-1">
                <li>• Weekly leave limits apply (Section 5)</li>
                <li>• Compliance staff restricted dates (Annexure B)</li>
                <li>• Late arrival: 1.25x salary deduction</li>
                <li>• Same-day leave: Unapproved without justification</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeavePolicy;