import { useState, useEffect, useRef, useCallback, memo, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { getExamById, getAnswerSheetById, getAnswerSheets, evaluateSheet, getExams } from '../data/mockData';
import {
    subjects as pdfSubjects, scienceMarks, scienceAIEvaluation, generateEmptyMarks,
    scienceDocTabs, sciencePageMap,
} from '../data/evaluationData';
import AIAssistPanel from '../components/AIAssistPanel';
import FRCheckPanel from '../components/FRCheckPanel';
import {
    ArrowLeft, ChevronLeft, ChevronRight, Save, Check, X, Type,
    Highlighter, Underline, FileText, Maximize2, Minimize2, ChevronDown,
    BookOpen, ClipboardList, Sparkles, Trash2,
} from 'lucide-react';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

// ─── Stable PDF Viewer (memo prevents re-renders from parent state) ───
const StablePdfViewer = memo(function StablePdfViewer({
    file, isFullscreen, onLoadSuccess, pageRefs, annotations, activeTool,
    onAddAnnotation, onMoveAnnotation, onRemoveAnnotation,
}) {
    const [numPagesLocal, setNumPagesLocal] = useState(null);
    const scrollContainerRef = useRef(null);

    const handleLoadSuccess = useCallback(({ numPages: n }) => {
        setNumPagesLocal(n);
        onLoadSuccess(n);
    }, [onLoadSuccess]);

    return (
        <div ref={scrollContainerRef}
            className={`overflow-y-auto ${isFullscreen ? 'h-[calc(100vh-48px)]' : 'flex-1'}`}
            style={{ background: '#525659' }}>
            <Document
                file={file}
                onLoadSuccess={handleLoadSuccess}
                loading={
                    <div className="flex items-center justify-center py-20">
                        <div className="text-center">
                            <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                            <p className="text-xs text-white/70 font-medium">Loading PDF...</p>
                        </div>
                    </div>
                }
                error={
                    <div className="flex items-center justify-center py-20">
                        <div className="text-center">
                            <p className="text-sm text-white/80 font-bold mb-1">Failed to load PDF</p>
                            <p className="text-[10px] text-white/50">Check that the file exists in the public folder</p>
                        </div>
                    </div>
                }
            >
                <div className="flex flex-col items-center py-4 gap-4">
                    {Array.from({ length: numPagesLocal || 0 }, (_, i) => (
                        <PdfPageWithAnnotations
                            key={`page_${i + 1}`}
                            pageNumber={i + 1}
                            width={isFullscreen ? Math.min(900, window.innerWidth - 80) : 580}
                            pageRef={el => { if (pageRefs) pageRefs.current[i + 1] = el; }}
                            annotations={(annotations || []).filter(a => a.page === i + 1)}
                            activeTool={activeTool}
                            onAddAnnotation={onAddAnnotation}
                            onMoveAnnotation={onMoveAnnotation}
                            onRemoveAnnotation={onRemoveAnnotation}
                        />
                    ))}
                </div>
            </Document>
        </div>
    );
});

// ─── Single PDF Page with annotation overlay ───
const PdfPageWithAnnotations = memo(function PdfPageWithAnnotations({
    pageNumber, width, pageRef, annotations, activeTool, onAddAnnotation, onMoveAnnotation, onRemoveAnnotation,
}) {
    const containerRef = useRef(null);
    const [dragging, setDragging] = useState(null);

    const handleContainerClick = useCallback((e) => {
        if (!activeTool || dragging) return;
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        onAddAnnotation?.({ page: pageNumber, x, y, tool: activeTool, id: Date.now() + Math.random() });
    }, [activeTool, pageNumber, onAddAnnotation, dragging]);

    const handleDragStart = useCallback((e, annot) => {
        e.stopPropagation();
        e.preventDefault();
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        const startX = e.clientX;
        const startY = e.clientY;
        const origXPct = annot.x;
        const origYPct = annot.y;

        setDragging(annot.id);

        const onMove = (ev) => {
            const dx = ((ev.clientX - startX) / rect.width) * 100;
            const dy = ((ev.clientY - startY) / rect.height) * 100;
            const newX = Math.max(0, Math.min(100, origXPct + dx));
            const newY = Math.max(0, Math.min(100, origYPct + dy));
            onMoveAnnotation?.(annot.id, newX, newY);
        };
        const onUp = () => {
            setDragging(null);
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
    }, [onMoveAnnotation]);

    const getAnnotSymbol = (tool) => {
        switch (tool) {
            case 'tick': return { symbol: '✔', color: '#10B981', bg: 'rgba(16,185,129,0.15)' };
            case 'cross': return { symbol: '✘', color: '#F43F5E', bg: 'rgba(244,63,94,0.15)' };
            case 'underline': return { symbol: '___', color: '#6366F1', bg: 'rgba(99,102,241,0.15)' };
            case 'highlight': return { symbol: '▮', color: '#F59E0B', bg: 'rgba(245,158,11,0.15)' };
            case 'remark': return { symbol: 'T', color: '#0EA5E9', bg: 'rgba(14,165,233,0.15)' };
            default: return { symbol: '?', color: '#999', bg: 'rgba(0,0,0,0.1)' };
        }
    };

    return (
        <div ref={el => { containerRef.current = el; pageRef?.(el); }}
            className="shadow-lg rounded-lg overflow-hidden relative"
            style={{ cursor: activeTool ? 'crosshair' : 'default' }}
            onClick={handleContainerClick}>
            <Page
                pageNumber={pageNumber}
                width={width}
                renderTextLayer={true}
                renderAnnotationLayer={true}
            />
            {/* Annotation overlay */}
            {annotations.map(annot => {
                const { symbol, color, bg } = getAnnotSymbol(annot.tool);
                return (
                    <div key={annot.id}
                        className="absolute flex items-center justify-center select-none group"
                        style={{
                            left: `${annot.x}%`, top: `${annot.y}%`,
                            transform: 'translate(-50%, -50%)',
                            cursor: dragging === annot.id ? 'grabbing' : 'grab',
                            zIndex: dragging === annot.id ? 50 : 10,
                        }}
                        onMouseDown={(e) => handleDragStart(e, annot)}>
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold transition-transform duration-100 hover:scale-125"
                            style={{ background: bg, color, border: `2px solid ${color}`, boxShadow: `0 2px 6px ${bg}` }}>
                            {symbol}
                        </div>
                        {/* Delete button on hover */}
                        <button
                            className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                            style={{ fontSize: '8px', lineHeight: 1 }}
                            onClick={(e) => { e.stopPropagation(); onRemoveAnnotation?.(annot.id); }}
                            onMouseDown={e => e.stopPropagation()}>
                            ×
                        </button>
                    </div>
                );
            })}
        </div>
    );
});

// ─── Main Component ───
export default function OSMMarking() {
    const { examId, sheetId } = useParams();
    const navigate = useNavigate();

    const [exam, setExam] = useState(null);
    const [sheet, setSheet] = useState(null);
    const [selectedSubject, setSelectedSubject] = useState(pdfSubjects[0]);
    const [marks, setMarks] = useState([]);
    const [activeTool, setActiveTool] = useState(null);
    const [showAI, setShowAI] = useState(false);
    const [showFR, setShowFR] = useState(false);
    const [saving, setSaving] = useState(false);
    const [lastSaved, setLastSaved] = useState(null);
    const [showConfirm, setShowConfirm] = useState(false);
    const [graceMarks, setGraceMarks] = useState(0);
    const [subjectDropdownOpen, setSubjectDropdownOpen] = useState(false);
    const [numPages, setNumPages] = useState(null);
    const [pdfFullscreen, setPdfFullscreen] = useState(false);
    const [activeQuestionNo, setActiveQuestionNo] = useState(null);
    const [activeDocTab, setActiveDocTab] = useState('answersheet');
    const [annotations, setAnnotations] = useState([]);

    const pageRefs = useRef({});

    useEffect(() => {
        const e = getExamById(examId) || getExams().find(ex => ex.id === examId);
        const s = getAnswerSheetById(sheetId);
        setExam(e);
        setSheet(s);
    }, [examId, sheetId]);

    useEffect(() => {
        if (selectedSubject.id === 'science') {
            setMarks(scienceMarks.map(q => ({ ...q })));
            setActiveDocTab('answersheet');
        } else {
            setMarks(generateEmptyMarks(selectedSubject.totalQuestions));
            setActiveDocTab('aireport');
        }
        setNumPages(null);
        setActiveQuestionNo(null);
        setAnnotations([]);
    }, [selectedSubject]);

    useEffect(() => {
        const interval = setInterval(() => {
            setSaving(true);
            setTimeout(() => { setSaving(false); setLastSaved(new Date()); }, 800);
        }, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const timeout = setTimeout(() => setShowFR(true), 60000 + Math.random() * 120000);
        return () => clearTimeout(timeout);
    }, []);

    useEffect(() => {
        const handler = (e) => { if (e.key === 'Escape') setPdfFullscreen(false); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    // Stable callback for onLoadSuccess
    const handlePdfLoad = useCallback((n) => { setNumPages(n); }, []);

    // Stable PDF file path (only changes when doc tab or subject changes)
    const currentPdf = useMemo(() => {
        if (selectedSubject.id === 'science') {
            const tab = scienceDocTabs.find(t => t.id === activeDocTab);
            return tab ? tab.pdf : scienceDocTabs[0].pdf;
        }
        return selectedSubject.pdf;
    }, [selectedSubject.id, activeDocTab]);

    const currentDocLabel = useMemo(() => {
        if (selectedSubject.id === 'science') {
            const tab = scienceDocTabs.find(t => t.id === activeDocTab);
            return tab ? tab.label : 'Answer Sheet';
        }
        return 'AI Report';
    }, [selectedSubject.id, activeDocTab]);

    // Scroll PDF to page for a question
    const scrollPdfToQuestion = useCallback((questionNo) => {
        if (selectedSubject.id !== 'science') return;
        const pageMap = sciencePageMap[activeDocTab];
        if (!pageMap) return;
        const targetPage = pageMap[questionNo];
        if (!targetPage || !pageRefs.current[targetPage]) return;
        pageRefs.current[targetPage].scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, [selectedSubject.id, activeDocTab]);

    const handleQuestionClick = useCallback((questionNo) => {
        setActiveQuestionNo(questionNo);
        scrollPdfToQuestion(questionNo);
    }, [scrollPdfToQuestion]);

    // Annotation handlers (stable callbacks)
    const handleAddAnnotation = useCallback((annot) => {
        setAnnotations(prev => [...prev, annot]);
    }, []);

    const handleMoveAnnotation = useCallback((id, x, y) => {
        setAnnotations(prev => prev.map(a => a.id === id ? { ...a, x, y } : a));
    }, []);

    const handleRemoveAnnotation = useCallback((id) => {
        setAnnotations(prev => prev.filter(a => a.id !== id));
    }, []);

    const totalObtained = marks.reduce((sum, q) => sum + (q.marksObtained || 0), 0) + graceMarks;
    const totalMax = selectedSubject.totalMarks || 80;

    const updateMark = useCallback((index, value) => {
        setMarks(prev => {
            const maxForQ = prev[index].maxMarks;
            const clamped = Math.max(0, Math.min(maxForQ, Number(value) || 0));
            return prev.map((q, i) => i === index ? { ...q, marksObtained: clamped } : q);
        });
    }, []);

    const handleSubmit = () => {
        if (!sheet) return;
        evaluateSheet(sheetId, marks);
        navigate(-1);
    };

    const goToNextSheet = () => {
        if (!exam) return;
        const sheets = getAnswerSheets(examId);
        const currentIdx = sheets.findIndex(s => s.id === sheetId);
        const next = sheets.find((s, i) => i > currentIdx && (s.status === 'pending' || s.status === 'in-progress'));
        if (next) navigate(`/osm-marking/${examId}/${next.id}`, { replace: true });
    };

    const goToPrevSheet = () => {
        if (!exam) return;
        const sheets = getAnswerSheets(examId);
        const currentIdx = sheets.findIndex(s => s.id === sheetId);
        if (currentIdx > 0) navigate(`/osm-marking/${examId}/${sheets[currentIdx - 1].id}`, { replace: true });
    };

    const tools = [
        { id: 'tick', icon: Check, label: 'Tick', color: '#10B981' },
        { id: 'cross', icon: X, label: 'Cross', color: '#F43F5E' },
        { id: 'underline', icon: Underline, label: 'Underline', color: '#6366F1' },
        { id: 'highlight', icon: Highlighter, label: 'Highlight', color: '#F59E0B' },
        { id: 'remark', icon: Type, label: 'Text Remark', color: '#0EA5E9' },
    ];

    const outOfRange = marks.some(q => q.marksObtained > q.maxMarks);

    if (!exam || !sheet) return <div className="p-8 text-center text-text-muted">Loading...</div>;

    const sheetIndex = getAnswerSheets(examId).findIndex(s => s.id === sheetId) + 1;
    const totalSheets = getAnswerSheets(examId).length;

    const getStatusStyle = (q) => {
        if (!q.status) return {};
        if (q.status === 'correct') return { background: '#ECFDF5', borderColor: '#A7F3D0' };
        if (q.status === 'incorrect') return { background: '#FFF1F2', borderColor: '#FECDD3' };
        if (q.status === 'partial') return { background: '#FFF7ED', borderColor: '#FED7AA' };
        return {};
    };

    const getStatusBadge = (q) => {
        if (!q.status) return null;
        if (q.status === 'correct') return <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-50 text-accent-emerald">✓</span>;
        if (q.status === 'incorrect') return <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-red-50 text-accent-rose">✗</span>;
        if (q.status === 'partial') return <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-50 text-accent-amber">◐</span>;
        return null;
    };

    const docTabIcons = { answersheet: FileText, questionpaper: ClipboardList, aireport: Sparkles };
    const getDocTabs = () => {
        if (selectedSubject.id === 'science') return scienceDocTabs;
        return [{ id: 'aireport', label: 'AI Report', pdf: selectedSubject.pdf }];
    };

    return (
        <div className="space-y-0">
            {/* Fullscreen PDF */}
            {pdfFullscreen && (
                <div className="fixed inset-0 z-50 flex flex-col" style={{ background: '#525659' }}>
                    <div className="flex items-center justify-between px-4 py-2 border-b border-white/10" style={{ background: '#3B3F44' }}>
                        <div className="flex items-center gap-3">
                            <FileText className="w-4 h-4 text-white/70" />
                            <span className="text-sm font-bold text-white">{selectedSubject.name} — {currentDocLabel}</span>
                            {numPages && <span className="text-[10px] text-white/50 font-medium">{numPages} pages</span>}
                        </div>
                        <button onClick={() => setPdfFullscreen(false)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-all duration-150">
                            <Minimize2 className="w-3.5 h-3.5" /> Exit Fullscreen
                            <span className="text-[9px] text-white/40 ml-1">ESC</span>
                        </button>
                    </div>
                    <StablePdfViewer
                        file={currentPdf}
                        isFullscreen={true}
                        onLoadSuccess={handlePdfLoad}
                        pageRefs={null}
                        annotations={annotations}
                        activeTool={activeTool}
                        onAddAnnotation={handleAddAnnotation}
                        onMoveAnnotation={handleMoveAnnotation}
                        onRemoveAnnotation={handleRemoveAnnotation}
                    />
                </div>
            )}

            {/* Top Bar */}
            <div className="flex items-center justify-between p-4 border-b border-border-light" style={{ background: '#FFFFFF' }}>
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate(-1)} className="lux-btn-ghost px-2.5 py-2 text-xs flex items-center gap-1">
                        <ArrowLeft className="w-3.5 h-3.5" /> Back
                    </button>
                    <div className="w-px h-6 bg-border" />
                    <div>
                        <p className="text-sm font-bold text-text-primary">{sheet.candidateName}</p>
                        <p className="text-[10px] text-text-muted">{sheet.rollNo} • Script {sheetIndex} of {totalSheets}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {/* Subject Selector */}
                    <div className="relative">
                        <button onClick={() => setSubjectDropdownOpen(!subjectDropdownOpen)}
                            className="lux-btn-ghost px-3 py-2 text-xs flex items-center gap-2">
                            <BookOpen className="w-3.5 h-3.5 text-primary" />
                            <span className="font-bold">{selectedSubject.name}</span>
                            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${subjectDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {subjectDropdownOpen && (
                            <>
                                <div className="fixed inset-0 z-10" onClick={() => setSubjectDropdownOpen(false)} />
                                <div className="absolute right-0 top-full mt-1 z-20 min-w-[180px] py-1 rounded-xl border border-border bg-white"
                                    style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.08), 0 12px 40px rgba(0,0,0,0.06)' }}>
                                    {pdfSubjects.map(subj => (
                                        <button key={subj.id}
                                            onClick={() => { setSelectedSubject(subj); setSubjectDropdownOpen(false); }}
                                            className={`w-full text-left px-4 py-2.5 text-xs font-medium transition-all duration-150 flex items-center gap-2 ${selectedSubject.id === subj.id ? 'bg-primary-light text-primary font-bold' : 'text-text-secondary hover:bg-canvas'}`}>
                                            <FileText className="w-3.5 h-3.5" />
                                            {subj.name}
                                            {selectedSubject.id === subj.id && <Check className="w-3.5 h-3.5 ml-auto" />}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                    <div className="flex items-center gap-1.5">
                        {saving ? (
                            <><div className="w-2 h-2 rounded-full bg-accent-amber animate-pulse" /><span className="text-[10px] text-accent-amber font-medium">Saving...</span></>
                        ) : lastSaved ? (
                            <><div className="w-2 h-2 rounded-full bg-accent-emerald" /><span className="text-[10px] text-text-muted">Saved</span></>
                        ) : (
                            <><div className="w-2 h-2 rounded-full bg-text-muted" /><span className="text-[10px] text-text-muted">Autosave on</span></>
                        )}
                    </div>
                    <button onClick={() => setShowAI(!showAI)} className={`lux-btn-ghost px-3 py-2 text-xs ${showAI ? 'ring-2 ring-primary' : ''}`}>AI Assist</button>
                    <div className="flex items-center gap-1">
                        <button onClick={goToPrevSheet} className="lux-btn-ghost p-2"><ChevronLeft className="w-4 h-4" /></button>
                        <button onClick={goToNextSheet} className="lux-btn-ghost p-2"><ChevronRight className="w-4 h-4" /></button>
                    </div>
                </div>
            </div>

            {/* Main Split */}
            <div className="flex" style={{ height: 'calc(100vh - 130px)' }}>
                {/* Left: PDF */}
                <div className={`flex-1 flex flex-col ${showAI ? 'w-[45%]' : 'w-[60%]'} border-r border-border-light`}>
                    {/* Toolbar */}
                    <div className="flex items-center gap-2 px-4 py-2 border-b border-border-light" style={{ background: '#F8FAFC' }}>
                        {/* Doc Tabs */}
                        <div className="flex items-center gap-1 mr-2">
                            {getDocTabs().map(tab => {
                                const Icon = docTabIcons[tab.id] || FileText;
                                const isActive = activeDocTab === tab.id;
                                return (
                                    <button key={tab.id}
                                        onClick={() => { setActiveDocTab(tab.id); setNumPages(null); pageRefs.current = {}; }}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all duration-150 ${isActive ? 'text-white shadow-sm' : 'text-text-secondary hover:bg-canvas hover:text-text-primary'}`}
                                        style={isActive ? { background: '#6366F1' } : {}}>
                                        <Icon className="w-3.5 h-3.5" /> {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                        <div className="w-px h-5 bg-border-light" />

                        {/* Annotation Tools */}
                        {tools.map(t => (
                            <button key={t.id} onClick={() => setActiveTool(activeTool === t.id ? null : t.id)}
                                className={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-[10px] font-medium transition-all duration-150 ${activeTool === t.id ? 'text-white shadow-sm' : 'text-text-muted hover:bg-canvas hover:text-text-secondary'}`}
                                style={activeTool === t.id ? { background: t.color } : {}}
                                title={t.label}>
                                <t.icon className="w-3 h-3" />
                            </button>
                        ))}

                        {annotations.length > 0 && (
                            <button onClick={() => setAnnotations([])}
                                className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-[10px] font-medium text-text-muted hover:bg-red-50 hover:text-accent-rose transition-all duration-150"
                                title="Clear all annotations">
                                <Trash2 className="w-3 h-3" />
                            </button>
                        )}

                        <div className="flex-1" />
                        <div className="flex items-center gap-2">
                            {numPages && <span className="text-[9px] text-text-muted font-medium">{numPages} pages</span>}
                            <button onClick={() => setPdfFullscreen(true)}
                                className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-text-secondary hover:bg-canvas hover:text-text-primary transition-all duration-150"
                                title="View PDF in fullscreen">
                                <Maximize2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>

                    {/* PDF Pages */}
                    <StablePdfViewer
                        file={currentPdf}
                        isFullscreen={false}
                        onLoadSuccess={handlePdfLoad}
                        pageRefs={pageRefs}
                        annotations={annotations}
                        activeTool={activeTool}
                        onAddAnnotation={handleAddAnnotation}
                        onMoveAnnotation={handleMoveAnnotation}
                        onRemoveAnnotation={handleRemoveAnnotation}
                    />
                </div>

                {/* Right: Marks Panel */}
                <div className={`flex flex-col ${showAI ? 'w-[25%]' : 'w-[40%]'} overflow-y-auto`} style={{ background: '#FFFFFF' }}>
                    <div className="p-4 border-b border-border-light">
                        <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
                            <FileText className="w-4 h-4 text-primary" /> Question-wise Marks
                        </h3>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-text-muted">Total: {totalObtained}/{totalMax}</span>
                            {outOfRange && <span className="text-[10px] text-accent-rose font-bold">⚠ Out of range detected</span>}
                        </div>
                        {selectedSubject.id === 'science' && (
                            <div className="flex items-center gap-3 mt-2 text-[9px] text-text-muted">
                                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-accent-emerald inline-block" /> Correct</span>
                                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-accent-rose inline-block" /> Incorrect</span>
                                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-accent-amber inline-block" /> Partial</span>
                            </div>
                        )}
                    </div>

                    <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                        {marks.map((q, i) => {
                            const isActive = activeQuestionNo === q.questionNo;
                            return (
                                <div key={q.questionNo}
                                    onClick={() => handleQuestionClick(q.questionNo)}
                                    className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-150 cursor-pointer ${q.marksObtained > q.maxMarks ? 'bg-red-50 border border-red-200' : isActive ? 'ring-2 ring-primary shadow-sm' : 'hover:bg-canvas'}`}
                                    style={q.status && !isActive ? { border: `1px solid ${getStatusStyle(q).borderColor}`, background: getStatusStyle(q).background } : isActive ? { border: '1px solid #6366F1', background: '#EEF2FF' } : {}}>
                                    <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold"
                                        style={isActive ? { background: '#6366F1', color: '#FFFFFF' } : { background: '#EEF2FF', color: '#6366F1' }}>
                                        Q{q.questionNo}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <p className="text-[10px] text-text-muted">Max: {q.maxMarks}</p>
                                            {getStatusBadge(q)}
                                            {q.confidence && <span className="text-[8px] text-text-muted">{q.confidence}%</span>}
                                        </div>
                                    </div>
                                    <input type="number" value={q.marksObtained || ''} onChange={e => updateMark(i, e.target.value)}
                                        onClick={e => e.stopPropagation()}
                                        className="lux-input w-16 px-2 py-1.5 text-sm text-center font-bold" min="0" max={q.maxMarks} />
                                </div>
                            );
                        })}
                    </div>

                    {exam.graceMarksEnabled && (
                        <div className="px-4 py-3 border-t border-border-light">
                            <label className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-text-secondary">Grace Marks</span>
                                <input type="number" value={graceMarks} onChange={e => setGraceMarks(Math.max(0, Math.min(exam.graceMarksValue || 5, +e.target.value)))}
                                    className="lux-input w-16 px-2 py-1.5 text-sm text-center font-bold" min="0" max={exam.graceMarksValue || 5} />
                            </label>
                            <p className="text-[9px] text-text-muted mt-1">Max allowed: {exam.graceMarksValue || 5}</p>
                        </div>
                    )}

                    <div className="p-4 border-t border-border-light space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-text-primary">Total Marks</span>
                            <span className="text-xl font-extrabold text-primary">{totalObtained}/{totalMax}</span>
                        </div>
                        <div className="lux-progress h-2.5">
                            <div className="lux-progress-bar" style={{ width: `${Math.min(100, (totalObtained / totalMax) * 100)}%` }} />
                        </div>
                        <button onClick={() => setShowConfirm(true)} disabled={outOfRange} className="lux-btn w-full py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-50">
                            <Save className="w-4 h-4" /> Submit Evaluation
                        </button>
                    </div>
                </div>

                {/* AI Panel */}
                {showAI && (
                    <div className="w-[30%] border-l border-border-light overflow-y-auto">
                        <AIAssistPanel
                            marks={marks}
                            exam={exam}
                            sheet={sheet}
                            selectedSubject={selectedSubject}
                            aiEvaluationData={selectedSubject.id === 'science' ? scienceAIEvaluation : null}
                            activeQuestionNo={activeQuestionNo}
                        />
                    </div>
                )}
            </div>

            {/* Submit Confirmation */}
            {showConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-fade-in" onClick={() => setShowConfirm(false)}>
                    <div className="w-full max-w-sm animate-pop-in" onClick={e => e.stopPropagation()}
                        style={{ background: '#FFFFFF', borderRadius: '24px', border: '1px solid #E2E8F0', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
                        <div className="p-6 text-center">
                            <div className="w-16 h-16 rounded-3xl mx-auto mb-4 flex items-center justify-center" style={{ background: '#ECFDF5', border: '2px solid #A7F3D0' }}>
                                <Check className="w-7 h-7 text-accent-emerald" />
                            </div>
                            <h3 className="text-lg font-bold text-text-primary mb-1">Confirm Submission</h3>
                            <p className="text-xs text-text-muted mb-3">Marks: {totalObtained}/{totalMax}</p>
                            <p className="text-xs text-text-secondary mb-5">This action cannot be undone. Are you sure?</p>
                            <div className="flex gap-3">
                                <button onClick={() => setShowConfirm(false)} className="lux-btn-ghost flex-1 py-2.5 text-sm">Cancel</button>
                                <button onClick={handleSubmit} className="lux-btn flex-1 py-2.5 text-sm">Confirm</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showFR && <FRCheckPanel onClose={() => setShowFR(false)} />}
        </div>
    );
}
