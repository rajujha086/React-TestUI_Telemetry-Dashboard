import React, { useState } from 'react';
import {
  Search, CheckCircle2, ClipboardCheck, Star, Info, Send
} from 'lucide-react';

const REGIONS = ['AMHARA', 'OROMIA', 'TIGRAY', 'SNNPR', 'NATIONAL'];
const TOPICS = ['MANAGEMENT', 'CULTIVATION', 'HARVEST', 'DAIRY', 'STORAGE', 'SEEDING'];
const FILTERS = ['All', 'Teff', 'Maize', 'Wheat', 'Rice', 'Dairy', 'Beekeeping', 'Fish Farming'];

export default function TestUI({ t, isDark }) {
  const [activeTab, setActiveTab] = useState(1);
  const [selectedFilter, setSelectedFilter] = useState('All');

  const [currentPage, setCurrentPage] = useState(1);
  const [questionStatusMap, setQuestionStatusMap] = useState({});

  const UNIQUE_TITLES = Array.from(new Set(t.mockQuestions || []));
  const questionsList = UNIQUE_TITLES.map((title, i) => {
    const id = i + 1;
    return {
      id: id,
      title: title,
      subtitle: `${REGIONS[i % REGIONS.length]} • ${TOPICS[i % TOPICS.length]}`,
      time: `10:${(25 + (i % 30)).toString().padStart(2, '0')} AM`,
      status: questionStatusMap[id] || (i % 4 === 0 ? 'done' : 'pending')
    };
  });

  const totalSolved = questionsList.filter(q => q.status === 'done').length;
  const ITEMS_PER_PAGE = 10;

  const [chats, setChats] = useState({
    1: [
      { id: 1, type: 'user', text: UNIQUE_TITLES[0] || '', qIndex: 0, time: '10:25 AM' },
      { id: 2, type: 'bot', text: (t.mockAnswers && t.mockAnswers[0]) || '', qIndex: 0, showEvaluate: true, feedbacks: [] }
    ]
  });

  const chatMessages = chats[activeTab] || [];

  const setChatMessages = (updater) => {
    setChats(prev => ({
      ...prev,
      [activeTab]: typeof updater === 'function' ? updater(prev[activeTab] || []) : updater
    }));
  };

  const handleSelectQuestion = (q) => {
    setActiveTab(q.id);
    if (!chats[q.id]) {
      const questionIndex = q.id - 1; // Based on questionsList construction

      setChats(prev => ({
        ...prev,
        [q.id]: [
          { id: Date.now(), type: 'user', text: q.title, qIndex: questionIndex, time: q.time },
          { id: Date.now() + 1, type: 'bot', text: (t.mockAnswers && t.mockAnswers[questionIndex]) || '', qIndex: questionIndex, showEvaluate: true, feedbacks: [] }
        ]
      }));
    }
  };

  const [rating, setRating] = useState(0);
  const [selectedIssues, setSelectedIssues] = useState([]);
  const [notes, setNotes] = useState('');
  const [chatInput, setChatInput] = useState('');

  const toggleIssue = (issue) => {
    if (selectedIssues.includes(issue)) {
      setSelectedIssues(selectedIssues.filter(i => i !== issue));
    } else {
      setSelectedIssues([...selectedIssues, issue]);
    }
  };

  const handleSubmitEvaluation = (messageId) => {
    if (rating === 0) return; // Must provide at least a star rating

    // Create the feedback summary message
    let feedbackText = `Rated: ${rating}/5 stars.`;
    if (selectedIssues.length > 0) {
      feedbackText += ` Issues: ${selectedIssues.join(', ')}.`;
    }
    if (notes.trim()) {
      feedbackText += ` Notes: ${notes}`;
    }

    setChatMessages((prev) =>
      prev.map(msg => {
        if (msg.id === messageId) {
          return {
            ...msg,
            feedbacks: [...(msg.feedbacks || []), { id: Date.now(), text: feedbackText }]
          };
        }
        return msg;
      })
    );

    // Set question status to 'done' in the left sidebar dynamically
    setQuestionStatusMap(prev => ({ ...prev, [activeTab]: 'done' }));

    // Reset evaluate form
    setRating(0);
    setSelectedIssues([]);
    setNotes('');
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => {
      // Hide evaluate box on all older bot messages
      const updatedMessages = prev.map(msg =>
        msg.type === 'bot' ? { ...msg, showEvaluate: false } : msg
      );
      return [...updatedMessages, userMessage];
    });

    setChatInput('');

    // Simulate bot response so Evaluate box appears again at the end
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: 'bot',
          text: 'Thank you for your input! This is an automated response to simulate chat behavior.',
          showEvaluate: true,
          feedbacks: []
        }
      ]);
    }, 1000);
  };

  const getFilterKeywords = (filter) => {
    switch (filter) {
      case 'Beekeeping': return ['beekeep', 'bee', 'hive', 'honey', 'apiculture', 'comb'];
      case 'Fish Farming': return ['fish', 'tilapia', 'pond', 'aquaculture'];
      case 'Dairy': return ['dairy', 'cow', 'milk', 'calf', 'heifer', 'mastitis', 'colostrum', 'udder', 'cattle'];
      default: return [filter.toLowerCase()];
    }
  };

  const [searchTerm, setSearchTerm] = useState('');

  const filteredList = questionsList.filter(q => {
    const matchesFilter = selectedFilter === 'All' || (() => {
      const keywords = getFilterKeywords(selectedFilter);
      const textToSearch = (q.title + ' ' + q.subtitle).toLowerCase();
      return keywords.some(kw => textToSearch.includes(kw));
    })();

    const matchesSearch = q.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const totalPages = Math.ceil(filteredList.length / ITEMS_PER_PAGE);
  const paginatedList = filteredList.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return (
    <main className="testui-content">
      {/* Left Sidebar - Test Questions */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="status-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <h2 className="sidebar-title">{t.testQuestions}</h2>
            <div className="text-secondary font-bold" style={{ fontSize: '0.75rem', display: 'flex', gap: '4px' }}>
              <span>Status:</span>
              <span className="text-muted">{totalSolved}/{questionsList.length}</span>
            </div>
          </div>

          <div className="search-bar">
            <Search size={16} color="#94a3b8" />
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              className="search-input"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        <div className="filters-scroll">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              className={`filter-chip ${selectedFilter === filter ? 'active' : ''}`}
              onClick={() => {
                setSelectedFilter(filter);
                setCurrentPage(1);
              }}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="questions-list">
          {paginatedList.map((q) => (
            <div
              key={q.id}
              className={`question-item ${activeTab === q.id ? 'active' : ''}`}
              style={{ borderBottom: '1px solid var(--border-card)' }}
              onClick={() => handleSelectQuestion(q)}
            >
              <div className="q-title">{q.title}</div>
              <div className="q-meta mt-2">
                <span className="q-subtitle">{q.subtitle}</span>
                <span className="q-time">{q.time}</span>
              </div>
              <div className="status-icon">
                {q.status === 'done' ? (
                  <CheckCircle2 size={16} color="#22c55e" strokeWidth={2.5} />
                ) : (
                  <div style={{ width: 6, height: 6, background: '#fbbf24', borderRadius: '50%' }}></div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', padding: '16px', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
            <div className="text-xs text-secondary font-medium" style={{ fontSize: '0.75rem', textAlign: 'center' }}>
              {t.showing} <strong>{(currentPage - 1) * ITEMS_PER_PAGE + 1}</strong> {t.to} <strong>{Math.min(currentPage * ITEMS_PER_PAGE, filteredList.length)}</strong> {t.of} <strong>{filteredList.length}</strong> {t.entries}
            </div>
          </div>

          <div className="pagination-controls" style={{ display: 'flex', justifyContent: 'center', gap: '4px', width: '100%', flexWrap: 'wrap' }}>
            <button
              className="page-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              style={{ padding: '6px 8px', fontSize: '0.75rem' }}
            >
              {t.previous}
            </button>

            {Array.from({ length: Math.min(3, totalPages) }, (_, i) => {
              const pageNum = i + 1;
              return (
                <button
                  key={pageNum}
                  className={`page-btn ${currentPage === pageNum ? 'active' : ''}`}
                  onClick={() => setCurrentPage(pageNum)}
                  style={{
                    padding: '6px 10px',
                    fontSize: '0.75rem',
                    ...(currentPage === pageNum ? { backgroundColor: '#10b981', color: 'white', borderColor: '#10b981' } : { backgroundColor: 'var(--bg-top-nav)', color: 'var(--text-primary)', borderColor: 'var(--border-light)' })
                  }}
                >
                  {pageNum}
                </button>
              );
            })}

            {totalPages > 3 && (
              <>
                <button className="page-btn" style={{ color: '#94a3b8', border: 'none', padding: '6px', fontSize: '0.75rem' }}>...</button>
                <button
                  className={`page-btn ${currentPage === totalPages ? 'active' : ''}`}
                  onClick={() => setCurrentPage(totalPages)}
                  style={{
                    padding: '6px 10px',
                    fontSize: '0.75rem',
                    ...(currentPage === totalPages ? { backgroundColor: '#10b981', color: 'white', borderColor: '#10b981' } : {})
                  }}
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              className="page-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              style={{ padding: '6px 8px', fontSize: '0.75rem' }}
            >
              {t.next}
            </button>
          </div>
        </div>
      </aside>

      {/* Right Panel - Chat Area */}
      <section className="chat-area">
        <div className="chat-history">
          {chatMessages.map((msg) => {
            if (msg.type === 'user') {
              return (
                <div key={msg.id} className="chat-row user">
                  <div className="chat-label">{t.testInput || 'TEST INPUT'}</div>
                  <div className="bubble user">
                    {msg.qIndex !== undefined ? t.mockQuestions[msg.qIndex] : msg.text}
                  </div>
                  <span className="q-time mt-2">{msg.time}</span>
                </div>
              );
            } else {
              return (
                <div key={msg.id} className="chat-row bot">
                  <div className="bot-header">
                    <div className="bot-avatar">AI</div>
                    <div className="bot-name">{t.botResponseHeader || 'BOT RESPONSE'}</div>
                  </div>
                  <div className="bubble bot" style={{ marginBottom: '1rem', width: '100%', backgroundColor: isDark ? '#1e293b' : '#f8fafc' }}>
                    {msg.qIndex !== undefined ? t.mockAnswers[msg.qIndex] : msg.text}
                  </div>

                  {msg.feedbacks && msg.feedbacks.map(fb => (
                    <div key={fb.id} className="chat-row user" style={{ marginTop: '0.5rem', marginBottom: '1rem', alignSelf: 'flex-start', width: '100%' }}>
                      <div className="chat-label" style={{ color: '#10b981', alignSelf: 'flex-start' }}>SUBMITTED FEEDBACK</div>
                      <div className="bubble" style={{ backgroundColor: isDark ? 'rgba(16, 185, 129, 0.1)' : '#ecfdf5', border: `1px solid ${isDark ? '#065f46' : '#10b981'}`, color: isDark ? '#34d399' : '#065f46', borderRadius: '4px 16px 16px 16px', maxWidth: '80%' }}>
                        {fb.text}
                      </div>
                    </div>
                  ))}

                  {msg.showEvaluate && (
                    <div className="evaluate-box">
                      <div className="evaluate-header" style={{ marginBottom: '16px' }}>
                        <div className="eval-icon-box">
                          <ClipboardCheck size={14} strokeWidth={3} />
                        </div>
                        <div className="eval-title" style={{ fontSize: '16px', fontWeight: '900' }}>{t.evalTitle || 'EVALUATE THIS RESPONSE'}</div>
                      </div>

                      <div className="star-rating" style={{ marginBottom: rating > 0 && rating < 5 ? '24px' : '0' }}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={32}
                            color={rating >= star ? '#facc15' : (isDark ? '#475569' : '#e2e8f0')}
                            fill={rating >= star ? '#facc15' : 'transparent'}
                            style={{ cursor: 'pointer', marginRight: '4px' }}
                            onClick={() => setRating(star)}
                          />
                        ))}
                        <span className="star-label" style={{ fontSize: '14px', marginLeft: '16px', color: '#64748b', fontWeight: '800' }}>
                          {rating > 0 ? `${rating} OUT OF 5` : ''}
                        </span>
                      </div>

                      {rating > 0 && rating < 5 && (
                        <>
                          <div className="issue-section" style={{ marginBottom: '16px' }}>
                            <div style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', marginBottom: '12px', letterSpacing: '0.05em' }}>
                              DID YOU NOTICE ANY ISSUES? (OPTIONAL)
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                              {['INACCURATE INFO', 'GRAMMAR/SPELLING', 'INAPPROPRIATE TONE', 'BAD VOICE SYNTH', 'POOR AMHARIC TRANSLATION'].map(issue => (
                                <button
                                  key={issue}
                                  style={{
                                    padding: '6px 14px',
                                    borderRadius: '9999px',
                                    border: `1px solid ${selectedIssues.includes(issue) ? '#3b82f6' : 'var(--border-light)'}`,
                                    background: selectedIssues.includes(issue) ? (isDark ? '#1e3a8a' : '#eff6ff') : 'var(--bg-top-nav)',
                                    color: selectedIssues.includes(issue) ? (isDark ? '#93c5fd' : '#2563eb') : 'var(--text-secondary)',
                                    fontSize: '11px',
                                    fontWeight: '800',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    letterSpacing: '0.02em'
                                  }}
                                  onClick={() => toggleIssue(issue)}
                                >
                                  {issue}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div style={{ marginBottom: '16px' }}>
                            <textarea
                              style={{
                                width: '100%',
                                height: '100px',
                                padding: '12px 16px',
                                borderRadius: '8px',
                                border: '1px solid var(--border-light)',
                                resize: 'none',
                                fontSize: '14px',
                                color: 'var(--text-primary)',
                                fontFamily: 'inherit',
                                backgroundColor: 'var(--bg-textarea)'
                              }}
                              placeholder="Add specific notes or corrections..."
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                            ></textarea>
                          </div>
                        </>
                      )}

                      {rating > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                          <button
                            className="submit-next-btn"
                            style={{
                              padding: '10px 24px',
                              backgroundColor: '#10b981',
                              color: 'white',
                              fontWeight: '800',
                              fontSize: '13px',
                              borderRadius: '8px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              cursor: 'pointer',
                              border: 'none',
                              letterSpacing: '0.02em',
                              transition: 'filter 0.2s'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.filter = 'brightness(1.1)'}
                            onMouseOut={(e) => e.currentTarget.style.filter = 'none'}
                            onClick={() => handleSubmitEvaluation(msg.id)}
                          >
                            SUBMIT & NEXT {'>'}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            }
          })}
        </div>


        <div className="chat-input-container">
          <div className="chat-input-box">
            <Info size={18} color="#94a3b8" />
            <input
              type="text"
              placeholder={t.askQuestion || "Ask a question..."}
              className="chat-input"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSendChat();
                }
              }}
            />
            <button className="send-btn" onClick={handleSendChat}>
              <Send size={16} strokeWidth={2.5} />
            </button>
          </div>
          <div className="disclaimer">
            {t.disclaimer}
          </div>
        </div>
      </section>
    </main>
  );
}
