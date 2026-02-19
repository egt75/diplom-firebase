import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAnalytics } from "firebase/analytics";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
} from 'firebase/auth';
import { getFunctions, httpsCallable } from 'firebase/functions';

const functions = getFunctions();
const createProject = httpsCallable(functions, 'createProject');

// Вызов в коде:
const handleAddProject = async () => {
    const result = await createProject({ title: "Новая глава", content: "" });
    console.log("ID нового проекта:", result.data.id);
};
import { 
    BookOpen, Users, BarChart2, Plus, X, Trash2, Edit3, Save, Link, MapPin, 
    ChevronLeft, ChevronRight, Loader2, Feather, Type, Zap,
    Indent, Outdent, List, ListOrdered, AlignJustify, AlignLeft, AlignCenter, AlignRight, ArrowRightToLine, Quote,
    LayoutDashboard, GitBranchPlus, StickyNote, Minimize2, Maximize2, Unlock,
    Download, Upload, LogOut, Eye, EyeOff, Filter, FileText, Printer, File, Ruler as RulerIcon, ArrowUpDown
} from 'lucide-react';

// Устанавливаем уровень логирования для отладки Firestore
setLogLevel('Debug');

// --- НАСТРОЙКИ FIREBASE И ИНИЦИАЛИЗАЦИЯ ---
const firebaseConfig = {
  apiKey: "AIzaSyA6Mq8OqRHCo_gZZ6QpCwce1Gvf3tJlkqM",
  authDomain: "writer-app-6bf90.firebaseapp.com",
  projectId: "writer-app-6bf90",
  storageBucket: "writer-app-6bf90.firebasestorage.app",
  messagingSenderId: "318580410633",
  appId: "1:318580410633:web:1755c55798e572a990ebd8",
  measurementId: "G-QZMMHXDP84"
};
const appId = firebaseConfig.projectId || 'default-writer-app';

// Инициализация Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = app ? getFirestore(app) : null;
const auth = app ? getAuth(app) : null;


// Константы
const CHARACTERS_PER_AUTHORS_SHEET = 40000;
const FOCAL_COLORS_DEFAULT = [
  { id: 'red', hex: '#ef4444', name: 'Иван' }, 
  { id: 'blue', hex: '#3b82f6', name: 'Мария' }, 
  { id: 'green', hex: '#10b981', name: 'Петр' }, 
];

// --- ШРИФТЫ И РАЗМЕРЫ (РАСШИРЕННЫЙ СПИСОК) ---
const AVAILABLE_FONTS = [
    'Inter, sans-serif', 
    'Arial, sans-serif', 
    'Times New Roman, serif', 
    'Courier New, monospace', 
    'Georgia, serif', 
    'Verdana, sans-serif',
    'Roboto, sans-serif',
    'Open Sans, sans-serif',
    'Montserrat, sans-serif',
    'Playfair Display, serif',
    'Merriweather, serif',
    'Lora, serif',
    'Nunito, sans-serif',
    'Raleway, sans-serif',
    'PT Sans, sans-serif',
    'PT Serif, serif',
    'Ubuntu, sans-serif',
    'Oswald, sans-serif',
    'Rubik, sans-serif',
    'Comfortaa, cursive',
    'Cormorant Garamond, serif',
    'Proxima Nova, sans-serif',
    'Comic Sans MS, cursive',
    'Trebuchet MS, sans-serif',
    'Impact, sans-serif',
    'Pacifico, cursive',
    'Caveat, cursive',
    'Lobster, cursive',
    'Spectral, serif',
    'Fira Sans, sans-serif',
    'Arimo, sans-serif',
    'Noto Sans, sans-serif',
    'Noto Serif, serif',
    'Didact Gothic, sans-serif',
    'Russo One, sans-serif',
    'Marmelad, sans-serif',
    'Jura, sans-serif',
    'Philosopher, sans-serif',
    'Neucha, cursive',
    'Bad Script, cursive'
];

// Ссылка для загрузки шрифтов Google Fonts (Расширенная)
const GOOGLE_FONTS_LINK = "https://fonts.googleapis.com/css2?family=Arimo&family=Bad+Script&family=Caveat&family=Comfortaa&family=Cormorant+Garamond&family=Didact+Gothic&family=Fira+Sans&family=Inter&family=Jura&family=Lobster&family=Lora&family=Marmelad&family=Merriweather&family=Montserrat&family=Neucha&family=Noto+Sans&family=Noto+Serif&family=Nunito&family=Open+Sans&family=Oswald&family=PT+Sans&family=PT+Serif&family=Pacifico&family=Philosopher&family=Playfair+Display&family=Raleway&family=Roboto&family=Rubik&family=Russo+One&family=Spectral&family=Ubuntu&display=swap";

const FONT_SIZES = [
    { label: '8', value: '1' }, { label: '9', value: 'small' }, { label: '10', value: '2' }, 
    { label: '11', value: '2.5' }, { label: '12', value: '3' }, { label: '14', value: '4' },
    { label: '16', value: '5' }, { label: '18', value: '6' }, { label: '24', value: '7' },
    { label: '30', value: '8' }, { label: '36', value: '9' }, { label: '48', value: '10' },
    { label: '60', value: '11' }, { label: '72', value: '12' }, { label: '96', value: '13' }
];

const LINE_SPACINGS = [
    { label: 'Одинарный (1.0)', value: '1.0' },
    { label: '1.15', value: '1.15' },
    { label: 'Полтора (1.5)', value: '1.5' },
    { label: 'Двойной (2.0)', value: '2.0' },
];

// --- ХЕЛПЕРЫ ЦВЕТОВ ---
const rgbToHex = (rgb) => {
  if (!rgb) return null;
  if (rgb.startsWith('#')) return rgb.toLowerCase();
  
  const rgbValues = rgb.match(/\d+/g);
  if (!rgbValues || rgbValues.length < 3) return null;
  
  const r = parseInt(rgbValues[0]);
  const g = parseInt(rgbValues[1]);
  const b = parseInt(rgbValues[2]);
  
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toLowerCase();
};

// --- МАТЕМАТИЧЕСКИЕ ХЕЛПЕРЫ ДЛЯ БЕЗЬЕ ---
const getBezierPoint = (t, p0, p1, p2) => {
    const x = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
    const y = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;
    return { x, y };
};

const getClosestTOnBezier = (targetPoint, p0, p1, p2) => {
    let bestT = 0;
    let minDist = Infinity;
    for (let t = 0; t <= 1; t += 0.01) {
        const pt = getBezierPoint(t, p0, p1, p2);
        const dist = Math.hypot(targetPoint.x - pt.x, targetPoint.y - pt.y);
        if (dist < minDist) {
            minDist = dist;
            bestT = t;
        }
    }
    return bestT;
};


// --- AUTH PAGE ---
const AuthPage = ({ onLoginSuccess }) => {
    const [isRegistering, setIsRegistering] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isRegistering) {
                await createUserWithEmailAndPassword(auth, email, password);
            } else {
                await signInWithEmailAndPassword(auth, email, password);
            }
        } catch (err) {
            console.error(err);
            let msg = "Произошла ошибка.";
            if (err.code === 'auth/invalid-email') msg = "Некорректный Email.";
            if (err.code === 'auth/user-not-found') msg = "Пользователь не найден.";
            if (err.code === 'auth/wrong-password') msg = "Неверный пароль.";
            if (err.code === 'auth/email-already-in-use') msg = "Email уже используется.";
            if (err.code === 'auth/weak-password') msg = "Пароль слишком простой (мин. 6 символов).";
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md">
                <div className="text-center mb-6">
                    <Feather className="w-12 h-12 text-indigo-600 mx-auto mb-2" />
                    <h1 className="text-2xl font-bold text-gray-800">Writer App</h1>
                    <p className="text-gray-500">{isRegistering ? 'Создать аккаунт' : 'Войти в систему'}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input 
                            type="email" 
                            required 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                            placeholder="name@example.com"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Пароль</label>
                        <div className="relative">
                            <input 
                                type={showPassword ? "text" : "password"} 
                                required 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:outline-none pr-10"
                                placeholder="••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                                title={showPassword ? "Скрыть пароль" : "Показать пароль"}
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    {error && <p className="text-red-500 text-sm">{error}</p>}

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-indigo-600 text-white p-2 rounded hover:bg-indigo-700 transition flex justify-center items-center"
                    >
                        {loading && <Loader2 className="animate-spin w-4 h-4 mr-2" />}
                        {isRegistering ? 'Зарегистрироваться' : 'Войти'}
                    </button>
                </form>

                <div className="mt-4 text-center">
                    <button 
                        onClick={() => setIsRegistering(!isRegistering)}
                        className="text-sm text-indigo-600 hover:underline"
                    >
                        {isRegistering ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}
                    </button>
                </div>
            </div>
        </div>
    );
};


// --- КОМПОНЕНТ: Дашборд Визуализации ---
const VisualizationDashboard = ({ initialData, onSave, onClose }) => {
    const [transform, setTransform] = useState(initialData?.transform || { x: 0, y: 0, k: 1 });
    const [elements, setElements] = useState(initialData?.elements || []);
    const [legend, setLegend] = useState(initialData?.legend || [
        { id: crypto.randomUUID(), color: '#ef4444', name: 'Линия А' },
        { id: crypto.randomUUID(), color: '#3b82f6', name: 'Линия Б' },
        { id: crypto.randomUUID(), color: '#10b981', name: 'Линия В' },
    ]);
    const [selectedElementId, setSelectedElementId] = useState(null);
    const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0 });
    
    const [editingStickerId, setEditingStickerId] = useState(null);
    const [hoveredArcId, setHoveredArcId] = useState(null); 
    
    const [isPanning, setIsPanning] = useState(false);
    const [panStart, setPanStart] = useState({ x: 0, y: 0 });
    const [draggedElement, setDraggedElement] = useState(null); 
    const svgRef = useRef(null);
    const saveDebounceTimerRef = useRef(null);


    const getSVGPoint = (clientX, clientY) => {
        if (!svgRef.current) return { x: 0, y: 0 };
        const pt = svgRef.current.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const svgP = pt.matrixTransform(svgRef.current.getScreenCTM().inverse());
        return {
            x: (svgP.x - transform.x) / transform.k,
            y: (svgP.y - transform.y) / transform.k,
        };
    };

    const debouncedSave = useCallback(() => {
        if (saveDebounceTimerRef.current) clearTimeout(saveDebounceTimerRef.current);
        saveDebounceTimerRef.current = setTimeout(() => {
            onSave({ transform, elements, legend });
        }, 1000);
    }, [transform, elements, legend, onSave]);

    useEffect(() => { debouncedSave(); }, [transform, elements, legend, debouncedSave]);

    const handleWheel = (e) => {
        e.preventDefault();
        const { clientX, clientY, deltaY } = e;
        const { x: svgX, y: svgY } = getSVGPoint(clientX, clientY);
        const zoomFactor = 1.1;
        const newK = deltaY < 0 ? transform.k * zoomFactor : transform.k / zoomFactor;
        if (newK < 0.1 || newK > 10) return;
        const newX = transform.x + (svgX - (svgX * zoomFactor)) * transform.k;
        const newY = transform.y + (svgY - (svgY * zoomFactor)) * transform.k;
        setTransform({ x: deltaY < 0 ? newX : transform.x - (svgX * newK - svgX * transform.k), y: deltaY < 0 ? newY : transform.y - (svgY * newK - svgY * transform.k), k: newK });
    };

    const handleMouseDown = (e) => {
        if (editingStickerId) return;
        if (e.target === svgRef.current || e.target.id === 'svg-background') setSelectedElementId(null);
        if (e.button === 1 || (e.button === 0 && e.altKey)) {
            setIsPanning(true);
            setPanStart({ x: e.clientX, y: e.clientY });
            svgRef.current.style.cursor = 'grabbing';
            e.preventDefault();
        }
        if (contextMenu.visible) setContextMenu({ visible: false, x: 0, y: 0 });
    };

    const handleMouseMove = (e) => {
        if (isPanning) {
            const dx = e.clientX - panStart.x;
            const dy = e.clientY - panStart.y;
            setTransform(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
            setPanStart({ x: e.clientX, y: e.clientY });
            return;
        }

        if (draggedElement) {
            const { x, y } = getSVGPoint(e.clientX, e.clientY);
            const { id, type, pointIndex, offsetX, offsetY } = draggedElement;

            if (type === 'sticker') {
                const movingSticker = elements.find(el => el.id === id);
                if (movingSticker && movingSticker.pinnedToArcId) {
                     const arc = elements.find(el => el.id === movingSticker.pinnedToArcId);
                     if (arc) {
                         const t = getClosestTOnBezier({x, y}, arc.points[0], arc.points[1], arc.points[2]);
                         setElements(prev => prev.map(el => el.id === id ? { ...el, t: t } : el));
                         return;
                     }
                }
                
                let nearbyArcId = null;
                const SNAP_DISTANCE = 30 / transform.k;
                const arcs = elements.filter(el => el.type === 'arc');
                for (const arc of arcs) {
                    const t = getClosestTOnBezier({x, y}, arc.points[0], arc.points[1], arc.points[2]);
                    const pt = getBezierPoint(t, arc.points[0], arc.points[1], arc.points[2]);
                    const dist = Math.hypot(x - pt.x, y - pt.y);
                    if (dist < SNAP_DISTANCE) { nearbyArcId = arc.id; break; }
                }
                setHoveredArcId(nearbyArcId);
            }

            setElements(prevElements => prevElements.map(el => {
                if (el.id !== id) return el;
                if (type === 'arc') {
                    const newPoints = [...el.points];
                    const newPoint = { x: x - offsetX, y: y - offsetY };
                    if (pointIndex === 0 || pointIndex === 2) newPoint.y = 0;
                    newPoints[pointIndex] = newPoint;
                    const [p0, p1, p2] = newPoints;
                    const pathD = `M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}`;
                    return { ...el, points: newPoints, pathD: pathD };
                }
                if (type === 'sticker') {
                    if (!el.pinnedToArcId) return { ...el, x: x - offsetX, y: y - offsetY };
                    return el;
                }
                return el;
            }));
        }
    };

    const handleMouseUp = (e) => {
        if (isPanning) { setIsPanning(false); svgRef.current.style.cursor = 'grab'; }
        if (draggedElement && draggedElement.type === 'sticker') {
            if (hoveredArcId) {
                const arc = elements.find(el => el.id === hoveredArcId);
                const sticker = elements.find(el => el.id === draggedElement.id);
                if (arc && sticker && !sticker.pinnedToArcId) {
                    const { x, y } = getSVGPoint(e.clientX, e.clientY);
                    const t = getClosestTOnBezier({x, y}, arc.points[0], arc.points[1], arc.points[2]);
                    setElements(prev => prev.map(el => el.id === sticker.id ? { ...el, pinnedToArcId: hoveredArcId, t: t } : el));
                }
            }
            setHoveredArcId(null);
        }
        if (draggedElement) setDraggedElement(null);
    };

    const handleContextMenu = (e) => {
        e.preventDefault();
        const { x, y } = getSVGPoint(e.clientX, e.clientY);
        setContextMenu({ visible: true, x: e.clientX, y: e.clientY, svgX: x, svgY: y });
    };

    const handleElementClick = (id, e) => { e.stopPropagation(); setSelectedElementId(id); };
    const handlePointDragStart = (e, id, type, pointIndex) => {
        e.stopPropagation();
        const { x, y } = getSVGPoint(e.clientX, e.clientY);
        let offsetX = 0, offsetY = 0;
        if (type === 'arc') {
            const el = elements.find(e => e.id === id);
            offsetX = x - el.points[pointIndex].x; offsetY = y - el.points[pointIndex].y;
        }
        setDraggedElement({ id, type, pointIndex, offsetX, offsetY });
        svgRef.current.style.cursor = 'grabbing';
    };

    const handleStickerDragStart = (e, id, type) => {
        e.stopPropagation();
        if (editingStickerId === id) return;
        setSelectedElementId(id);
        const { x, y } = getSVGPoint(e.clientX, e.clientY);
        const el = elements.find(e => e.id === id);
        let offsetX = 0, offsetY = 0;
        if (!el.pinnedToArcId) { offsetX = x - el.x; offsetY = y - el.y; }
        setDraggedElement({ id, type, pointIndex: null, offsetX, offsetY });
        svgRef.current.style.cursor = 'grabbing';
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!selectedElementId) return;
            if (e.key === 'Delete' || e.key === 'Backspace') {
                if (editingStickerId) return;
                const el = elements.find(e => e.id === selectedElementId);
                if (el && el.type === 'arc') {
                     setElements(prev => {
                         const newElements = prev.filter(item => item.id !== selectedElementId);
                         return newElements.map(item => 
                            item.type === 'sticker' && item.pinnedToArcId === selectedElementId ? { ...item, pinnedToArcId: null } : item
                         );
                     });
                } else {
                    setElements(prev => prev.filter(el => el.id !== selectedElementId));
                }
                setSelectedElementId(null);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedElementId, editingStickerId, elements]);

    const addArc = () => {
        const { svgX, svgY } = contextMenu;
        const newArc = {
            id: crypto.randomUUID(), type: 'arc', color: legend[0]?.color || '#6b7280',
            points: [{ x: svgX - 50, y: svgY }, { x: svgX, y: svgY - 50 }, { x: svgX + 50, y: svgY }],
            pathD: `M ${svgX - 50} ${svgY} Q ${svgX} ${svgY - 50} ${svgX + 50} ${svgY}`,
        };
        setElements([...elements, newArc]);
        setContextMenu({ visible: false, x: 0, y: 0 });
    };

    const addSticker = () => {
        const { svgX, svgY } = contextMenu;
        const newSticker = {
            id: crypto.randomUUID(), type: 'sticker', x: svgX, y: svgY, width: 120, height: 80,
            text: 'Новая заметка...', color: '#ffec99', anchorId: null, pinnedToArcId: null, t: 0.5, isCollapsed: false,
        };
        setElements([...elements, newSticker]);
        setEditingStickerId(newSticker.id);
        setSelectedElementId(newSticker.id);
        setContextMenu({ visible: false, x: 0, y: 0 });
    };

    const toggleStickerCollapse = (id) => { setElements(prev => prev.map(el => el.id === id ? { ...el, isCollapsed: !el.isCollapsed } : el)); };
    const detachSticker = (id) => {
        setElements(prev => prev.map(el => {
            if (el.id !== id) return el;
            let newX = el.x, newY = el.y;
            const arc = elements.find(a => a.id === el.pinnedToArcId);
            if (arc) { const pt = getBezierPoint(el.t, arc.points[0], arc.points[1], arc.points[2]); newX = pt.x; newY = pt.y; }
            return { ...el, pinnedToArcId: null, isCollapsed: false, x: newX, y: newY };
        }));
    };

    const handleLegendChange = (id, field, value) => {
        const newLegend = legend.map(item => item.id === id ? { ...item, [field]: value } : item);
        setLegend(newLegend);
        if (field === 'color') {
            const oldColor = legend.find(item => item.id === id)?.color;
            setElements(prev => prev.map(el => el.type === 'arc' && el.color === oldColor ? { ...el, color: value } : el));
        }
    };

    const handleAddLegendItem = () => { setLegend([...legend, { id: crypto.randomUUID(), color: '#cccccc', name: 'Новая линия' }]); };
    const handleDeleteLegendItem = (id) => { setLegend(legend.filter(item => item.id !== id)); };
    const handleSetArcColor = (color) => { if (!selectedElementId) return; setElements(prev => prev.map(el => el.id === selectedElementId && el.type === 'arc' ? { ...el, color: color } : el)); };
    const onPinClick = (id) => { onClose({ action: 'pin', id: id }); };
    const onJumpClick = (anchorId) => { if (anchorId) onClose({ action: 'jump', anchorId: anchorId }); };
    const onEditClick = (id) => { setEditingStickerId(id); };

    const EditableTextarea = ({ initialText, onEditingEnd }) => {
        const [text, setText] = useState(initialText);
        const textareaRef = useRef(null);
        useEffect(() => { if (textareaRef.current) { textareaRef.current.focus(); textareaRef.current.select(); } }, []);
        const handleChange = (e) => setText(e.target.value);
        const handleBlur = () => onEditingEnd(text);
        return <textarea ref={textareaRef} value={text} onChange={handleChange} onBlur={handleBlur} className="w-full h-full p-0 m-0 border-none outline-none resize-none bg-transparent" style={{ fontSize: `14px`, lineHeight: `1.2` }} />;
    };

    const ArcElement = ({ el, isSelected }) => {
        const [p0, p1, p2] = el.points;
        const strokeWidth = (isSelected || hoveredArcId === el.id) ? 4 : 2;
        return (
            <g>
                {hoveredArcId === el.id && ( <path d={el.pathD} fill="none" stroke={el.color} strokeWidth={8 / transform.k} opacity={0.3} strokeLinecap="round" /> )}
                <path d={el.pathD} fill="none" stroke="transparent" strokeWidth={15} onClick={(e) => handleElementClick(el.id, e)} className="cursor-pointer" />
                <path d={el.pathD} fill="none" stroke={el.color} strokeWidth={strokeWidth / transform.k} strokeLinecap="round" className="pointer-events-none transition-all duration-200" />
                {isSelected && [p0, p1, p2].map((p, index) => (
                    <circle key={index} cx={p.x} cy={p.y} r={6 / transform.k} fill="#ffffff" stroke="#000000" strokeWidth={1 / transform.k} className="cursor-move" onMouseDown={(e) => handlePointDragStart(e, el.id, 'arc', index)} />
                ))}
                {isSelected && ( <g className="pointer-events-none" opacity="0.5"> <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#000000" strokeDasharray={`4 ${4 / transform.k}`} strokeWidth={1/transform.k} /> <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#000000" strokeDasharray={`4 ${4 / transform.k}`} strokeWidth={1/transform.k} /> </g> )}
            </g>
        );
    };

    const StickerElement = ({ el, isSelected }) => {
        const isEditing = editingStickerId === el.id;
        const buttonSize = 16 / transform.k;
        const padding = 4 / transform.k;
        let renderX = el.x; let renderY = el.y;
        if (el.pinnedToArcId) {
            const arc = elements.find(a => a.id === el.pinnedToArcId);
            if (arc) { const pt = getBezierPoint(el.t, arc.points[0], arc.points[1], arc.points[2]); renderX = pt.x; renderY = pt.y; }
        }
        if (el.pinnedToArcId && el.isCollapsed) {
             const dotRadius = 8 / transform.k;
             return (
                <g transform={`translate(${renderX}, ${renderY})`} onMouseDown={(e) => handleStickerDragStart(e, el.id, 'sticker')} onClick={(e) => handleElementClick(el.id, e)} onDoubleClick={() => toggleStickerCollapse(el.id)} className="cursor-pointer">
                    <circle r={dotRadius} fill={el.color} stroke="#000" strokeWidth={isSelected ? 2/transform.k : 1/transform.k} />
                    {isSelected && ( <g transform={`translate(${dotRadius + 4/transform.k}, ${-dotRadius})`} onClick={(e) => { e.stopPropagation(); toggleStickerCollapse(el.id); }} onMouseDown={(e) => e.stopPropagation()}> <rect width={buttonSize} height={buttonSize} fill="white" rx={2} /> <Maximize2 size={buttonSize} color="#333" /> </g> )}
                </g>
             );
        }
        return (
            <g transform={`translate(${renderX}, ${renderY})`} onMouseDown={(e) => handleStickerDragStart(e, el.id, 'sticker')} onDoubleClick={() => onEditClick(el.id)} onClick={(e) => handleElementClick(el.id, e)} className="cursor-move">
                <rect width={el.width} height={el.height} fill="#000000" opacity="0.1" transform="translate(2, 2)" rx={4} ry={4} />
                <rect width={el.width} height={el.height} fill={el.color} stroke={isSelected ? '#09f' : '#a8a29e'} strokeWidth={isSelected ? (2 / transform.k) : (1 / transform.k)} rx={4} ry={4} />
                {isEditing ? (
                    <foreignObject width={el.width} height={el.height}>
                         <div xmlns="http://www.w3.org/1999/xhtml" className="w-full h-full p-2 overflow-hidden" onMouseDown={(e) => e.stopPropagation()}>
                            <EditableTextarea initialText={el.text} onEditingEnd={(newText) => { setEditingStickerId(null); setElements(prev => prev.map(elem => elem.id === el.id ? { ...elem, text: newText } : elem)); }} />
                        </div>
                    </foreignObject>
                ) : (
                    <>
                        <foreignObject width={el.width} height={el.height} className="p-2 pointer-events-none"> <div xmlns="http://www.w3.org/1999/xhtml" className="w-full h-full p-2 overflow-hidden" style={{ fontSize: `14px`, lineHeight: `1.2`, wordWrap: 'break-word' }}>{el.text}</div> </foreignObject>
                        {isSelected && (
                            <g transform={`translate(${el.width - (buttonSize + padding)}, ${padding})`}>
                                {el.pinnedToArcId && ( <g transform={`translate(${-4 * (buttonSize + padding)}, 0)`} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); toggleStickerCollapse(el.id); }} className="cursor-pointer" title="Свернуть в точку"> <rect x="-2" y="-2" width={buttonSize + 4} height={buttonSize + 4} fill="transparent" /> <Minimize2 size={buttonSize} color="#333" /> </g> )}
                                {el.pinnedToArcId && ( <g transform={`translate(${-3 * (buttonSize + padding)}, 0)`} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); detachSticker(el.id); }} className="cursor-pointer" title="Открепить от дуги"> <rect x="-2" y="-2" width={buttonSize + 4} height={buttonSize + 4} fill="transparent" /> <Unlock size={buttonSize} color="#333" /> </g> )}
                                <g onMouseDown={(e) => e.stopPropagation()} onClick={() => onEditClick(el.id)} className="cursor-pointer" title="Редактировать текст"> <rect x="-2" y="-2" width={buttonSize + 4} height={buttonSize + 4} fill="transparent" /> <Edit3 size={buttonSize} color="#333" /> </g>
                                <g transform={`translate(${- (buttonSize + padding)}, 0)`} onMouseDown={(e) => e.stopPropagation()} onClick={() => onPinClick(el.id)} className="cursor-pointer" title="Привязать к тексту"> <rect x="-2" y="-2" width={buttonSize + 4} height={buttonSize + 4} fill="transparent" /> <MapPin size={buttonSize} color={el.anchorId ? '#065f46' : '#666'} /> </g>
                                <g transform={`translate(${-(buttonSize + padding) * 2}, 0)`} onMouseDown={(e) => e.stopPropagation()} onClick={() => el.anchorId && onJumpClick(el.anchorId)} className={el.anchorId ? "cursor-pointer" : "cursor-not-allowed"} title="Перейти к тексту"> <rect x="-2" y="-2" width={buttonSize + 4} height={buttonSize + 4} fill="transparent" /> <Zap size={buttonSize} color={el.anchorId ? '#10b981' : '#666'} /> </g>
                            </g>
                        )}
                    </>
                )}
            </g>
        );
    };

    return (
        <div className="fixed inset-0 bg-gray-800 z-50 flex" onMouseUp={handleMouseUp}>
            <div className="flex-grow h-full relative overflow-hidden" onMouseMove={handleMouseMove}>
                <svg ref={svgRef} width="100%" height="100%" className="bg-gray-200" onWheel={handleWheel} onMouseDown={handleMouseDown} onContextMenu={handleContextMenu} style={{ cursor: isPanning ? 'grabbing' : 'grab' }}>
                    <rect id="svg-background" width="100%" height="100%" fill="transparent" />
                    <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.k})`}>
                        <line x1="-10000" y1="0" x2="10000" y2="0" stroke="#6b7280" strokeWidth="2" />
                        {elements.filter(el => el.type === 'arc').map(el => <ArcElement key={el.id} el={el} isSelected={selectedElementId === el.id} />)}
                        {elements.filter(el => el.type === 'sticker').map(el => <StickerElement key={el.id} el={el} isSelected={selectedElementId === el.id} />)}
                    </g>
                </svg>
                {contextMenu.visible && (
                    <div style={{ top: contextMenu.y, left: contextMenu.x }} className="absolute bg-white shadow-xl rounded-lg py-2 z-50 text-sm">
                        <button onClick={addArc} className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-100 w-full"> <GitBranchPlus className="w-4 h-4 text-blue-500" /> <span>Добавить дугу</span> </button>
                        <button onClick={addSticker} className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-100 w-full"> <StickyNote className="w-4 h-4 text-yellow-500" /> <span>Добавить стикер</span> </button>
                    </div>
                )}
            </div>
            <div className="w-64 h-full bg-white shadow-lg p-4 overflow-y-auto flex-shrink-0">
                <div className="flex justify-between items-center mb-4"> <h3 className="text-lg font-bold">Легенда</h3> <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200"> <X className="w-5 h-5" /> </button> </div>
                <p className="text-xs text-gray-500 mb-2">Задайте цвета для ваших сюжетных линий.</p>
                <div className="space-y-2 mb-4">
                    {legend.map(item => (
                        <div key={item.id} className="flex items-center space-x-2">
                            <input type="color" value={item.color} onChange={(e) => handleLegendChange(item.id, 'color', e.target.value)} className="w-6 h-6 rounded border-none p-0 cursor-pointer" />
                            <input type="text" value={item.name} onChange={(e) => handleLegendChange(item.id, 'name', e.target.value)} className="flex-grow p-1 border rounded text-sm" />
                            <button onClick={() => handleDeleteLegendItem(item.id)} className="p-1 text-gray-400 hover:text-red-500"> <Trash2 className="w-3 h-3" /> </button>
                        </div>
                    ))}
                </div>
                <button onClick={handleAddLegendItem} className="text-xs text-indigo-600 hover:underline">+ Добавить цвет</button>
                {selectedElementId && elements.find(el => el.id === selectedElementId)?.type === 'arc' && (
                    <div className="mt-6 border-t pt-4"> <h4 className="font-semibold mb-2">Выбрана Дуга</h4> <div className="flex flex-wrap gap-2"> {legend.map(item => ( <button key={item.id} onClick={() => handleSetArcColor(item.color)} className="w-6 h-6 rounded-full border border-gray-300" style={{ backgroundColor: item.color }} title={item.name} /> ))} </div> </div>
                )}
                {selectedElementId && elements.find(el => el.id === selectedElementId)?.type === 'sticker' && (
                    <div className="mt-6 border-t pt-4"> <h4 className="font-semibold mb-2">Выбран Стикер</h4> <div className="text-xs text-gray-600 space-y-2"> <p className="flex items-center"><Edit3 className="w-3 h-3 mr-2" /> Редактировать текст</p> <p className="flex items-center"><MapPin className="w-3 h-3 mr-2" /> Привязать к тексту книги</p> <p className="flex items-center"><Minimize2 className="w-3 h-3 mr-2" /> Свернуть (если на дуге)</p> <p className="flex items-center"><Unlock className="w-3 h-3 mr-2" /> Открепить от дуги</p> </div> </div>
                )}
            </div>
        </div>
    );
};


// --- КОМПОНЕНТ ЛИНЕЙКИ (RULER) ---
const Ruler = ({ 
    pageMargins, setPageMargins, 
    paragraphIndents, setParagraphIndents,
    showGuide, setShowGuide, setGuidePos
}) => {
    const RULER_HEIGHT = 24;
    const PAGE_WIDTH_PX = 816; // Стандарт A4 при 96 DPI (приближенно)
    const MIN_CONTENT_WIDTH = 100; // Минимальная ширина текста
    
    // Преобразование пикселей в экранные координаты для рендеринга
    const scale = 1; 

    const [dragging, setDragging] = useState(null);
    const rulerRef = useRef(null);

    // Обработчики перетаскивания
    const handleMouseDown = (e, type) => {
        e.preventDefault();
        e.stopPropagation();
        setDragging(type);
        setShowGuide(true);
        document.body.style.cursor = 'ew-resize';
    };

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (!dragging || !rulerRef.current) return;
            
            const rect = rulerRef.current.getBoundingClientRect();
            const relativeX = e.clientX - rect.left;
            
            // Жесткое ограничение в пределах страницы (0 - 816) для направляющей
            const rawClampedX = Math.max(0, Math.min(relativeX, PAGE_WIDTH_PX));
            
            setGuidePos(rawClampedX); // Позиция синей линии

            if (dragging === 'leftMargin') {
                const maxLeft = PAGE_WIDTH_PX - pageMargins.right - MIN_CONTENT_WIDTH;
                const newVal = Math.max(0, Math.min(rawClampedX, maxLeft));
                setPageMargins(prev => ({ ...prev, left: newVal }));
            } else if (dragging === 'rightMargin') {
                const minX = pageMargins.left + MIN_CONTENT_WIDTH;
                const safeX = Math.max(minX, Math.min(rawClampedX, PAGE_WIDTH_PX));
                const newVal = PAGE_WIDTH_PX - safeX;
                setPageMargins(prev => ({ ...prev, right: newVal }));
            } else if (dragging === 'firstLineIndent') {
                // ИСПРАВЛЕНИЕ 2: Ограничиваем X, чтобы он не уходил левее поля (Margin Left)
                // С добавлением небольшого отступа, если нужно, но строго pageMargins.left
                const safeX = Math.max(pageMargins.left, rawClampedX);
                setGuidePos(safeX); // Обновляем направляющую тоже
                
                const newFirstLineIndent = safeX - pageMargins.left - paragraphIndents.left;
                setParagraphIndents(prev => ({ ...prev, firstLine: newFirstLineIndent }));

            } else if (dragging === 'leftIndent') {
                // ИСПРАВЛЕНИЕ 2: То же самое для левого отступа абзаца
                const safeX = Math.max(pageMargins.left, rawClampedX);
                setGuidePos(safeX);

                const newLeftIndent = safeX - pageMargins.left;
                setParagraphIndents(prev => ({ ...prev, left: newLeftIndent }));

            } else if (dragging === 'rightIndent') {
                // Ограничиваем справа (не может уйти правее поля Right Margin)
                const safeX = Math.min(PAGE_WIDTH_PX - pageMargins.right, rawClampedX);
                setGuidePos(safeX);
                
                const newRightIndent = PAGE_WIDTH_PX - pageMargins.right - safeX;
                setParagraphIndents(prev => ({ ...prev, right: newRightIndent }));
            }
        };

        const handleMouseUp = () => {
            if (dragging) {
                setDragging(null);
                setShowGuide(false);
                document.body.style.cursor = 'default';
            }
        };

        if (dragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [dragging, pageMargins, paragraphIndents, setPageMargins, setParagraphIndents, setGuidePos, setShowGuide]);

    // Генерация делений линейки
    const ticks = [];
    for (let i = 0; i < PAGE_WIDTH_PX; i += 10) {
        const isMajor = i % 100 === 0;
        const height = isMajor ? 10 : 5;
        ticks.push(<div key={i} className="absolute bg-gray-400" style={{ left: i, bottom: 0, width: 1, height: height }} />);
        if (isMajor && i > 0) {
            ticks.push(<div key={`t-${i}`} className="absolute text-[8px] text-gray-500 font-sans select-none" style={{ left: i + 2, top: 0 }}>{i / 100}</div>);
        }
    }

    // Позиции маркеров для рендеринга
    const leftMarginPos = pageMargins.left;
    const rightMarginPos = PAGE_WIDTH_PX - pageMargins.right;
    
    // Маркеры параграфа (относительно контента)
    const paraLeftPos = leftMarginPos + paragraphIndents.left;
    const paraFirstLinePos = paraLeftPos + paragraphIndents.firstLine; 
    const paraRightPos = rightMarginPos - paragraphIndents.right;

    return (
        <div className="relative h-6 bg-gray-100 border-b border-gray-300 select-none flex-shrink-0" style={{ width: PAGE_WIDTH_PX }}>
            {/* Сама линейка (деления) */}
            <div ref={rulerRef} className="absolute inset-0 overflow-hidden cursor-text">
                {ticks}
            </div>

            {/* Серая зона левого поля */}
            <div className="absolute top-0 bottom-0 left-0 bg-gray-300 opacity-50 cursor-ew-resize group" 
                 style={{ width: leftMarginPos }}
                 onMouseDown={(e) => handleMouseDown(e, 'leftMargin')}>
                 <div className="hidden group-hover:block absolute right-0 top-0 bottom-0 w-1 bg-blue-400"></div>
            </div>

            {/* Серая зона правого поля */}
            <div className="absolute top-0 bottom-0 right-0 bg-gray-300 opacity-50 cursor-ew-resize group" 
                 style={{ left: rightMarginPos, right: 0 }} 
                 onMouseDown={(e) => handleMouseDown(e, 'rightMargin')}>
                 <div className="hidden group-hover:block absolute left-0 top-0 bottom-0 w-1 bg-blue-400"></div>
            </div>

            {/* Маркеры параграфа */}
            {/* 1. Отступ первой строки (Верхний прямоугольник/треугольник) */}
            <div className="absolute top-0 w-0 h-0 cursor-ew-resize z-20 hover:scale-110 transition-transform"
                 style={{ left: Math.max(0, Math.min(PAGE_WIDTH_PX, paraFirstLinePos)) - 5 }} 
                 onMouseDown={(e) => handleMouseDown(e, 'firstLineIndent')}>
                 {/* Рисуем прямоугольник */}
                 <div className="w-[10px] h-[5px] bg-blue-500"></div>
            </div>

            {/* 2. Левый отступ (Нижний треугольник) */}
            <div className="absolute top-[5px] w-0 h-0 cursor-ew-resize z-20 hover:scale-110 transition-transform"
                 style={{ left: Math.max(0, Math.min(PAGE_WIDTH_PX, paraLeftPos)) - 6 }} 
                 onMouseDown={(e) => handleMouseDown(e, 'leftIndent')}>
                 {/* Треугольник вниз */}
                 <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[8px] border-b-blue-500"></div>
                 {/* Прямоугольник под ним */}
                 <div className="w-[12px] h-[6px] bg-blue-500 mt-[-1px]"></div>
            </div>

            {/* 3. Правый отступ (Треугольник) */}
            <div className="absolute top-[12px] w-0 h-0 cursor-ew-resize z-20 hover:scale-110 transition-transform"
                 style={{ left: Math.max(0, Math.min(PAGE_WIDTH_PX, paraRightPos)) - 6 }} 
                 onMouseDown={(e) => handleMouseDown(e, 'rightIndent')}>
                 <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[8px] border-b-blue-500"></div>
            </div>

        </div>
    );
};

// --- СПИСОК ПРОЕКТОВ ---
const ProjectListPage = ({ userId, navigateToEditor }) => {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const getDocCollectionRef = useCallback((uid) => {
    return collection(db, 'artifacts', appId, 'users', uid, 'writer_docs');
  }, [db, appId]);

  useEffect(() => {
    if (!userId || !db) { setIsLoading(false); return; }
    setIsLoading(true);
    const docsRef = getDocCollectionRef(userId);
    const q = query(docsRef);
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      docs.sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
      setDocuments(docs);
      setIsLoading(false);
    }, (error) => { console.error("Ошибка подписки на документы:", error); setIsLoading(false); });
    return () => unsubscribe();
  }, [userId, getDocCollectionRef]);

  // Добавлена функция удаления проекта прямо из списка
  const deleteProject = async (e, docId) => {
    e.stopPropagation(); // Чтобы не открывался редактор при клике
    if (!userId || !db) return;
    if (confirm("Вы уверены, что хотите удалить этот проект?")) {
        try {
            const docRef = doc(db, 'artifacts', appId, 'users', userId, 'writer_docs', docId);
            await deleteDoc(docRef);
        } catch (e) { console.error("Ошибка удаления:", e); }
    }
  };

  const createNewDocument = async () => {
    if (!userId || !db) return;
    try {
      const newDocRef = doc(getDocCollectionRef(userId));
      const newDocData = {
        title: 'Новый Документ ' + (documents.length + 1),
        content: '<p>Начните писать свой роман здесь...</p>',
        focals: FOCAL_COLORS_DEFAULT,
        arcs: [{ id: crypto.randomUUID(), title: 'Первая Арка', summary: 'Опишите ключевую сюжетную линию', color: '#60a5fa', anchorId: null }],
        matPart: [],
        pageMargins: { top: 96, bottom: 96, left: 96, right: 96 }, // Default 1 inch approx
        visualizationData: null, // Явное указание null
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      // Сначала ждем создания документа на сервере/кэше
      await setDoc(newDocRef, newDocData);
      // Только потом переходим
      navigateToEditor(newDocRef.id); 
    } catch (e) { console.error("Ошибка создания документа:", e); }
  };

  const handleLogout = async () => {
      try { await signOut(auth); } catch (e) { console.error("Logout failed:", e); }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <header className="p-4 bg-white border-b border-gray-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-2">
            <Feather className="w-6 h-6 text-indigo-600" />
            <h1 className="text-xl font-bold text-gray-800">Ваши проекты</h1>
        </div>
        <div className="flex items-center space-x-4">
            <button onClick={createNewDocument} className="p-2 rounded-full transition shadow-lg bg-indigo-500 hover:bg-indigo-600 text-white" title="Создать новый документ"> <Plus className="w-5 h-5" /> </button>
            <button onClick={handleLogout} className="text-gray-500 hover:text-red-500 p-2" title="Выйти"> <LogOut className="w-5 h-5" /> </button>
        </div>
      </header>

      <main className="flex-grow p-4 md:p-8">
        {isLoading && ( <div className="flex flex-col items-center justify-center p-8 text-indigo-600"> <Loader2 className="w-8 h-8 animate-spin mb-2" /> <p className="text-sm">Загрузка проектов...</p> </div> )}
        {!isLoading && documents.length === 0 && ( <div className="text-center text-gray-500 p-10 bg-white rounded-lg shadow"> <p className="text-lg">У вас пока нет проектов.</p> <p className="mt-2">Нажмите кнопку <Plus className="w-4 h-4 inline-block mx-1" /> чтобы создать свой первый проект.</p> </div> )}
        {!isLoading && documents.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {documents.map(doc => (
              <div key={doc.id} onClick={() => navigateToEditor(doc.id)} className="bg-white p-5 rounded-xl shadow-lg cursor-pointer transition-all duration-200 hover:shadow-xl hover:scale-105 border-t-4 border-indigo-500 flex flex-col justify-between group">
                <div>
                    <h3 className="text-lg font-bold text-gray-800 truncate">{doc.title}</h3>
                    {doc.updatedAt && ( <p className="text-sm text-gray-500 mt-2"> Обновлено: {new Date(doc.updatedAt.seconds * 1000).toLocaleString('ru-RU')} </p> )}
                </div>
                {/* Кнопка удаления на карточке проекта */}
                <div className="mt-4 flex justify-end">
                    <button 
                        onClick={(e) => deleteProject(e, doc.id)}
                        className="text-gray-400 hover:text-red-500 p-2 rounded-full hover:bg-red-50 transition opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="Удалить проект"
                    >
                        <Trash2 className="w-5 h-5" />
                    </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <footer className="p-4 bg-white border-t border-gray-200 text-center"> <div className="p-3 text-xs text-gray-500"> <p className="font-semibold mb-1">Ваш User ID (UID):</p> <code className="break-all text-xs bg-gray-100 p-1 rounded"> {userId || 'Ожидание...'} </code> </div> </footer>
    </div>
  );
};


// --- РЕДАКТОР ---
const FocalGutter = ({ items }) => {
    return (
        <div className="w-4 bg-transparent flex-shrink-0 relative hidden md:block h-full min-h-[1056px] mr-1">
            {items.map((item, idx) => (
                <div key={idx} className="absolute right-0 w-1.5 rounded-l-sm opacity-80 transition-all duration-300" style={{ top: item.top, height: item.height, backgroundColor: item.color, right: '0px' }} />
            ))}
        </div>
    );
};

const FocalFilterView = ({ content, filterColor, onExit }) => {
    const [filteredSegments, setFilteredSegments] = useState([]);
    useEffect(() => {
        if (!content || !filterColor) return;
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = content;
        const segments = [];
        const walker = document.createTreeWalker(tempDiv, NodeFilter.SHOW_ELEMENT, null, false);
        let node;
        while(node = walker.nextNode()) {
             const styleColor = node.style.color;
             const attrColor = node.getAttribute('color');
             const nodeColor = styleColor || attrColor;
             if (nodeColor) {
                 const nodeHex = rgbToHex(nodeColor) || nodeColor;
                 if (nodeHex.toLowerCase() === filterColor.toLowerCase()) {
                     segments.push(node.innerText);
                 }
             }
        }
        setFilteredSegments(segments);
    }, [content, filterColor]);

    return (
        <div className="w-full h-full bg-white p-8 overflow-y-auto rounded-lg shadow-inner border border-indigo-100">
            <div className="flex justify-between items-center mb-6 pb-4 border-b">
                 <h3 className="text-xl font-bold flex items-center">
                     <Filter className="w-5 h-5 mr-2" style={{color: filterColor}} />
                     Фильтр по фокалу
                 </h3>
                 <button onClick={onExit} className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-gray-700 font-medium transition">
                     Вернуться к полному тексту
                 </button>
            </div>
            {filteredSegments.length === 0 ? (
                <p className="text-gray-500 italic">Текста с этим цветом не найдено.</p>
            ) : (
                <div className="space-y-4">
                    {filteredSegments.map((seg, idx) => (
                        <div key={idx} className="p-4 rounded bg-gray-50 border-l-4" style={{borderColor: filterColor}}>
                            {seg}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const EditorPage = ({ userId, docId, navigateToList }) => {
  const editorRef = useRef(null); 
  const debounceTimerRef = useRef(null);
  const fileInputRef = useRef(null);
  const isSaving = useRef(false);

  const [currentTitle, setCurrentTitle] = useState('Загрузка...');
  const [currentContent, setCurrentContent] = useState('');
  const [focalCharacters, setFocalCharacters] = useState(FOCAL_COLORS_DEFAULT); 
  const [arcs, setArcs] = useState([]); 
  const [matPart, setMatPart] = useState([]); 
  const [visualizationData, setVisualizationData] = useState(null);
  const [gutterData, setGutterData] = useState([]); 
  
  // Ruler State
  const [showRuler, setShowRuler] = useState(true);
  const [pageMargins, setPageMargins] = useState({ top: 96, bottom: 96, left: 96, right: 96 });
  const [paragraphIndents, setParagraphIndents] = useState({ left: 0, right: 0, firstLine: 0 });
  const [showGuide, setShowGuide] = useState(false);
  const [guidePos, setGuidePos] = useState(0);

  const [isDocLoading, setIsDocLoading] = useState(true);
  const [isPanelOpen, setIsPanelOpen] = useState(window.innerWidth >= 1200); 
  const [activeTab, setActiveTab] = useState('arcs'); 
  const [activeFocalColor, setActiveFocalColor] = useState(null); 
  const [filterModeFocal, setFilterModeFocal] = useState(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  
  const [panelWidth, setPanelWidth] = useState(384); 
  const [isResizing, setIsResizing] = useState(false);
  const MIN_PANEL_WIDTH = 250; const MAX_PANEL_RATIO = 0.8; 

  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [activeAccordion, setActiveAccordion] = useState(null); 
  const [isVisualizationOpen, setIsVisualizationOpen] = useState(false);
  const [isAutoIndentOn, setIsAutoIndentOn] = useState(false);
  
  const [pinningStickerId, setPinningStickerId] = useState(null);

  const [activeFormat, setActiveFormat] = useState({ bold: false, italic: false, underline: false, strikeThrough: false });
  const [currentFontSize, setCurrentFontSize] = useState('3'); 
  const [currentFontName, setCurrentFontName] = useState(AVAILABLE_FONTS[0].split(',')[0].trim());
  const [currentLineSpacing, setCurrentLineSpacing] = useState('1.15');

  // Загружаем шрифты
  useEffect(() => {
    const link = document.createElement('link');
    link.href = GOOGLE_FONTS_LINK;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => document.head.removeChild(link);
  }, []);

  const updateGutter = useCallback(() => {
      if (!editorRef.current) return;
      const paragraphs = editorRef.current.childNodes;
      const newGutterData = [];
      Array.from(paragraphs).forEach(node => {
          if (node.nodeType !== 1) return;
          let color = null;
          const getColor = (el) => {
              if (el.style && el.style.color) return el.style.color;
              if (el.getAttribute && el.getAttribute('color')) return el.getAttribute('color');
              return null;
          };
          color = getColor(node);
          if (!color) { const coloredEl = node.querySelector('[color], [style*="color"]'); if (coloredEl) color = getColor(coloredEl); }
          const isDefaultColor = !color || color === 'black' || color === '#000000' || color === 'rgb(0, 0, 0)';
          if (!isDefaultColor) { newGutterData.push({ top: node.offsetTop, height: node.offsetHeight, color: color }); }
      });
      setGutterData(newGutterData);
  }, []);

  useEffect(() => { updateGutter(); window.addEventListener('resize', updateGutter); return () => window.removeEventListener('resize', updateGutter); }, [currentContent, updateGutter]);

  // Восстановление текста
  useEffect(() => {
    if (!filterModeFocal && editorRef.current && editorRef.current.innerHTML === '' && currentContent) {
         editorRef.current.innerHTML = currentContent;
    }
  }, [filterModeFocal, currentContent]);


  useEffect(() => {
    if (!docId || !db || !userId) { navigateToList(); return; }
    const docRef = doc(db, 'artifacts', appId, 'users', userId, 'writer_docs', docId);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setCurrentTitle(data.title || 'Новый Документ');
        const serverContent = data.content || '<p>Начните писать свой роман здесь...</p>';
        
        if (isDocLoading && editorRef.current) { editorRef.current.innerHTML = serverContent; setCurrentContent(serverContent); setIsDocLoading(false); }
        else if (editorRef.current && !docSnap.metadata.hasPendingWrites && document.activeElement !== editorRef.current && !isSaving.current && serverContent !== editorRef.current.innerHTML) {
            editorRef.current.innerHTML = serverContent; setCurrentContent(serverContent);
        }
        
        setFocalCharacters(data.focals || FOCAL_COLORS_DEFAULT);
        setArcs(data.arcs || []);
        setMatPart(data.matPart || []);
        if (data.pageMargins) setPageMargins(data.pageMargins);
        setVisualizationData(data.visualizationData ?? null); 
        if (isDocLoading) setIsDocLoading(false);
      } else { navigateToList(); }
    }, (error) => { console.error("Ошибка подписки на контент:", error); navigateToList(); });
    return () => unsubscribe();
  }, [docId, userId, db, appId, navigateToList, isDocLoading]);

  const saveDocument = useCallback(async (updates) => {
    if (!docId || !userId || !db) return;
    isSaving.current = true; 
    try {
      const docRef = doc(db, 'artifacts', appId, 'users', userId, 'writer_docs', docId);
      await setDoc(docRef, { ...updates, updatedAt: serverTimestamp() }, { merge: true });
    } catch (e) { console.error("Ошибка сохранения:", e); } finally { setTimeout(() => { isSaving.current = false; }, 100); }
  }, [docId, userId, db, appId]);
  
  const saveVisualization = useCallback((visData) => {
      setVisualizationData(visData);
      saveDocument({ visualizationData: visData });
  }, [saveDocument]);

  const saveMargins = useCallback((newMargins) => {
      saveDocument({ pageMargins: newMargins });
  }, [saveDocument]);

  // Sync Ruler with Current Selection
  const checkSelectionStyles = useCallback(() => {
      const selection = window.getSelection();
      if (!selection.rangeCount) return;
      
      let node = selection.anchorNode;
      if (node.nodeType === 3) node = node.parentNode; // Text node -> Element
      
      // Find closest block element (p, div, li)
      const block = node.closest('p, div, li, h1, h2, h3, h4, h5, h6');
      if (block) {
          const style = window.getComputedStyle(block);
          const marginLeft = parseInt(style.marginLeft) || 0;
          const marginRight = parseInt(style.marginRight) || 0;
          const textIndent = parseInt(style.textIndent) || 0;
          
          setParagraphIndents({
              left: marginLeft,
              right: marginRight,
              firstLine: textIndent
          });
      }
  }, []);

  const updateActiveBlockStyle = (styleProps) => {
      const selection = window.getSelection();
      if (!selection.rangeCount) return;
      let node = selection.anchorNode;
      if (node && editorRef.current.contains(node)) {
         if (node.nodeType === 3) node = node.parentNode;
         const block = node.closest('p, div, li, h1, h2, h3');
         if (block) {
             if (styleProps.left !== undefined) block.style.marginLeft = `${styleProps.left}px`;
             if (styleProps.right !== undefined) block.style.marginRight = `${styleProps.right}px`;
             if (styleProps.firstLine !== undefined) block.style.textIndent = `${styleProps.firstLine}px`;
             handleContentUpdate();
         }
      }
  };

  const handleIndentChange = (newIndentsFn) => {
      setParagraphIndents(prev => {
          const next = typeof newIndentsFn === 'function' ? newIndentsFn(prev) : newIndentsFn;
          updateActiveBlockStyle(next);
          return next;
      });
  };
  
  const handlePageMarginChange = (newMarginsFn) => {
      setPageMargins(prev => {
          const next = typeof newMarginsFn === 'function' ? newMarginsFn(prev) : newMarginsFn;
          saveMargins(next);
          return next;
      });
  };

  // --- ЛОГИКА ЭКСПОРТА (DOC, TXT, PDF) ---
  const exportToWord = () => {
    if (!editorRef.current) return;
    const preHtml = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Document</title></head><body>";
    const postHtml = "</body></html>";
    const html = preHtml + editorRef.current.innerHTML + postHtml;
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const downloadLink = document.createElement("a");
    document.body.appendChild(downloadLink);
    downloadLink.href = URL.createObjectURL(blob);
    downloadLink.download = `${currentTitle || 'document'}.doc`;
    downloadLink.click();
    document.body.removeChild(downloadLink);
    setShowExportMenu(false);
  };

  const exportToTxt = () => {
      if (!editorRef.current) return;
      const text = editorRef.current.innerText;
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${currentTitle || 'document'}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setShowExportMenu(false);
  };

  const handlePrint = () => {
      window.print();
      setShowExportMenu(false);
  };

  // --- ЛОГИКА ИМПОРТА (TXT) ---
  const handleImportClick = () => { if (fileInputRef.current) fileInputRef.current.click(); };
  const handleImportFile = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (event) => {
          try {
              const text = event.target.result;
              const htmlContent = text.split('\n').map(line => `<p>${line}</p>`).join('');
              if (editorRef.current) editorRef.current.innerHTML = htmlContent;
              setCurrentContent(htmlContent);
              await saveDocument({ content: htmlContent });
              alert('Текст успешно загружен!');
          } catch (err) { console.error(err); alert('Ошибка при чтении файла.'); }
      };
      reader.readAsText(file);
      e.target.value = ''; 
  };

  const updateFormatState = useCallback(() => {
        if (!editorRef.current || document.activeElement !== editorRef.current) return;
        const newFormat = {
            bold: document.queryCommandState('bold'), italic: document.queryCommandState('italic'),
            underline: document.queryCommandState('underline'), strikeThrough: document.queryCommandState('strikeThrough'),
        };
        try { newFormat.blockquote = document.queryCommandValue('formatBlock').toLowerCase() === 'blockquote'; } catch (e) { newFormat.blockquote = false; }
        setActiveFormat(newFormat);
        
        // Font Size
        const fontSizeValue = document.queryCommandValue('fontSize'); 
        setCurrentFontSize(fontSizeValue || '3'); 
        
        // Font Name
        let fontNameValue = document.queryCommandValue('fontName').replace(/"/g, '').toLowerCase();
        const foundFont = AVAILABLE_FONTS.find(font => font.toLowerCase().includes(fontNameValue));
        setCurrentFontName(foundFont || AVAILABLE_FONTS[0].split(',')[0].trim());
        
        checkSelectionStyles(); // Sync Ruler
  }, [checkSelectionStyles]); 

  const deleteCurrentDocument = useCallback(async () => {
    if (!docId || !userId || !db) return;
    if (confirm("Вы уверены? Это действие нельзя отменить.")) {
        try {
            const docRef = doc(db, 'artifacts', appId, 'users', userId, 'writer_docs', docId);
            await deleteDoc(docRef);
            navigateToList(); 
        } catch (e) { console.error("Ошибка удаления:", e); }
    }
  }, [docId, userId, db, appId, navigateToList]);

  const handleContentUpdate = () => {
    updateGutter();
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      if (!editorRef.current) return;
      const newContent = editorRef.current.innerHTML;
      setCurrentContent(newContent); 
      if (docId) saveDocument({ content: newContent });
    }, 750); 
  };

  const handleTitleChange = (e) => { const newTitle = e.target.value; setCurrentTitle(newTitle); saveDocument({ title: newTitle }); };
  const applyFocalStyleToSelection = (hexColor) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    try {
        document.execCommand('foreColor', false, hexColor);
        handleContentUpdate(); setActiveFocalColor(null); 
    } catch (error) { console.error("Ошибка color:", error); }
  };

  const applyTextCommand = useCallback((command, value = null) => {
    if (!editorRef.current) return;
    editorRef.current.focus(); 
    try {
        if (command === 'formatBlock' && value === 'blockquote') {
            document.execCommand('formatBlock', false, activeFormat.blockquote ? 'p' : 'blockquote');
        } else if (command === 'lineHeight') {
            const selection = window.getSelection();
            if (selection.rangeCount) {
                 let node = selection.anchorNode;
                 if (node.nodeType === 3) node = node.parentNode;
                 const block = node.closest('p, div, li');
                 if (block) {
                     block.style.lineHeight = value;
                     setCurrentLineSpacing(value);
                     handleContentUpdate();
                 }
            }
        } else if (value) {
            document.execCommand(command, false, value);
        } else {
            document.execCommand(command, false, null);
        }
        setTimeout(() => { updateFormatState(); }, 50);
        handleContentUpdate();
    } catch (error) { console.error(`Ошибка cmd '${command}':`, error); }
  }, [updateFormatState, activeFormat.blockquote]); 

  const handleEditorKeyDown = (e) => {
    if (e.key === 'Tab') { e.preventDefault(); e.shiftKey ? applyTextCommand('outdent') : applyTextCommand('indent'); }
    setTimeout(checkSelectionStyles, 50); // Sync Ruler
  };

  const startResize = useCallback(() => { if (isPanelOpen && window.innerWidth >= 768) { setIsResizing(true); document.body.style.userSelect = 'none'; document.body.style.cursor = 'col-resize'; } }, [isPanelOpen]);
  const stopResize = useCallback(() => { if (isResizing) { setIsResizing(false); document.body.style.userSelect = 'auto'; document.body.style.cursor = 'auto'; } }, [isResizing]);
  const resize = useCallback((e) => { if (!isResizing) return; const newWidth = window.innerWidth - e.clientX; const maxWidth = window.innerWidth * MAX_PANEL_RATIO; setPanelWidth(Math.min(Math.max(newWidth, MIN_PANEL_WIDTH), maxWidth)); }, [isResizing, MIN_PANEL_WIDTH, MAX_PANEL_RATIO]);
  useEffect(() => { if (isResizing) { window.addEventListener('mousemove', resize); window.addEventListener('mouseup', stopResize); } return () => { window.removeEventListener('mousemove', resize); window.removeEventListener('mouseup', stopResize); }; }, [isResizing, resize, stopResize]);

  const stats = useMemo(() => {
    const plainText = editorRef.current?.innerText || ''; 
    const charCount = plainText.length;
    const wordCount = plainText.trim().split(/\s+/).filter(w => w.length > 0).length;
    const authorsSheets = (charCount / CHARACTERS_PER_AUTHORS_SHEET).toFixed(2);
    return { charCount, wordCount, authorsSheets };
  }, [currentContent]); 

  const setArcAnchor = (arcId) => {
    if (!editorRef.current) return;
    editorRef.current.focus(); 
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || !editorRef.current.contains(selection.anchorNode)) return;
    const range = selection.getRangeAt(0);
    const anchor = document.createElement('a');
    anchor.id = `arc-${arcId}`; anchor.className = 'arc-marker'; anchor.style.display = 'inline-block'; anchor.style.width = '1px'; anchor.style.height = '1px'; anchor.style.visibility = 'hidden'; anchor.textContent = '\u200b'; 
    range.insertNode(anchor);
    const updatedArcs = arcs.map(arc => arc.id === arcId ? { ...arc, anchorId: `arc-${arcId}` } : arc);
    setArcs(updatedArcs); handleContentUpdate(); saveDocument({ arcs: updatedArcs }); 
  };

  const setStickerAnchor = (stickerId) => {
    if (!editorRef.current || !visualizationData) return;
    editorRef.current.focus(); 
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || !editorRef.current.contains(selection.anchorNode)) { setPinningStickerId(null); return; }
    const range = selection.getRangeAt(0);
    const anchorId = `sticker-${stickerId}`; 
    const oldSticker = visualizationData.elements.find(el => el.id === stickerId);
    if (oldSticker && oldSticker.anchorId) { const oldAnchorEl = document.getElementById(oldSticker.anchorId); if (oldAnchorEl) oldAnchorEl.remove(); }
    const anchor = document.createElement('a');
    anchor.id = anchorId; anchor.className = 'sticker-marker'; anchor.style.display = 'inline-block'; anchor.style.width = '1px'; anchor.style.height = '1px'; anchor.style.visibility = 'hidden'; anchor.textContent = '\u200b';
    range.insertNode(anchor);
    const newElements = visualizationData.elements.map(el => el.id === stickerId ? { ...el, anchorId: anchorId } : el);
    const newVizData = { ...visualizationData, elements: newElements };
    setVisualizationData(newVizData); handleContentUpdate(); saveDocument({ visualizationData: newVizData }); setPinningStickerId(null); 
  };

  const handleJumpToArc = (anchorId) => {
    if (!editorRef.current || !anchorId) return;
    const anchorElement = document.getElementById(anchorId);
    if (anchorElement) {
      anchorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      editorRef.current.focus();
      setTimeout(() => { const range = document.createRange(); const selection = window.getSelection(); range.setStartAfter(anchorElement); range.collapse(true); selection.removeAllRanges(); selection.addRange(range); }, 150); 
    }
  };

  const handleDashboardClose = (payload) => {
    setIsVisualizationOpen(false);
    if (!payload) return; 
    if (payload.action === 'pin') setPinningStickerId(payload.id);
    if (payload.action === 'jump') handleJumpToArc(payload.anchorId);
  };

  const handleAddArc = () => { const newArc = { id: crypto.randomUUID(), title: 'Новая Арка', summary: '', color: arcs.length % 2 === 0 ? '#fb923c' : '#34d399', status: 'В разработке', anchorId: null, }; const updatedArcs = [...arcs, newArc]; setArcs(updatedArcs); saveDocument({ arcs: updatedArcs }); };
  const handleUpdateArc = (id, field, value) => {
    let shouldUpdateContent = false;
    const updatedArcs = arcs.map(arc => {
      if (arc.id === id) {
        if (field === 'anchorId' && value === null && arc.anchorId) {
            const anchorElement = document.getElementById(arc.anchorId);
            if (anchorElement && editorRef.current) { anchorElement.remove(); shouldUpdateContent = true; }
        }
        return { ...arc, [field]: value };
      }
      return arc;
    });
    setArcs(updatedArcs); 
    if (shouldUpdateContent) handleContentUpdate();
    saveDocument({ arcs: updatedArcs }); 
  };
  const handleDeleteArc = (id) => {
    let shouldUpdateContent = false;
    const arcToDelete = arcs.find(arc => arc.id === id);
    if (arcToDelete && arcToDelete.anchorId && editorRef.current) { const anchorElement = document.getElementById(arcToDelete.anchorId); if (anchorElement) { anchorElement.remove(); shouldUpdateContent = true; } }
    const updatedArcs = arcs.filter(arc => arc.id !== id); setArcs(updatedArcs); 
    if (shouldUpdateContent) handleContentUpdate();
    saveDocument({ arcs: updatedArcs }); 
  };

  const addFocal = () => { const newFocal = { id: crypto.randomUUID(), hex: '#000000', name: 'Новый Фокал' }; const updatedFocals = [...focalCharacters, newFocal]; setFocalCharacters(updatedFocals); saveDocument({ focals: updatedFocals }); };
  const removeFocal = (id) => { const updatedFocals = focalCharacters.filter(f => f.id !== id); setFocalCharacters(updatedFocals); saveDocument({ focals: updatedFocals }); };
  const handleFocalColorChange = (id, newHex) => { const updatedFocals = focalCharacters.map(f => f.id === id ? { ...f, hex: newHex } : f); setFocalCharacters(updatedFocals); saveDocument({ focals: updatedFocals }); };
  const handleFocalNameChange = (id, newName) => { const updatedFocals = focalCharacters.map(f => f.id === id ? { ...f, name: newName } : f); setFocalCharacters(updatedFocals); saveDocument({ focals: updatedFocals }); };

  const handleAddMatPart = () => { const newMatPartItem = { id: crypto.randomUUID(), title: 'Новая Заметка', content: '', linkUrl: '', }; const updatedMatPart = [...matPart, newMatPartItem]; setMatPart(updatedMatPart); saveDocument({ matPart: updatedMatPart }); };
  const handleUpdateMatPartBatch = (id, updates) => { const updatedMatPart = matPart.map(item => item.id === id ? { ...item, ...updates } : item); setMatPart(updatedMatPart); saveDocument({ matPart: updatedMatPart }); };
  const handleDeleteMatPart = (id) => { const updatedMatPart = matPart.filter(item => item.id !== id); setMatPart(updatedMatPart); saveDocument({ matPart: updatedMatPart }); };

  const getFontLabel = (fontName) => { const matchingFont = AVAILABLE_FONTS.find(font => font.split(',')[0].trim().toLowerCase() === fontName.toLowerCase()); return matchingFont ? matchingFont.split(',')[0].trim() : fontName; };

  const StatsModal = ({ stats, onClose }) => (
      <div className="fixed inset-0 bg-black/25 z-50 flex items-center justify-center p-4 non-printable"> 
        <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm relative">
          <button onClick={onClose} className="absolute top-3 right-3 p-1 rounded-full text-gray-500 hover:bg-gray-100 transition"><X className="w-5 h-5" /></button>
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center"> <BarChart2 className="w-5 h-5 mr-2 text-indigo-600" /> Статистика </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"> <span className="text-sm font-medium text-gray-600">Символы:</span> <span className="text-lg font-bold text-gray-900">{stats.charCount.toLocaleString('ru-RU')}</span> </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"> <span className="text-sm font-medium text-gray-600">Слова:</span> <span className="text-lg font-bold text-gray-900">{stats.wordCount.toLocaleString('ru-RU')}</span> </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"> <span className="text-sm font-medium text-gray-600">Авторские листы:</span> <span className="text-lg font-bold text-gray-900">{stats.authorsSheets.toLocaleString('ru-RU')}</span> </div>
          </div>
        </div>
      </div>
  );

  const FormatAccordion = () => {
    const getButtonClass = (command) => activeFormat[command] ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white hover:bg-gray-100 text-gray-800';
    return (
        <div className="flex flex-wrap items-center justify-start p-3 bg-gray-50 border-b border-gray-200 gap-3 non-printable h-16">
            <div className="flex space-x-1 items-center">
                <button onClick={() => applyTextCommand('bold')} className={`p-1.5 w-8 h-8 border rounded-md transition text-sm font-bold flex items-center justify-center ${getButtonClass('bold')}`}>Ж</button>
                <button onClick={() => applyTextCommand('italic')} className={`p-1.5 w-8 h-8 border rounded-md transition text-sm italic flex items-center justify-center ${getButtonClass('italic')}`}>К</button>
                <button onClick={() => applyTextCommand('underline')} className={`p-1.5 w-8 h-8 border rounded-md transition text-sm underline flex items-center justify-center ${getButtonClass('underline')}`}>Ч</button>
                <button onClick={() => applyTextCommand('strikeThrough')} className={`p-1.5 w-8 h-8 border rounded-md transition text-sm line-through flex items-center justify-center ${getButtonClass('strikeThrough')}`}>S</button>
            </div>
            <div className="w-px h-6 bg-gray-300 mx-1"></div>
            <div className="flex space-x-1 items-center">
                <button onClick={() => applyTextCommand('justifyLeft')} className={`p-1.5 w-8 h-8 border rounded-md transition bg-white hover:bg-gray-100 text-gray-800 flex items-center justify-center ${getButtonClass('justifyLeft')}`}> <AlignLeft className="w-4 h-4" /> </button>
                <button onClick={() => applyTextCommand('justifyCenter')} className={`p-1.5 w-8 h-8 border rounded-md transition bg-white hover:bg-gray-100 text-gray-800 flex items-center justify-center ${getButtonClass('justifyCenter')}`}> <AlignCenter className="w-4 h-4" /> </button>
                <button onClick={() => applyTextCommand('justifyRight')} className={`p-1.5 w-8 h-8 border rounded-md transition bg-white hover:bg-gray-100 text-gray-800 flex items-center justify-center ${getButtonClass('justifyRight')}`}> <AlignRight className="w-4 h-4" /> </button>
                <button onClick={() => applyTextCommand('justifyFull')} className={`p-1.5 w-8 h-8 border rounded-md transition bg-white hover:bg-gray-100 text-gray-800 flex items-center justify-center ${getButtonClass('justifyFull')}`}> <AlignJustify className="w-4 h-4" /> </button>
            </div>
            <div className="w-px h-6 bg-gray-300 mx-1"></div>
            <div className="flex items-center space-x-2">
                <select value={currentFontName.split(',')[0].trim()} onChange={(e) => applyTextCommand('fontName', e.target.value)} className="p-1.5 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm shadow-sm bg-white w-[160px]">
                    <option disabled className="font-bold">Шрифт</option>
                    {AVAILABLE_FONTS.map(font => ( <option key={font} value={font.split(',')[0].trim()} style={{ fontFamily: font }}> {font.split(',')[0].trim()} </option> ))}
                </select>
                <select value={currentFontSize} onChange={(e) => applyTextCommand('fontSize', e.target.value)} className="p-1.5 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm shadow-sm bg-white w-[70px]">
                    <option disabled className="font-bold">Р-р</option>
                    {FONT_SIZES.map(({ label, value }) => ( <option key={value} value={value}>{label}</option> ))}
                </select>
                 <div className="relative group">
                    <button className="p-1.5 w-8 h-8 border rounded-lg bg-white hover:bg-gray-100 flex items-center justify-center" title="Междустрочный интервал">
                        <ArrowUpDown className="w-4 h-4" />
                    </button>
                    <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-gray-200 shadow-lg rounded-md hidden group-hover:block z-50">
                        {LINE_SPACINGS.map(spacing => (
                            <button 
                                key={spacing.value} 
                                onClick={() => applyTextCommand('lineHeight', spacing.value)}
                                className={`block w-full text-left px-4 py-2 text-sm hover:bg-indigo-50 ${currentLineSpacing === spacing.value ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-gray-700'}`}
                            >
                                {spacing.label}
                            </button>
                        ))}
                    </div>
                 </div>
            </div>
        </div>
    );
  };

  const FocalAccordion = () => (
      <div className="p-3 bg-gray-50 border-b border-gray-200 flex items-center space-x-2 overflow-x-auto whitespace-nowrap non-printable h-16">
        <span className="text-sm font-medium text-gray-600 mr-2 flex-shrink-0">Выбрать:</span>
        {docId && focalCharacters.map(focal => (
          <div key={focal.id} className="flex items-center space-x-1 bg-white rounded-full border border-gray-200 pr-2">
            <button
                onClick={() => { setActiveFocalColor(focal.hex); applyFocalStyleToSelection(focal.hex); }}
                className={`px-3 py-1 text-sm rounded-l-full transition duration-150`}
                style={{ backgroundColor: focal.hex + '10', color: focal.hex }}
                title={`Выделить текст фокалом: ${focal.name}`}
            >
                {focal.name}
            </button>
            <button
                onClick={() => setFilterModeFocal(filterModeFocal === focal.hex ? null : focal.hex)}
                className={`p-1 rounded-full hover:bg-gray-100 ${filterModeFocal === focal.hex ? 'text-indigo-600' : 'text-gray-400'}`}
                title={`Показать ТОЛЬКО текст ${focal.name}`}
            >
                {filterModeFocal === focal.hex ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            </button>
          </div>
        ))}
        {focalCharacters.length === 0 && ( <span className="text-sm text-gray-500">Добавьте фокалов в панели "Инструменты"</span> )}
      </div>
  );

  const QuickAccessBar = ({ 
      onStatsClick, onFormatClick, onFocalClick, activeAccordion 
  }) => {
    const getButtonClass = (accordionName) => activeAccordion === accordionName ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white hover:bg-gray-100 text-gray-800';
    return (
        <div className="flex flex-wrap items-center justify-start p-2 bg-gray-100 border-b border-gray-200 gap-2 non-printable">
            <button onClick={onStatsClick} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-lg transition shadow-sm bg-white hover:bg-gray-100 text-gray-800"> <BarChart2 className="w-4 h-4" /> <span>Статистика</span> </button>
            <button onClick={onFormatClick} className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-lg transition shadow-sm ${getButtonClass('format')}`}> <Type className="w-4 h-4" /> <span>Формат</span> </button>
            <button onClick={onFocalClick} className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-lg transition shadow-sm ${getButtonClass('focal')}`}> <Users className="w-4 h-4" /> <span>Фокал</span> </button>
            <button onClick={() => setShowRuler(prev => !prev)} className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-lg transition shadow-sm ${activeAccordion === 'ruler' ? 'bg-indigo-600 text-white' : 'bg-white hover:bg-gray-100 text-gray-800'}`}> <RulerIcon className="w-4 h-4" /> <span>Линейка</span> </button>
        </div>
    );
  };

  const ArcCard = ({ arc, handleUpdateArc, handleDeleteArc, setArcAnchor, handleJumpToArc }) => (
    <div className="p-4 rounded-xl shadow-md border" style={{ backgroundColor: arc.color + '10', borderColor: arc.color }}>
      <div className="flex justify-between items-start mb-2">
        <input type="text" value={arc.title} onChange={(e) => handleUpdateArc(arc.id, 'title', e.target.value)} className="text-md font-bold w-11/12 bg-transparent border-none p-0 focus:outline-none" />
        <button onClick={() => handleDeleteArc(arc.id)} className="text-red-500 hover:text-red-700 p-1 rounded-full transition flex-shrink-0" title="Удалить арку"> <Trash2 className="w-4 h-4" /> </button>
      </div>
      <textarea value={arc.summary} onChange={(e) => handleUpdateArc(arc.id, 'summary', e.target.value)} placeholder="Краткое описание арки..." rows="3" className="w-full text-sm mt-1 p-2 rounded border border-gray-300 focus:ring-indigo-500 focus:border-indigo-500" />
      <div className="flex justify-between items-center mt-2 text-xs text-gray-600 border-t pt-2 flex-wrap gap-2">
        {arc.anchorId ? (
          <div className="flex items-center space-x-2"> <span className="text-green-600 font-medium">Привязано</span> <button onClick={() => handleJumpToArc(arc.anchorId)} className="text-indigo-600 hover:underline flex items-center"> <MapPin className="w-3 h-3 mr-1" /> Перейти </button> <button onClick={() => handleUpdateArc(arc.id, 'anchorId', null)} className="text-red-400 hover:text-red-600" title="Удалить привязку"> <X className="w-3 h-3" /> </button> </div>
        ) : (
          <button onClick={() => setArcAnchor(arc.id)} className="flex items-center text-gray-500 hover:text-green-600 transition"> <MapPin className="w-3 h-3 mr-1" /> Закрепить </button>
        )}
        <button onClick={() => handleUpdateArc(arc.id, 'status', arc.status === 'Завершена' ? 'В разработке' : 'Завершена')} className="text-indigo-600 hover:underline"> {arc.status === 'Завершена' ? 'В разработке' : 'Завершена'} </button>
      </div>
    </div>
  );

  const ArcsContent = ({ onOpenVisualization }) => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Сюжетные арки</h3>
      <button onClick={onOpenVisualization} className="w-full flex items-center justify-center p-2 text-white bg-green-600 rounded-lg hover:bg-green-700 transition shadow-sm"> <LayoutDashboard className="w-4 h-4 mr-2" /> Визуализация </button>
      <button onClick={handleAddArc} className="w-full flex items-center justify-center p-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition"> <Plus className="w-4 h-4 mr-2" /> Добавить арку </button>
      <div className="space-y-3"> {arcs.map(arc => ( <ArcCard key={arc.id} arc={arc} handleUpdateArc={handleUpdateArc} handleDeleteArc={handleDeleteArc} setArcAnchor={setArcAnchor} handleJumpToArc={handleJumpToArc} /> ))} {arcs.length === 0 && ( <p className="text-sm text-gray-500 text-center p-4 border rounded-lg">Нет сюжетных арок.</p> )} </div>
    </div>
  );

  const FocalsContent = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Фокальные персонажи</h3>
      <p className="text-sm text-gray-500">Используйте кнопки в панели "Фокал" для выделения текста.</p>
      {focalCharacters.map(focal => (
        <div key={focal.id} className="flex items-center space-x-2 p-2 rounded-lg border" style={{ borderColor: focal.hex }}>
          <input type="color" value={focal.hex} onChange={(e) => handleFocalColorChange(focal.id, e.target.value)} className="w-8 h-8 rounded-full border-2 cursor-pointer" title="Выбрать цвет фокала" />
          <input type="text" value={focal.name} onChange={(e) => handleFocalNameChange(focal.id, e.target.value)} className="flex-grow p-1 text-sm rounded border border-gray-300 focus:ring-indigo-500 focus:border-indigo-500" />
          <button onClick={() => removeFocal(focal.id)} className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-gray-100 transition" title="Удалить фокал"> <Trash2 className="w-4 h-4" /> </button>
        </div>
      ))}
      <button onClick={addFocal} className="w-full flex items-center justify-center p-2 border border-dashed rounded-lg text-indigo-600 hover:bg-indigo-50 transition"> <Plus className="w-4 h-4 mr-2" /> Добавить фокал </button>
    </div>
  );

  const MatPartItem = ({ item }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [localTitle, setLocalTitle] = useState(item.title);
    const [localContent, setLocalContent] = useState(item.content);
    const [localLinkUrl, setLocalLinkUrl] = useState(item.linkUrl || '');
    useEffect(() => { setLocalTitle(item.title); setLocalContent(item.content); setLocalLinkUrl(item.linkUrl || ''); }, [item]); 
    const handleCommitChanges = () => {
        let updates = {};
        if (localTitle !== item.title) { updates.title = localTitle; }
        if (localContent !== item.content) { updates.content = localContent; }
        if (localLinkUrl !== (item.linkUrl || '')) { updates.linkUrl = localLinkUrl; }
        if (Object.keys(updates).length > 0) { handleUpdateMatPartBatch(item.id, updates); }
        setIsEditing(false);
    };
    const handleToggleEdit = () => { if (isEditing) { handleCommitChanges(); } else { setIsEditing(true); } };
    return (
      <div className="p-3 rounded-lg border border-gray-200 shadow-sm transition hover:shadow-md">
        <div className="flex justify-between items-center">
          {isEditing ? ( <input type="text" value={localTitle} onChange={(e) => setLocalTitle(e.target.value)} onBlur={handleCommitChanges} placeholder="Название заметки" className="font-semibold text-md w-full border-b focus:outline-none focus:border-indigo-500" /> ) : ( <h4 className="font-semibold text-md text-gray-800">{item.title}</h4> )}
          <div className="flex space-x-1 ml-2 flex-shrink-0">
            <button onClick={handleToggleEdit} className="text-gray-500 hover:text-indigo-600 p-1 rounded-full transition" title={isEditing ? 'Сохранить' : 'Редактировать'}> {isEditing ? <Save className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />} </button>
            <button onClick={() => handleDeleteMatPart(item.id)} className="text-red-500 hover:text-red-700 p-1 rounded-full transition" title="Удалить"> <Trash2 className="w-4 h-4" /> </button>
          </div>
        </div>
        {(isEditing || item.content) && ( <textarea value={isEditing ? localContent : item.content} onChange={(e) => setLocalContent(e.target.value)} onBlur={handleCommitChanges} placeholder="Описание, выписки..." rows="3" readOnly={!isEditing} className={`w-full text-sm mt-2 p-2 rounded border border-gray-300 ${isEditing ? 'focus:ring-indigo-500 focus:border-indigo-500' : 'bg-white read-only:bg-gray-50'}`} /> )}
        {isEditing ? ( <div className="mt-2 flex items-center space-x-2"> <Link className="w-4 h-4 text-gray-400 flex-shrink-0" /> <input type="url" value={localLinkUrl} onChange={(e) => setLocalLinkUrl(e.target.value)} onBlur={handleCommitChanges} placeholder="Добавить ссылку (URL)" className="w-full text-sm p-1 rounded border border-gray-300 focus:ring-indigo-500 focus:border-indigo-500" /> </div> ) : (item.linkUrl && ( <a href={item.linkUrl} target="_blank" rel="noopener noreferrer" className="mt-2 block text-sm text-indigo-600 hover:text-indigo-800 truncate p-1"> <Link className="w-4 h-4 inline-block mr-1 align-sub" /> {item.linkUrl} </a> ))}
      </div>
    );
  };

  const MatPartContent = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Матчасть и исследования</h3>
      <button onClick={handleAddMatPart} className="w-full flex items-center justify-center p-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition"> <Plus className="w-4 h-4 mr-2" /> Добавить заметку </button>
      <div className="space-y-3"> {matPart.map(item => ( <MatPartItem key={item.id} item={item} /> ))} {matPart.length === 0 && ( <p className="text-sm text-gray-500 text-center p-4 border rounded-lg">Нет заметок.</p> )} </div>
    </div>
  );

  const AnalysisPanel = () => (
    <div className={`flex flex-col flex-shrink-0 bg-white border-l border-gray-200 relative h-full transition-shadow duration-100 non-printable`}>
        {isPanelOpen && window.innerWidth >= 768 && ( <div className={`absolute top-0 bottom-0 -left-1 w-2 cursor-col-resize z-50 transition-colors duration-100 group`} onMouseDown={startResize} title="Изменить размер панели"> <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-1 rounded-full ${isResizing ? 'bg-indigo-500' : 'bg-gray-400 opacity-50 group-hover:bg-indigo-400 group-hover:opacity-100'}`}></div> </div> )}
        <div className="flex justify-between items-center p-3 border-b border-gray-200">
            {isPanelOpen && <h3 className="text-lg font-bold text-gray-800">Инструменты</h3>}
            <button onClick={() => setIsPanelOpen(!isPanelOpen)} className="p-2 text-gray-500 hover:text-indigo-600 rounded-full transition" title={isPanelOpen ? 'Скрыть панель' : 'Показать панель'}> {isPanelOpen ? <ChevronRight className="w-5 h-5 md:hidden" /> : <ChevronLeft className="w-5 h-5" />} {isPanelOpen && <X className="w-5 h-5 hidden md:block" />} {!isPanelOpen && <BarChart2 className="w-5 h-5 hidden md:block" />} </button>
        </div>
        <div className={`flex-grow overflow-y-auto ${isPanelOpen ? 'p-4' : 'flex flex-col items-center justify-start py-4 space-y-4'}`}>
            <nav className={`flex ${isPanelOpen ? 'space-x-2' : 'flex-col space-y-4 space-x-0'} border-b pb-4 mb-4`}> <PanelButton tabId="focals" icon={Users} label="Фокалы" /> <PanelButton tabId="arcs" icon={Link} label="Арки" /> <PanelButton tabId="matpart" icon={BookOpen} label="Матчасть" /> </nav>
            {isPanelOpen && ( <div className="w-full"> {activeTab === 'focals' && <FocalsContent />} {activeTab === 'arcs' && ( <ArcsContent onOpenVisualization={() => { setIsVisualizationOpen(true); setIsPanelOpen(false); }} /> )} {activeTab === 'matpart' && <MatPartContent />} </div> )}
        </div>
    </div>
  );

  const PanelButton = ({ tabId, icon: Icon, label }) => ( <button onClick={() => { setActiveTab(tabId); setIsPanelOpen(true); }} className={`p-3 transition duration-150 ${activeTab === tabId ? 'text-indigo-700 bg-indigo-100 rounded-lg shadow-sm' : 'text-gray-500 hover:text-indigo-600'}`} title={label}> <Icon className="w-5 h-5" /> <span className="sr-only">{label}</span> </button> );

  // ИСПРАВЛЕНИЕ 1: Убрана проверка (visualizationData === null), из-за которой была вечная загрузка новых документов
  if (isDocLoading) { return ( <div className="fixed inset-0 flex flex-col items-center justify-center bg-gray-100 text-gray-600"> <Loader2 className="w-12 h-12 animate-spin text-indigo-500 mb-4" /> <p className="text-xl font-semibold">Загрузка документа...</p> </div> ) }

  return (
    <div className="flex h-screen bg-gray-100 font-sans relative overflow-hidden">
      <style>{`
          .printable-content ul { list-style-type: disc; margin-left: 1.5rem; padding-left: 1rem; } 
          .printable-content ol { list-style-type: decimal; margin-left: 1.5rem; padding-left: 1rem; } 
          .printable-content li { display: list-item; padding-left: 0.5rem; margin-bottom: 0.5rem; } 
          .printable-content blockquote { border-left: 4px solid #ccc; padding-left: 1rem; margin-left: 1rem; font-style: italic; color: #555; } 
          .printable-content, .printable-content * { color: black !important; }
          .printable-content p, .printable-content div, .printable-content li { min-height: 1.15em; }

          @media print {
            .non-printable { display: none !important; }
            body { background: white; }
            .printable-content { 
                border: none !important; 
                box-shadow: none !important; 
                width: 100% !important; 
                max-width: none !important; 
                margin: 0 !important; 
                padding: 0 !important;
                position: absolute;
                top: 0;
                left: 0;
            }
          }
      `}</style>
      
      {isStatsModalOpen && <StatsModal stats={stats} onClose={() => setIsStatsModalOpen(false)} />}
      {isVisualizationOpen && visualizationData && ( <VisualizationDashboard initialData={visualizationData} onSave={saveVisualization} onClose={handleDashboardClose} /> )}

      <div className="flex flex-col flex-grow min-w-0 overflow-y-auto non-printable">
        <div className="sticky top-0 z-40 shadow-sm non-printable">
          <header className="p-4 bg-white border-b border-gray-200 flex items-center justify-start min-w-0 gap-4">
              <button onClick={navigateToList} className="p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition flex-shrink-0" title="Назад к проектам"> <ChevronLeft className="w-6 h-6" /> </button>
              
              {/* НАЗВАНИЕ и КНОПКИ РЯДОМ */}
              <div className="flex items-center flex-grow min-w-0 gap-2">
                  {/* Title Input: не full width, чтобы не толкать кнопки к краю */}
                  <input 
                      type="text" 
                      value={currentTitle} 
                      onChange={handleTitleChange} 
                      disabled={!docId} 
                      placeholder="Название проекта" 
                      className="text-xl md:text-2xl font-extrabold text-gray-800 bg-transparent border-none focus:ring-0 focus:outline-none disabled:opacity-50 w-64 md:w-96 flex-shrink-1 truncate" 
                  />
                  
                  {/* КНОПКИ ВЕРНУЛИСЬ СЮДА */}
                  <div className="flex items-center space-x-1 flex-shrink-0">
                       <input type="file" ref={fileInputRef} onChange={handleImportFile} accept=".txt" className="hidden" />
                       
                       <button 
                            onClick={handleImportClick} 
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition border border-gray-200 flex items-center justify-center bg-white shadow-sm" 
                            title="Загрузить текст (TXT)"
                       > 
                            <Upload className="w-4 h-4" /> 
                       </button>

                       <div className="relative">
                            <button 
                                 onClick={() => setShowExportMenu(!showExportMenu)}
                                 className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition border border-gray-200 flex items-center justify-center bg-white shadow-sm" 
                                 title="Экспорт текста"
                            > 
                                 <Download className="w-4 h-4" /> 
                            </button>
                            
                            {showExportMenu && (
                                 <div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5">
                                      <button onClick={exportToWord} className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                          <File className="w-4 h-4 mr-2 text-blue-600" />
                                          Скачать как DOC
                                      </button>
                                      <button onClick={exportToTxt} className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                          <FileText className="w-4 h-4 mr-2 text-gray-600" />
                                          Скачать как TXT
                                      </button>
                                      <button onClick={handlePrint} className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 border-t">
                                          <Printer className="w-4 h-4 mr-2 text-gray-600" />
                                          Печать / PDF
                                      </button>
                                 </div>
                            )}
                       </div>

                       <button 
                            onClick={deleteCurrentDocument} 
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition border border-gray-200 flex items-center justify-center bg-white shadow-sm" 
                            title="Удалить текущий документ"
                        > 
                            <Trash2 className="w-4 h-4" /> 
                        </button>
                  </div>
              </div>

              {/* Правая часть хедера (только переключатель панели для мобилок) */}
              <div className="flex-shrink-0 ml-auto">
                   <button onClick={() => setIsPanelOpen(true)} className="p-2 text-gray-700 md:hidden hover:bg-gray-100 rounded-lg transition" title="Открыть анализ"> <BarChart2 className="w-6 h-6" /> </button>
              </div>
          </header>
          
          <QuickAccessBar 
            onStatsClick={() => setIsStatsModalOpen(true)} 
            onFormatClick={() => setActiveAccordion(prev => prev === 'format' ? null : 'format')} 
            onFocalClick={() => setActiveAccordion(prev => prev === 'focal' ? null : 'focal')} 
            activeAccordion={activeAccordion} 
            // isDocAvailable и остальные пропы больше не нужны здесь, так как кнопки перенесены
          />
          {activeAccordion === 'format' && <FormatAccordion />}
          {activeAccordion === 'focal' && <FocalAccordion />}
          
          {pinningStickerId && ( <div className="p-3 bg-indigo-600 text-white shadow-lg flex items-center justify-between non-printable z-50"> <div className="flex items-center space-x-3"> <MapPin className="w-5 h-5 flex-shrink-0" /> <span className="text-sm font-medium"> Установите курсор в тексте, чтобы привязать стикер. </span> </div> <div className="flex space-x-2"> <button onClick={() => setStickerAnchor(pinningStickerId)} className="px-3 py-1 bg-white text-indigo-600 rounded-md text-sm font-semibold hover:bg-indigo-100 transition"> Закрепить здесь </button> <button onClick={() => setPinningStickerId(null)} className="p-1 rounded-full hover:bg-indigo-700 transition" title="Отмена"> <X className="w-4 h-4" /> </button> </div> </div> )}
        </div>

        <div className="flex-grow flex justify-center relative bg-gray-100 overflow-y-hidden h-full">
            {/* RULER CONTAINER */}
            <div className="flex flex-col items-center h-full w-full overflow-y-auto">
                {showRuler && docId && !filterModeFocal && (
                    <div className="sticky top-0 z-30 bg-gray-100 pt-2 pb-1 flex justify-center w-full">
                        <div className="hidden md:block w-[36px] flex-shrink-0"></div>
                        <Ruler 
                            pageMargins={pageMargins} 
                            setPageMargins={handlePageMarginChange} 
                            paragraphIndents={paragraphIndents} 
                            setParagraphIndents={handleIndentChange}
                            showGuide={showGuide}
                            setShowGuide={setShowGuide}
                            setGuidePos={setGuidePos}
                        />
                    </div>
                )}

                <div className="flex gap-0 max-w-none justify-center pb-24 relative"> 
                    {/* SWAPPED ORDER: VerticalRuler first (left), then FocalGutter */}
                    {docId && (
                         <div className="w-4 bg-transparent flex-shrink-0 relative hidden md:block h-full min-h-[1056px] mr-1"></div>
                    )}
                    <FocalGutter items={gutterData} />
                    
                    {/* EDITOR */}
                    {filterModeFocal ? (
                        <div className="w-[816px] mt-4">
                             <FocalFilterView 
                                content={currentContent} 
                                filterColor={filterModeFocal} 
                                onExit={() => setFilterModeFocal(null)} 
                            />
                        </div>
                    ) : (
                        docId ? (
                            <div 
                                className="bg-white shadow-xl my-4 min-h-[1056px] relative"
                                style={{ width: '816px' }} // Fixed A4 width roughly
                            >
                                {/* BLUE GUIDE LINE moved inside editor container */}
                                {showGuide && (
                                     <div className="absolute top-0 bottom-0 w-[1px] bg-blue-500 z-50 pointer-events-none" style={{ left: guidePos }}></div> 
                                )}
                                <div 
                                    ref={editorRef} 
                                    onInput={handleContentUpdate} 
                                    onMouseUp={updateFormatState} 
                                    onKeyUp={updateFormatState} 
                                    onKeyDown={handleEditorKeyDown} 
                                    contentEditable={true} 
                                    placeholder="Начните писать свой роман здесь..." 
                                    className="outline-none printable-content"
                                    style={{
                                        paddingTop: `${pageMargins.top}px`,
                                        paddingBottom: `${pageMargins.bottom}px`,
                                        paddingLeft: `${pageMargins.left}px`,
                                        paddingRight: `${pageMargins.right}px`,
                                        minHeight: '1056px'
                                    }}
                                ></div>
                            </div>
                        ) : (
                          <div className="flex items-center justify-center h-full min-h-[70vh] bg-white rounded-xl shadow-lg border-2 border-dashed border-gray-300 text-gray-500 p-4 text-center w-full mt-10 max-w-2xl"> <p className="text-xl">Ошибка: Документ не выбран.</p> </div>
                        )
                    )}
                </div>
            </div>
        </div>
      </div>

      <div className={`fixed inset-y-0 right-0 md:fixed md:top-0 md:bottom-0 shadow-2xl md:shadow-none flex-shrink-0 ${isResizing ? 'transition-none' : 'transition-transform duration-300'} non-printable ${isPanelOpen ? 'z-50' : 'z-40'} `} style={window.innerWidth < 768 ? (isPanelOpen ? { width: '100%', transform: 'translateX(0)', zIndex: 50 } : { width: '0', transform: 'translateX(100%)', zIndex: 50 }) : (isPanelOpen ? { width: `${panelWidth}px` } : { width: '4rem' })}>
        <AnalysisPanel />
      </div>
      {isPanelOpen && window.innerWidth < 768 && ( <div onClick={() => setIsPanelOpen(false)} className="fixed inset-0 bg-black opacity-30 z-40 md:hidden non-printable"></div> )}
    </div>
  );
};


// --- 3. ГЛАВНЫЙ КОМПОНЕНТ-МАРШРУТИЗАТОР APP ---
const App = () => {
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [userId, setUserId] = useState(null);
  const [isLoading, setIsLoading] =useState(true);
  const [page, setPage] = useState('list');
  const [selectedDocId, setSelectedDocId] = useState(null);

  useEffect(() => {
    if (!app) { console.error("Firebase не инициализирован."); setIsLoading(false); return; }
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserId(user.uid);
        setIsAuthReady(true);
      } else {
        setUserId(null); // Пользователь не вошел
        setIsAuthReady(true);
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []); 

  const navigateToEditor = (docId) => { setSelectedDocId(docId); setPage('editor'); };
  const navigateToList = () => { setSelectedDocId(null); setPage('list'); };

  if (isLoading) {
    return (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-gray-100 text-gray-600">
            <Loader2 className="w-12 h-12 animate-spin text-indigo-500 mb-4" />
            <p className="text-xl font-semibold">Загрузка Writer App...</p>
        </div>
    );
  }

  // Если не авторизован -> показываем страницу входа
  if (isAuthReady && !userId) {
       return <AuthPage />;
  }

  // Если авторизован -> показываем приложение
  switch (page) {
    case 'editor': return <EditorPage userId={userId} docId={selectedDocId} navigateToList={navigateToList} />;
    case 'list': default: return <ProjectListPage userId={userId} navigateToEditor={navigateToEditor} />;
  }
};

export default App;