import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  MessageCircle, Star, AlertTriangle, TrendingUp, 
  Download, ChevronDown
} from 'lucide-react';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';

const ALL_TEST_RESULTS = [
  { id: 1, name: 'Abebe K.', time: 'Oct 24, 11:30 AM', question: 'How to prevent lodging in Teff?', rating: 5, issue: 'ACCURACY', mode: 'VOICE', lang: 'ENGLISH' },
  { id: 2, name: 'Tigist M.', time: 'Oct 24, 11:30 AM', question: 'የጤፍን ምርት እንዴት መጨመር ይቻላል?', rating: 4, issue: '-', mode: 'TEXT', lang: 'AMHARIC' },
  { id: 3, name: 'Pari', time: 'Oct 24, 11:30 AM', question: 'How to prevent lodging in Teff?', rating: 4, issue: '-', mode: 'TEXT', lang: 'ENGLISH' },
  { id: 4, name: 'Dawit S.', time: 'Oct 24, 11:30 AM', question: 'የጤፍን ምርት እንዴት መጨመር ይቻላል?', rating: 5, issue: '-', mode: 'TEXT', lang: 'AMHARIC' },
  { id: 5, name: 'Selam W.', time: 'Oct 24, 11:30 AM', question: 'How to prevent lodging in Teff?', rating: 4, issue: '-', mode: 'VOICE', lang: 'ENGLISH' },
  { id: 6, name: 'Abebe K.', time: 'Oct 24, 11:30 AM', question: 'የጤፍን ምርት እንዴት መጨመር ይቻላል?', rating: 4, issue: '-', mode: 'TEXT', lang: 'AMHARIC' },
  { id: 7, name: 'Tigist M.', time: 'Oct 24, 11:30 AM', question: 'How to prevent lodging in Teff?', rating: 5, issue: '-', mode: 'TEXT', lang: 'ENGLISH' },
  { id: 8, name: 'Pari', time: 'Oct 24, 11:30 AM', question: 'የጤፍን ምርት እንዴት መጨመር ይቻላል?', rating: 4, issue: 'ACCURACY', mode: 'TEXT', lang: 'AMHARIC' },
  { id: 9, name: 'Dawit S.', time: 'Oct 24, 11:30 AM', question: 'How to prevent lodging in Teff?', rating: 4, issue: '-', mode: 'VOICE', lang: 'ENGLISH' },
  { id: 10, name: 'Selam W.', time: 'Oct 24, 11:30 AM', question: 'የጤፍን ምርት እንዴት መጨመር ይቻላል?', rating: 5, issue: '-', mode: 'TEXT', lang: 'AMHARIC' },
  { id: 11, name: 'Hagos T.', time: 'Oct 23, 10:15 AM', question: 'What is the best fertilizer for wheat?', rating: 3, issue: 'LATENCY', mode: 'VOICE', lang: 'ENGLISH' },
  { id: 12, name: 'Meron M.', time: 'Oct 23, 09:20 AM', question: 'የበቆሎ ተባይን እንዴት መከላከል ይቻላል?', rating: 5, issue: '-', mode: 'TEXT', lang: 'AMHARIC' },
  { id: 13, name: 'Elias B.', time: 'Oct 22, 14:40 PM', question: 'Optimal planting time for sorghum?', rating: 4, issue: '-', mode: 'TEXT', lang: 'ENGLISH' },
  { id: 14, name: 'Fikirte D.', time: 'Oct 22, 11:05 AM', question: 'የአፈር ማዳበሪያ አጠቃቀም', rating: 5, issue: '-', mode: 'VOICE', lang: 'AMHARIC' },
  { id: 15, name: 'Jemal H.', time: 'Oct 21, 16:30 PM', question: 'Where to buy quality seeds?', rating: 2, issue: 'ACCURACY', mode: 'TEXT', lang: 'ENGLISH' },
];

const DATA_THIS_MONTH = {
  metrics: { total: '1,284', avg: '4.2', issues: '86', voice: '342' },
  ratingData: [ { name: '1', value: 10 }, { name: '2', value: 15 }, { name: '3', value: 45 }, { name: '4', value: 120 }, { name: '5', value: 85 } ],
  timeData: [ { name: 'Oct 18', value: 65 }, { name: 'Oct 19', value: 80 }, { name: 'Oct 20', value: 50 }, { name: 'Oct 21', value: 95 }, { name: 'Oct 22', value: 110 }, { name: 'Oct 23', value: 85 }, { name: 'Oct 24', value: 125 } ],
  modeData: [ { name: 'Text', value: 65 }, { name: 'Voice', value: 35 } ],
  languageData: [ { name: 'Amharic', value: 70 }, { name: 'English', value: 30 } ]
};

const DATA_LAST_MONTH = {
  metrics: { total: '945', avg: '3.9', issues: '112', voice: '210' },
  ratingData: [ { name: '1', value: 20 }, { name: '2', value: 30 }, { name: '3', value: 60 }, { name: '4', value: 80 }, { name: '5', value: 50 } ],
  timeData: [ { name: 'Sep 18', value: 40 }, { name: 'Sep 19', value: 55 }, { name: 'Sep 20', value: 45 }, { name: 'Sep 21', value: 70 }, { name: 'Sep 22', value: 85 }, { name: 'Sep 23', value: 60 }, { name: 'Sep 24', value: 95 } ],
  modeData: [ { name: 'Text', value: 75 }, { name: 'Voice', value: 25 } ],
  languageData: [ { name: 'Amharic', value: 60 }, { name: 'English', value: 40 } ]
};

const PIE_COLORS_MODE = ['#3b82f6', '#a855f7'];
const PIE_COLORS_LANG = ['#f97316', '#22c55e'];

// Mock data generator helper
const generateMockData = (range) => {
  const seed = range.length;
  const metrics = {
    total: (1000 + seed * 150).toLocaleString(),
    avg: (3.5 + (seed % 15) / 10).toFixed(1),
    issues: (50 + seed * 5).toString(),
    voice: (200 + seed * 20).toString()
  };
  
  const ratingData = [
    { name: '1', value: 10 + seed * 2 },
    { name: '2', value: 15 + seed * 3 },
    { name: '3', value: 45 + seed * 5 },
    { name: '4', value: 120 + seed * 10 },
    { name: '5', value: 85 + seed * 8 }
  ];

  const timeData = Array.from({ length: 7 }, (_, i) => ({
    name: `Period ${i + 1}`,
    value: 50 + seed * 10 + Math.sin(i + seed) * 30
  }));

  const modeData = [
    { name: 'Text', value: 60 + (seed % 20) },
    { name: 'Voice', value: 40 - (seed % 20) }
  ];

  const languageData = [
    { name: 'Amharic', value: 70 - (seed % 15) },
    { name: 'English', value: 30 + (seed % 15) }
  ];

  return { metrics, ratingData, timeData, modeData, languageData };
};

function useOutsideAlerter(ref, callback) {
  useEffect(() => {
    function handleClickOutside(event) {
      if (ref.current && !ref.current.contains(event.target)) {
        callback();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [ref, callback]);
}

export default function Dashboard({ t }) {
  const [timeRange, setTimeRange] = useState('Month'); // Default to month
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [isDownloadDropdownOpen, setIsDownloadDropdownOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const dateDropdownRef = useRef(null);
  const downloadDropdownRef = useRef(null);

  const DATE_OPTIONS = [
    { key: 'day', label: t.day },
    { key: 'week', label: t.week },
    { key: 'month', label: t.month },
    { key: 'halfMonth', label: t.halfMonth },
    { key: 'quarter', label: t.quarter },
    { key: 'yearly', label: t.yearly },
    { key: 'customDate', label: t.customDate }
  ];

  const handleRangeChange = (rangeKey) => {
    setTimeRange(rangeKey);
    setIsDateDropdownOpen(false);
    setCurrentPage(1);
  };
  
  useOutsideAlerter(dateDropdownRef, () => setIsDateDropdownOpen(false));
  useOutsideAlerter(downloadDropdownRef, () => setIsDownloadDropdownOpen(false));

  const exportCSV = () => {
    const headers = ['Tester', 'Time', 'Question', 'Rating', 'Issue Type', 'Mode', 'Language'];
    const csvRows = ALL_TEST_RESULTS.map(row => 
      `"${row.name}","${row.time}","${row.question}",${row.rating},"${row.issue}","${row.mode}","${row.lang}"`
    );
    const csvContent = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `telemetry_data_${timeRange.toLowerCase()}.csv`;
    link.click();
    setIsDownloadDropdownOpen(false);
  };

  const exportPDF = () => {
    alert("PDF export started... (Simulated)");
    setIsDownloadDropdownOpen(false);
  };

  const currentStatData = useMemo(() => generateMockData(timeRange), [timeRange]);
  const itemsPerPage = 6;
  const totalPages = Math.ceil(ALL_TEST_RESULTS.length / itemsPerPage);
  
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return ALL_TEST_RESULTS.slice(start, start + itemsPerPage);
  }, [currentPage]);

  const handleNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const handlePrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const handlePageClick = (page) => setCurrentPage(page);

  return (
    <main className="dashboard-content">
      <div className="dashboard-inner">
        <div className="page-header">
          <div>
            <h1 className="page-title">{t.telemetryTitle}</h1>
            <div className="page-subtitle">{t.telemetrySub}</div>
          </div>
          <div className="header-actions">
            <div ref={dateDropdownRef} style={{ position: 'relative' }}>
              <button 
                className="dropdown-btn" 
                onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
              >
                {timeRange === 'Month' ? t.selectDateFilter : (DATE_OPTIONS.find(opt => opt.key === timeRange)?.label || timeRange)} <ChevronDown size={16} color="#64748b" />
              </button>
              {isDateDropdownOpen && (
                <div className="dropdown-menu">
                  {DATE_OPTIONS.map(opt => (
                    <button key={opt.key} className="dropdown-item" onClick={() => handleRangeChange(opt.key)}>{opt.label}</button>
                  ))}
                </div>
              )}
            </div>
            
            {timeRange === 'customDate' && (
              <div style={{ position: 'relative' }}>
                <input 
                  type="date" 
                  className="dropdown-btn" 
                  style={{ height: '40px', padding: '0 0.75rem' }}
                  onChange={(e) => setTimeRange(`Custom: ${e.target.value}`)}
                />
              </div>
            )}
            
            <div ref={downloadDropdownRef} style={{ position: 'relative' }}>
              <button className="export-btn" onClick={() => setIsDownloadDropdownOpen(!isDownloadDropdownOpen)}>
                <Download size={16} /> {t.download}
              </button>
              {isDownloadDropdownOpen && (
                <div className="dropdown-menu" style={{ right: 0, left: 'auto' }}>
                  <button className="dropdown-item" onClick={exportCSV}>{t.exportCsv}</button>
                  <button className="dropdown-item" onClick={exportPDF}>{t.exportPdf}</button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="metrics-grid">
          <div className="card">
            <div className="card-header">
              <div className="card-title">{t.totalTests}</div>
              <div className="metric-icon blue"><MessageCircle size={20} /></div>
            </div>
            <div className="metric-value">{currentStatData.metrics.total}</div>
          </div>
          <div className="card">
            <div className="card-header">
              <div className="card-title">{t.avgRating}</div>
              <div className="metric-icon green"><Star size={20} /></div>
            </div>
            <div className="metric-value">{currentStatData.metrics.avg}</div>
          </div>
          <div className="card">
            <div className="card-header">
              <div className="card-title">{t.issuesReported}</div>
              <div className="metric-icon orange"><AlertTriangle size={20} /></div>
            </div>
            <div className="metric-value">{currentStatData.metrics.issues}</div>
          </div>
          <div className="card">
            <div className="card-header">
              <div className="card-title">{t.voiceTests}</div>
              <div className="metric-icon purple"><TrendingUp size={20} /></div>
            </div>
            <div className="metric-value">{currentStatData.metrics.voice}</div>
          </div>
        </div>

        <div className="charts-grid">
          <div className="card">
            <div className="card-title mt-2" style={{ marginBottom: '1.5rem' }}>{t.ratingDist}</div>
            <div style={{ height: 200, width: '100%' }}>
              <ResponsiveContainer>
                <BarChart data={currentStatData.ratingData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} dy={10} 
                         tickFormatter={(val) => `${val} ★`} />
                  <YAxis tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'var(--bg-main)' }} contentStyle={{ backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border-light)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', color: 'var(--text-primary)' }} />
                  <Bar dataKey="value" fill="#fbbf24" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <div className="card-title mt-2" style={{ marginBottom: '1.5rem' }}>{t.testsOverTime}</div>
            <div style={{ height: 200, width: '100%' }}>
              <ResponsiveContainer>
                <LineChart data={currentStatData.timeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} dy={10} />
                  <YAxis tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border-light)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', color: 'var(--text-primary)' }} />
                  <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', strokeWidth: 2, r: 4, stroke: 'var(--bg-card)' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <div className="card-title mt-2" style={{ marginBottom: '0.5rem' }}>{t.modeUsage}</div>
            <div className="flex items-center justify-center flex-col" style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={currentStatData.modeData} innerRadius={50} outerRadius={70} stroke="none" dataKey="value">
                    {currentStatData.modeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS_MODE[index]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', color: 'var(--text-primary)' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-6 mt-2">
                <div className="flex items-center gap-2">
                  <div style={{ width: 16, height: 6, background: PIE_COLORS_MODE[0], borderRadius: 2 }}></div>
                  <span className="text-xs font-semibold text-secondary">Text</span>
                </div>
                <div className="flex items-center gap-2">
                  <div style={{ width: 16, height: 6, background: PIE_COLORS_MODE[1], borderRadius: 2 }}></div>
                  <span className="text-xs font-semibold text-secondary">Voice</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-title mt-2" style={{ marginBottom: '0.5rem' }}>{t.langUsage}</div>
            <div className="flex items-center justify-center flex-col" style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={currentStatData.languageData} innerRadius={50} outerRadius={70} stroke="none" dataKey="value">
                    {currentStatData.languageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS_LANG[index]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', color: 'var(--text-primary)' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-6 mt-2">
                <div className="flex items-center gap-2">
                  <div style={{ width: 16, height: 6, background: PIE_COLORS_LANG[0], borderRadius: 2 }}></div>
                  <span className="text-xs font-semibold text-secondary">Amharic</span>
                </div>
                <div className="flex items-center gap-2">
                  <div style={{ width: 16, height: 6, background: PIE_COLORS_LANG[1], borderRadius: 2 }}></div>
                  <span className="text-xs font-semibold text-secondary">English</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '40px' }}>
          <div className="card-title mt-2" style={{ marginBottom: '1.5rem' }}>{t.recentTests}</div>
          
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '22%' }}>{t.testerAndTime}</th>
                  <th style={{ width: '38%' }}>{t.question}</th>
                  <th style={{ width: '10%' }}>{t.rating}</th>
                  <th style={{ width: '10%' }}>{t.issueType}</th>
                  <th style={{ width: '8%' }}>{t.mode}</th>
                  <th style={{ width: '8%' }}>{t.language}</th>
                  <th style={{ width: '4%' }}>{t.action}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.map(row => (
                  <tr key={row.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="avatar">{row.name.charAt(0)}</div>
                        <div className="flex-col gap-1">
                          <span className="font-bold text-dark" style={{ color: 'var(--text-dark)' }}>{row.name}</span>
                          <span className="text-secondary text-xs font-medium">{row.time}</span>
                        </div>
                      </div>
                    </td>
                    <td><span className="text-primary font-medium" style={{ color: 'var(--text-primary)' }}>{row.question}</span></td>
                    <td>
                      <div className="flex items-center gap-1 font-bold text-dark" style={{ color: 'var(--text-dark)' }}>
                        {row.rating}
                        <Star size={14} fill="#fbbf24" color="#fbbf24" style={{ marginTop: '-1px' }} />
                      </div>
                    </td>
                    <td>
                      {row.issue === '-' ? <span className="text-muted">-</span> : <span className="badge badge-error">{row.issue}</span>}
                    </td>
                    <td>
                      <span className={`badge ${row.mode === 'TEXT' ? 'badge-text' : 'badge-voice'}`}>{row.mode}</span>
                    </td>
                    <td>
                      <span className={row.lang === 'ENGLISH' ? 'text-english' : 'text-amharic'}>{row.lang}</span>
                    </td>
                    <td>
                      <button className="action-btn">
                        <MessageCircle size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <div className="text-xs text-secondary font-medium">
              {t.showing} <strong className="text-dark" style={{ color: 'var(--text-dark)' }}>{(currentPage - 1) * itemsPerPage + 1}</strong> {t.to} <strong className="text-dark" style={{ color: 'var(--text-dark)' }}>{Math.min(currentPage * itemsPerPage, ALL_TEST_RESULTS.length)}</strong> {t.of} <strong className="text-dark" style={{ color: 'var(--text-dark)' }}>{ALL_TEST_RESULTS.length}</strong> {t.entries}
            </div>
            <div className="pagination-controls">
              <button className="page-btn" onClick={handlePrevPage} disabled={currentPage === 1}>{t.previous}</button>
              {[...Array(totalPages)].map((_, i) => (
                <button key={i} className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`} onClick={() => handlePageClick(i + 1)}>{i + 1}</button>
              ))}
              <button className="page-btn" onClick={handleNextPage} disabled={currentPage === totalPages}>{t.next}</button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
