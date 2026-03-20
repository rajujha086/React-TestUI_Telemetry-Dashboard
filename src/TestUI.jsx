import React, { useState } from 'react';
import {
  Search, CheckCircle2, ClipboardCheck, Star, Info, Send, X, MessageCircle,
  ChevronLeft, ChevronRight
} from 'lucide-react';

const REGIONS = ['AMHARA', 'OROMIA', 'TIGRAY', 'SNNPR', 'NATIONAL'];
const TOPICS = ['MANAGEMENT', 'CULTIVATION', 'HARVEST', 'DAIRY', 'STORAGE', 'SEEDING'];
const FILTERS = ['All', 'Teff', 'Maize', 'Wheat', 'Rice', 'Dairy', 'Beekeeping', 'Fish Farming'];

export default function TestUI({ t, isDark }) {
  const [activeTab, setActiveTab] = useState(1);
  const [selectedFilter, setSelectedFilter] = useState('All');

  const [currentPage, setCurrentPage] = useState(1);
  const [questionStatusMap, setQuestionStatusMap] = useState({});
  const [questionTimeMap, setQuestionTimeMap] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedChat, setSelectedChat] = useState(null);

  const UNIQUE_TITLES = Array.from(new Set(t.mockQuestions || []));
  const questionsList = UNIQUE_TITLES.map((title, i) => {
    const id = i + 1;
    return {
      id: id,
      title: title,
      subtitle: `${REGIONS[i % REGIONS.length]} • ${TOPICS[i % TOPICS.length]}`,
      time: questionTimeMap[id] || `March ${19 - (i % 7)}, 2026, 10:${(25 + (i % 30)).toString().padStart(2, '0')} AM`,
      status: questionStatusMap[id] || (i % 4 === 0 ? 'done' : 'pending')
    };
  });

  const totalSolved = questionsList.filter(q => q.status === 'done').length;
  const ITEMS_PER_PAGE = 8;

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

  const openChatModal = (q) => {
    setSelectedChat(q);
    setIsModalOpen(true);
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

    // Set question status and time in the left sidebar dynamically
    const now = new Date();
    const dateStr = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(now);
    const timeStr = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });
    const fullTimeStr = `${dateStr}, ${timeStr}`;
    setQuestionStatusMap(prev => ({ ...prev, [activeTab]: 'done' }));
    setQuestionTimeMap(prev => ({ ...prev, [activeTab]: fullTimeStr }));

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
          <div className="status-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h2 className="sidebar-title">{t.testQuestions}</h2>
            <div className="status-badge" style={{ background: 'var(--bg-table)', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', color: 'var(--text-secondary)', fontWeight: '800', border: '1px solid var(--border-light)', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
              Status: <span style={{ color: '#10b981' }}>{totalSolved}</span>/{questionsList.length}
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

        <div className="questions-list" style={{ marginTop: '1rem' }}>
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
              <div className="status-icon" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button 
                  className="action-btn-small" 
                  onClick={(e) => { e.stopPropagation(); openChatModal(q); }}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', padding: 0 }}
                >
                  <MessageCircle size={14} />
                </button>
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
          </div>          <div className="pagination-controls" style={{ display: 'flex', justifyContent: 'center', gap: '2px', width: '100%', flexWrap: 'nowrap', alignItems: 'center' }}>
            <button
              className="page-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              style={{ padding: '6px', fontSize: '0.75rem', display: 'flex', alignItems: 'center' }}
              title={t.previous}
            >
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
                  onClick={() => setCurrentPage(p)}
                  style={{
                    padding: '6px',
                    minWidth: '28px',
                    fontSize: '0.75rem',
                    ...(currentPage === p ? { backgroundColor: '#10b981', color: 'white', borderColor: '#10b981' } : { backgroundColor: 'var(--bg-top-nav)', color: 'var(--text-primary)', borderColor: 'var(--border-light)' })
                  }}
                >
                  {p}
                </button>
              ));
            })()}

            {totalPages > 7 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flexWrap: 'nowrap' }}>
                <input
                  type="number"
                  min="1"
                  max={totalPages}
                  placeholder="..."
                  style={{
                    width: '32px',
                    height: '28px',
                    borderRadius: '4px',
                    border: '1px solid var(--border-light)',
                    textAlign: 'center',
                    fontSize: '0.7rem',
                    background: 'var(--bg-top-nav)',
                    color: 'var(--text-primary)',
                    padding: '0 2px'
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const val = parseInt(e.target.value);
                      if (val >= 1 && val <= totalPages) {
                        setCurrentPage(val);
                        e.target.value = '';
                      }
                    }
                  }}
                />
                {currentPage > 5 && currentPage < totalPages && (
                  <button 
                    className="page-btn active"
                    style={{ padding: '6px', minWidth: '28px', fontSize: '0.75rem', backgroundColor: '#10b981', color: 'white', borderColor: '#10b981' }}
                  >
                    {currentPage}
                  </button>
                )}
                <span style={{ color: '#94a3b8', fontSize: '0.7rem' }}>..</span>
                <button
                  className={`page-btn ${currentPage === totalPages ? 'active' : ''}`}
                  onClick={() => setCurrentPage(totalPages)}
                  style={{
                    padding: '6px',
                    minWidth: '28px',
                    fontSize: '0.75rem',
                    ...(currentPage === totalPages ? { backgroundColor: '#10b981', color: 'white', borderColor: '#10b981' } : { backgroundColor: 'var(--bg-top-nav)', color: 'var(--text-primary)', borderColor: 'var(--border-light)' })
                  }}
                >
                  {totalPages}
                </button>
              </div>
            )}

            <button
              className="page-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              style={{ padding: '6px', fontSize: '0.75rem', display: 'flex', alignItems: 'center' }}
              title={t.next}
            >
              <ChevronRight size={16} />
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
                  <div className="bubble bot" style={{ marginBottom: '1rem', width: '100%', backgroundColor: 'var(--bg-textarea)', border: '1px solid var(--border-light)' }}>
                    {msg.qIndex !== undefined ? t.mockAnswers[msg.qIndex] : msg.text}
                  </div>

                  {msg.feedbacks && msg.feedbacks.map(fb => (
                    <div key={fb.id} className="chat-row user" style={{ marginTop: '0.5rem', marginBottom: '1rem', alignSelf: 'flex-start', width: '100%' }}>
                      <div className="chat-label" style={{ color: '#10b981', alignSelf: 'flex-start' }}>SUBMITTED FEEDBACK</div>
                      <div className="bubble" style={{
                        backgroundColor: '#ecfdf5',
                        border: '1px solid #10b981',
                        color: '#059669',
                        borderRadius: '4px 16px 16px 16px',
                        maxWidth: '80%',
                        fontWeight: '700'
                      }}>
                        {fb.text}
                      </div>
                    </div>
                  ))}

                  {msg.showEvaluate && (
                    <div className="evaluate-box">
                      <div className="evaluate-header">
                        <div className="eval-icon-box">
                          <ClipboardCheck size={14} strokeWidth={3} />
                        </div>
                        <div className="eval-title">{t.evalTitle || 'EVALUATE THIS RESPONSE'}</div>
                      </div>

                      <div className={`star-rating ${rating > 0 && rating < 5 ? 'active-rating' : ''}`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={32}
                            className={`star-icon ${rating >= star ? 'filled' : ''}`}
                            onClick={() => setRating(star)}
                          />
                        ))}
                        <span className="star-label">
                          {rating > 0 ? `${rating} OUT OF 5` : ''}
                        </span>
                      </div>

                      {rating > 0 && rating < 5 && (
                        <>
                          <div className="issue-section">
                            <div className="issue-label">
                              DID YOU NOTICE ANY ISSUES? (OPTIONAL)
                            </div>
                            <div className="issue-tags">
                              {['INACCURATE INFO', 'GRAMMAR/SPELLING', 'INAPPROPRIATE TONE', 'BAD VOICE SYNTH', 'POOR AMHARIC TRANSLATION'].map(issue => (
                                <button
                                  key={issue}
                                  className={`issue-tag ${selectedIssues.includes(issue) ? 'active' : ''}`}
                                  onClick={() => toggleIssue(issue)}
                                >
                                  {issue}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="notes-section">
                            <textarea
                              className="notes-textarea"
                              placeholder="Add specific notes or corrections..."
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                            ></textarea>
                          </div>
                        </>
                      )}

                      {rating > 0 && (
                        <div className="submit-actions">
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

      {/* Chat Log Modal */}
      {isModalOpen && selectedChat && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="chat-log-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-header-left">
                <div className="modal-icon-circle">
                  <MessageCircle size={24} />
                </div>
                <div className="modal-title-group">
                  <h2>TEST CHAT LOG</h2>
                  <p>USER • {selectedChat.time}</p>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={24} />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="chat-log-bubble-user">
                <div className="chat-log-user-info">
                  <span>USER</span>
                  <div className="chat-log-user-avatar" style={{ background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold' }}>U</div>
                </div>
                <div className="user-bubble-content">
                  {selectedChat.title}
                </div>
              </div>

              <div className="chat-log-bubble-ai">
                <div className="chat-log-ai-label">
                  <div className="ai-icon-small">AI</div>
                  <span className="ai-label-text">AGRIBOT RESPONSE</span>
                </div>
                <div className="ai-bubble-content">
                  Based on the telemetry for your current crop, you should ensure proper nitrogen levels and soil moisture during planting. 
                  Would you like a specific fertilization schedule?
                </div>
              </div>

              <div className="chat-log-bubble-user" style={{ marginTop: '1.5rem' }}>
                <div className="chat-log-user-info">
                  <span>USER</span>
                  <div className="chat-log-user-avatar" style={{ background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold' }}>U</div>
                </div>
                <div className="user-bubble-content">
                  Yes, please provide the schedule for the next 4 weeks.
                </div>
              </div>

              <div className="chat-log-bubble-ai">
                <div className="chat-log-ai-label">
                  <div className="ai-icon-small">AI</div>
                  <span className="ai-label-text">AGRIBOT RESPONSE</span>
                </div>
                <div className="ai-bubble-content">
                  This is a real-time response based on telemetry. For the next 4 weeks, apply Urea at 100kg/ha in Week 2, and ensure irrigation every 4-5 days if no rainfall occurs.
                </div>
              </div>
            </div>

            <div className="modal-footer" style={{ padding: '20px 30px', justifyContent: 'flex-end' }}>
              <div className="meta-pill">
                TEXT • AMHARIC
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
