import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  MessageCircle, Star, AlertTriangle, TrendingUp,
  Download, ChevronDown, Filter, Search, Globe, Languages, X,
  Calendar, ChevronLeft, ChevronRight
} from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';

import male1 from './assets/avatars/male1.png';
import female1 from './assets/avatars/female1.png';
import male2 from './assets/avatars/male2.png';
import female2 from './assets/avatars/female2.png';
import male3 from './assets/avatars/male3.png';
import female3 from './assets/avatars/female3.png';
import male4 from './assets/avatars/male4.png';
import female4 from './assets/avatars/female4.png';

const AVATARS = [male1, female1, male3, female2, male2, female3, male4, female4, male1, female1];

const ALL_TEST_RESULTS = Array.from({ length: 60 }, (_, i) => {
  const names = ['Abebe K.', 'Tigist M.', 'Dawit S.', 'Selam W.', 'Hagos T.', 'Meron M.', 'Elias B.', 'Fikirte D.', 'Jemal H.', 'Aster G.'];
  const questions = [
    'How to prevent lodging in Teff?',
    'የጤፍን ምርት እንዴት መጨመር ይቻላል?',
    'What is the best fertilizer for wheat?',
    'የበቆሎ ተባይን እንዴት መከላከል ይቻላል?',
    'Optimal planting time for sorghum?',
    'የአፈር ማዳበሪያ አጠቃቀም',
    'Where to buy quality seeds?',
    'Irrigation tips for dry season',
    'Best crop rotation for barley',
    'How to store harvest safely?'
  ];
  const issues = ['ACCURACY', '-', 'LATENCY', '-', 'UI BUG', '-', '-', 'ACCURACY', '-', '-'];
  const modes = ['VOICE', 'TEXT', 'TEXT', 'VOICE', 'TEXT'];
  const langs = ['ENGLISH', 'AMHARIC', 'ENGLISH', 'AMHARIC', 'ENGLISH'];

  return {
    id: i + 1,
    name: names[i % names.length],
    avatar: AVATARS[i % AVATARS.length],
    time: `March ${19 - Math.floor(i / 10)}, 2026, ${10 + (i % 12)}:${(10 + (i % 50)).toString().padStart(2, '0')} AM`,
    qIndex: i % 10, // Store index of the mock question
    rating: (i % 5) + 1,
    issue: issues[i % issues.length],
    mode: modes[i % modes.length],
    lang: langs[i % langs.length]
  };
});

const DATA_THIS_MONTH = {
  metrics: { total: '1,284', avg: '4.2', issues: '86', voice: '342' },
  ratingData: [{ name: '1', value: 10 }, { name: '2', value: 15 }, { name: '3', value: 45 }, { name: '4', value: 120 }, { name: '5', value: 85 }],
  timeData: [{ name: 'Oct 18', value: 65 }, { name: 'Oct 19', value: 80 }, { name: 'Oct 20', value: 50 }, { name: 'Oct 21', value: 95 }, { name: 'Oct 22', value: 110 }, { name: 'Oct 23', value: 85 }, { name: 'Oct 24', value: 125 }],
  modeData: [{ name: 'Text', value: 65 }, { name: 'Voice', value: 35 }],
  languageData: [{ name: 'Amharic', value: 70 }, { name: 'English', value: 30 }]
};

const DATA_LAST_MONTH = {
  metrics: { total: '945', avg: '3.9', issues: '112', voice: '210' },
  ratingData: [{ name: '1', value: 20 }, { name: '2', value: 30 }, { name: '3', value: 60 }, { name: '4', value: 80 }, { name: '5', value: 50 }],
  timeData: [{ name: 'Sep 18', value: 40 }, { name: 'Sep 19', value: 55 }, { name: 'Sep 20', value: 45 }, { name: 'Sep 21', value: 70 }, { name: 'Sep 22', value: 85 }, { name: 'Sep 23', value: 60 }, { name: 'Sep 24', value: 95 }],
  modeData: [{ name: 'Text', value: 75 }, { name: 'Voice', value: 25 }],
  languageData: [{ name: 'Amharic', value: 60 }, { name: 'English', value: 40 }]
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
  const [timeRange, setTimeRange] = useState('thisMonth'); // Default to this month
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [isDownloadDropdownOpen, setIsDownloadDropdownOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedChat, setSelectedChat] = useState(null);
  const [tableSearch, setTableSearch] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const dateDropdownRef = useRef(null);
  const downloadDropdownRef = useRef(null);

  const DATE_OPTIONS = [
    { key: 'today', label: t.today },
    { key: 'yesterday', label: t.yesterday },
    { key: 'thisWeek', label: t.thisWeek },
    { key: 'thisMonth', label: t.thisMonth },
    { key: 'thisQuarter', label: t.thisQuarter }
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

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const currentStatData = useMemo(() => generateMockData(timeRange), [timeRange]);
  const itemsPerPage = 10;

  const filteredTableData = useMemo(() => {
    let results = ALL_TEST_RESULTS.filter(row =>
      row.name.toLowerCase().includes(tableSearch.toLowerCase()) ||
      t.mockQuestions[row.qIndex].toLowerCase().includes(tableSearch.toLowerCase())
    );

    if (sortConfig.key) {
      results.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return results;
  }, [tableSearch, sortConfig]);

  const totalPages = Math.ceil(filteredTableData.length / itemsPerPage);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTableData.slice(start, start + itemsPerPage);
  }, [currentPage, filteredTableData]);

  const handleNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  const handlePrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const handlePageClick = (page) => setCurrentPage(page);

  const openChatModal = (chat) => {
    setSelectedChat(chat);
    setIsModalOpen(true);
  };

  return (
    <main className="dashboard-content">
      <div className="dashboard-inner">
        <header className="page-header">
          <div>
            <div className="page-subtitle">{t.telemetrySub}</div>
            <h1 className="page-title">{t.telemetryTitle}</h1>
          </div>
          <div className="header-actions">
            <div ref={dateDropdownRef}>
              <button 
                className="dropdown-btn date-filter-btn" 
                onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
              >
                <div className="flex items-center gap-2">
                  <Calendar size={18} color="#64748b" />
                  {DATE_OPTIONS.find(opt => opt.key === timeRange)?.label || t.selectDateFilter}
                </div>
                <ChevronDown size={16} color="#64748b" />
              </button>
              {isDateDropdownOpen && (
                <div className="dropdown-menu">
                  {DATE_OPTIONS.map(opt => (
                    <button key={opt.key} className="dropdown-item" onClick={() => handleRangeChange(opt.key)}>
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div ref={downloadDropdownRef}>
              <button 
                className="export-btn" 
                onClick={() => setIsDownloadDropdownOpen(!isDownloadDropdownOpen)}
              >
                <Download size={18} />
                {t.download}
                <ChevronDown size={14} />
              </button>
              {isDownloadDropdownOpen && (
                <div className="dropdown-menu">
                  <button className="dropdown-item" onClick={exportCSV}>{t.exportCsv}</button>
                  <button className="dropdown-item" onClick={exportPDF}>{t.exportPdf}</button>
                </div>
              )}
            </div>
          </div>
        </header>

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
                  <Tooltip cursor={{ fill: 'var(--bg-table)' }} contentStyle={{ backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border-light)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', color: 'var(--text-primary)' }} />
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
          <div className="flex justify-between items-center mb-6" style={{ marginBottom: '20px' }}>
            <div className="card-title mt-2">{t.recentTests}</div>
            <div className="flex items-center gap-3">
              <div className="search-bar" style={{ margin: 0, padding: '0.4rem 0.8rem', width: '220px', minHeight: '36px' }}>
                <Search size={16} color="#94a3b8" />
                <input 
                  type="text" 
                  placeholder="Search tests..." 
                  className="search-input"
                  style={{ padding: 0 }}
                  value={tableSearch}
                  onChange={(e) => { setTableSearch(e.target.value); setCurrentPage(1); }}
                />
              </div>
            </div>
          </div>

          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '22%', cursor: 'pointer' }} onClick={() => handleSort('name')}>
                    <div className="flex items-center gap-2">{t.testerAndTime} <Filter size={12} color={sortConfig.key === 'name' ? "#3b82f6" : "#94a3b8"} /></div>
                  </th>
                  <th style={{ width: '38%', cursor: 'pointer' }} onClick={() => handleSort('question')}>
                    <div className="flex items-center gap-2">{t.question} <Filter size={12} color={sortConfig.key === 'question' ? "#3b82f6" : "#94a3b8"} /></div>
                  </th>
                  <th style={{ width: '10%', cursor: 'pointer' }} onClick={() => handleSort('rating')}>
                    <div className="flex items-center gap-2">{t.rating} <Filter size={12} color={sortConfig.key === 'rating' ? "#3b82f6" : "#94a3b8"} /></div>
                  </th>
                  <th style={{ width: '10%', cursor: 'pointer' }} onClick={() => handleSort('issue')}>
                    <div className="flex items-center gap-2">{t.issueType} <Filter size={12} color={sortConfig.key === 'issue' ? "#3b82f6" : "#94a3b8"} /></div>
                  </th>
                  <th style={{ width: '8%', cursor: 'pointer' }} onClick={() => handleSort('mode')}>
                    <div className="flex items-center gap-2">{t.mode} <Filter size={12} color={sortConfig.key === 'mode' ? "#3b82f6" : "#94a3b8"} /></div>
                  </th>
                  <th style={{ width: '8%', cursor: 'pointer' }} onClick={() => handleSort('lang')}>
                    <div className="flex items-center gap-2">{t.language} <Filter size={12} color={sortConfig.key === 'lang' ? "#3b82f6" : "#94a3b8"} /></div>
                  </th>
                  <th style={{ width: '4%' }}>{t.action}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.map(row => (
                  <tr key={row.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="avatar" style={{ overflow: 'hidden' }}>
                          <img src={row.avatar} alt={row.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div className="flex-col gap-1">
                          <span className="font-bold text-dark" style={{ color: 'var(--text-dark)' }}>{row.name}</span>
                          <span className="text-secondary text-xs font-medium">{row.time}</span>
                        </div>
                      </div>
                    </td>
                    <td><span className="text-primary font-medium" style={{ color: 'var(--text-primary)' }}>{t.mockQuestions[row.qIndex]}</span></td>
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
                      <div className="flex items-center gap-2">
                        {row.lang === 'ENGLISH' ? <Globe size={18} color="#3b82f6" strokeWidth={2.5} /> : <Languages size={18} color="#10b981" strokeWidth={2.5} />}
                        <span className={row.lang === 'ENGLISH' ? 'text-english' : 'text-amharic'}>{row.lang}</span>
                      </div>
                    </td>
                    <td>
                      <button className="action-btn" onClick={() => openChatModal(row)}>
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
            <div className="pagination-controls" style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'nowrap' }}>
              <button className="page-btn" onClick={handlePrevPage} disabled={currentPage === 1} title={t.previous}>
                <ChevronLeft size={16} />
              </button>
              {(() => {
                const pages = [];
                const threshold = 7;
                
                if (totalPages <= threshold) {
                  for (let i = 1; i <= totalPages; i++) pages.push(i);
                } else {
                  for (let i = 1; i <= 5; i++) pages.push(i);
                }

                return pages.map((p) => (
                  <button
                    key={p}
                    className={`page-btn ${currentPage === p ? 'active' : ''}`}
                    onClick={() => handlePageClick(p)}
                    style={{ minWidth: '32px' }}
                  >
                    {p}
                  </button>
                ));
              })()}

              {totalPages > 7 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <input
                    type="number"
                    min="1"
                    max={totalPages}
                    placeholder="..."
                    className="page-input"
                    style={{
                      width: '38px',
                      height: '32px',
                      borderRadius: '6px',
                      border: '1px solid var(--border-light)',
                      textAlign: 'center',
                      fontSize: '0.75rem',
                      background: 'var(--bg-top-nav)',
                      color: 'var(--text-primary)',
                      margin: '0 2px',
                      padding: '0 2px'
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const val = parseInt(e.target.value);
                        if (val >= 1 && val <= totalPages) {
                          handlePageClick(val);
                          e.target.value = '';
                        }
                      }
                    }}
                  />
                  {currentPage > 5 && currentPage < totalPages && (
                    <button className="page-btn active" style={{ minWidth: '32px' }}>{currentPage}</button>
                  )}
                  <span style={{ color: '#94a3b8', fontSize: '0.875rem' }}>..</span>
                  <button
                    className={`page-btn ${currentPage === totalPages ? 'active' : ''}`}
                    onClick={() => handlePageClick(totalPages)}
                    style={{ minWidth: '32px' }}
                  >
                    {totalPages}
                  </button>
                </div>
              )}
              <button className="page-btn" onClick={handleNextPage} disabled={currentPage === totalPages} title={t.next}>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Log Modal */}
      {isModalOpen && selectedChat && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="chat-log-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header" style={{ padding: '24px 30px', borderBottom: '1px solid var(--border-light)' }}>
              <div className="modal-header-left">
                <div className="modal-title-group">
                  <div className="flex items-center gap-3">
                    <h2 className="modal-name">{selectedChat.name}</h2>
                    <div className="stars-group" style={{ display: 'flex', gap: '2px' }}>
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={16} fill={i < selectedChat.rating ? "#fbbf24" : "none"} color={i < selectedChat.rating ? "#fbbf24" : "#e2e8f0"} />
                      ))}
                    </div>
                  </div>
                  <p style={{ color: '#64748b', fontSize: '13px', marginTop: '6px', fontWeight: '500' }}>{selectedChat.time}</p>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', cursor: 'pointer', padding: '10px', borderRadius: '10px', color: '#64748b', transition: 'all 0.2s' }}>
                <X size={20} strokeWidth={2.5} />
              </button>
            </div>

            <div className="modal-body" style={{ padding: '30px', maxHeight: '500px', overflowY: 'auto' }}>
              <div className="chat-log-bubble-user">
                <div className="chat-log-user-info">
                  <span style={{ fontWeight: '700', fontSize: '12px' }}>{selectedChat.name}</span>
                  <div className="chat-log-user-avatar" style={{ width: '28px', height: '28px', fontSize: '12px', overflow: 'hidden' }}>
                    <img src={selectedChat.avatar} alt={selectedChat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                </div>
                <div className="user-bubble-content">
                  <div style={{ lineHeight: '1.5' }}>{t.mockQuestions[selectedChat.qIndex]}</div>
                  <div style={{ fontSize: '10px', opacity: 0.6, marginTop: '8px', textAlign: 'right', fontWeight: '600' }}>{selectedChat.time}</div>
                </div>
              </div>

              <div className="chat-log-bubble-ai">
                <div className="chat-log-ai-label">
                  <div className="ai-icon-small">AI</div>
                  <span className="ai-label-text">AGRIBOT RESPONSE</span>
                </div>
                <div className="ai-bubble-content">
                  <div style={{ lineHeight: '1.5' }}>I can certainly help with that! Based on the telemetry, you should focus on moisture retention and nitrogen balance.</div>
                  <div style={{ fontSize: '10px', opacity: 0.6, marginTop: '8px', fontWeight: '600' }}>{selectedChat.time}</div>
                </div>
              </div>

              <div className="chat-log-bubble-user" style={{ marginTop: '2rem' }}>
                <div className="chat-log-user-info">
                  <span style={{ fontWeight: '700', fontSize: '12px' }}>{selectedChat.name}</span>
                  <div className="chat-log-user-avatar" style={{ width: '28px', height: '28px', fontSize: '12px' }}>{selectedChat.name.charAt(0)}</div>
                </div>
                <div className="user-bubble-content">
                  <div style={{ lineHeight: '1.5' }}>Yes, please specify the nitrogen ratio for the current soil type?</div>
                  <div style={{ fontSize: '10px', opacity: 0.6, marginTop: '8px', textAlign: 'right', fontWeight: '600' }}>{selectedChat.time}</div>
                </div>
              </div>

              <div className="chat-log-bubble-ai">
                <div className="chat-log-ai-label">
                  <div className="ai-icon-small">AI</div>
                  <span className="ai-label-text">AGRIBOT RESPONSE</span>
                </div>
                <div className="ai-bubble-content">
                  <div style={{ lineHeight: '1.5' }}>For your current soil profile, use a 3:1 ratio. This is a real-time response based on telemetry.</div>
                  <div style={{ fontSize: '10px', opacity: 0.6, marginTop: '8px', fontWeight: '600' }}>{selectedChat.time}</div>
                </div>
              </div>
            </div>

            <div className="modal-footer" style={{ padding: '20px 30px', justifyContent: 'flex-end' }}>
              <div className="meta-pill" style={{ textTransform: 'uppercase', fontLetterSpacing: '1px' }}>
                {selectedChat.mode} • {selectedChat.lang}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
