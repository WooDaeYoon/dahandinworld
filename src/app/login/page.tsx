'use client';

import { useState, useEffect } from 'react';
import { firebaseService } from '@/lib/firebase/core';
import { dahandinClient } from '@/lib/dahandin/client';
import { SegmentedInput } from '@/components/ui/SegmentedInput';
import { DahandinClass } from '@/types';

export default function LoginPage() {
    const [view, setView] = useState<'main' | 'teacher-login' | 'teacher-register' | 'student' | 'admin-login'>('main');

    // --- STUDENT STATE ---
    const [inviteCode, setInviteCode] = useState('');
    const [teacherInfo, setTeacherInfo] = useState<any>(null);
    const [studentCode, setStudentCode] = useState('');
    const [studentTeacherId, setStudentTeacherId] = useState('');
    const [isStudentAgreed, setIsStudentAgreed] = useState(false);
    const [cachedStudents, setCachedStudents] = useState<any[]>([]);
    const [cachedTeachers, setCachedTeachers] = useState<any[]>([]);

    // --- TEACHER STATE ---
    const [apiKey, setApiKey] = useState('');
    const [showApiKey, setShowApiKey] = useState(false);
    const [teacherId, setTeacherId] = useState('');
    const [schoolName, setSchoolName] = useState('');
    const [teacherName, setTeacherName] = useState('');
    const [isVerified, setIsVerified] = useState(false);
    const [classes, setClasses] = useState<DahandinClass[]>([]);
    const [selectedClass, setSelectedClass] = useState<DahandinClass | null>(null);

    // Login specific state
    const [loginTeacherId, setLoginTeacherId] = useState('');

    // --- ADMIN STATE ---
    const [adminId, setAdminId] = useState('');
    const [adminPw, setAdminPw] = useState('');

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const role = localStorage.getItem('userRole');
        const storedClassCode = localStorage.getItem('classCode');
        const storedTeacherId = localStorage.getItem('teacherId');
        const storedStudentCode = localStorage.getItem('studentCode');
        const storedStudentName = localStorage.getItem('studentName');

        if ((role === 'admin' || role === 'teacher') && storedTeacherId && storedClassCode) {
            window.location.href = '/shop';
            return;
        } else if (role === 'student' && storedClassCode && storedStudentCode && storedStudentName) {
            window.location.href = '/square';
            return;
        }

        const cacheStr = localStorage.getItem('studentLoginCache');
        if (cacheStr) {
            try {
                setCachedStudents(JSON.parse(cacheStr));
            } catch (e) {}
        }

        const tCacheStr = localStorage.getItem('teacherLoginCache');
        if (tCacheStr) {
            try {
                setCachedTeachers(JSON.parse(tCacheStr));
            } catch (e) {}
        }
        
        localStorage.clear();
        
        if (cacheStr) {
            localStorage.setItem('studentLoginCache', cacheStr);
        }
        if (tCacheStr) {
            localStorage.setItem('teacherLoginCache', tCacheStr);
        }
    }, []);

    // --- UTILS ---
    const resetState = () => {
        setInviteCode('');
        setTeacherInfo(null);
        setStudentCode('');
        setStudentTeacherId('');
        setIsStudentAgreed(false);

        setApiKey('');
        setShowApiKey(false);
        setTeacherId('');
        setSchoolName('');
        setTeacherName('');
        setLoginTeacherId('');
        setIsVerified(false);
        setClasses([]);
        setSelectedClass(null);

        setAdminId('');
        setAdminPw('');
    };

    // --- ADMIN LOGIN LOGIC ---
    const handleAdminLogin = () => {
        if (!adminId || !adminPw) {
            alert("아이디와 비밀번호를 입력해주세요.");
            return;
        }

        if (adminId === 'adminID' && adminPw === 'eodbs1028') {
            localStorage.setItem('userRole', 'admin');
            localStorage.setItem('teacherId', 'adminID');
            // Admin manages GLOBAL items, but might also need to see how they look in a class context?
            // For now, setting a 'GLOBAL' placeholder. The ShopSystem needs to handle this.
            localStorage.setItem('classCode', 'GLOBAL');

            alert("관리자 모드로 로그인합니다.");
            window.location.href = '/shop';
        } else {
            alert("아이디 또는 비밀번호가 올바르지 않습니다.");
        }
    };

    // --- TEACHER LOGIN LOGIC ---
    // ... (existing code)

    // ... (lines 48-185 same as before, skipping for brevity in replacement but keeping context)
    // Actually, I must be careful with replace_file_content to not lose lines if I don't select them.
    // I will use StartLine/EndLine carefully or include the whole block if easier.

    // I will replace from "const [view, setView]..." down to the end of the return statement to ensure structure.
    // But that's too large. Let's do it in chunks or careful replacement.

    // Chunk 1: State & Handlers
    // I'll rewrite the component start to include Admin state and handler.

    // Wait, I can't easily reference "lines 48-185 same as before" in `ReplacementContent`. 
    // I must provide the *exact* replacement text.

    // Let's rely on the previous content known.
    // I will replace everything from function start to `return (` to inject the admin logic.
    // Then I will replace the JSX part to inject the view.

    // Actually, I'll do one big replacement for strict correctness since the file is < 300 lines.
    // It's safer to ensure I don't miss a closing brace.

    const handleTeacherLogin = async () => {
        if (!loginTeacherId || !apiKey) return;
        setLoading(true);
        try {
            // Check if ID exists in DB
            const teacherData = await firebaseService.getTeacherInfo(loginTeacherId);

            if (teacherData) {
                // Security Check: Verify API Key matches registered key
                if (teacherData.apiKey !== apiKey) {
                    alert("API Key가 일치하지 않습니다.\n본인의 API Key를 입력해주세요.");
                    setLoading(false);
                    return;
                }

                // Login Success
                localStorage.setItem('apiKey', teacherData.apiKey);
                localStorage.setItem('userRole', 'teacher');
                localStorage.setItem('classCode', teacherData.classCode);
                localStorage.setItem('className', teacherData.className);
                localStorage.setItem('teacherId', loginTeacherId);

                // Add to teacher cache
                const tCacheStr = localStorage.getItem('teacherLoginCache');
                let tCache = [];
                if (tCacheStr) {
                    try { tCache = JSON.parse(tCacheStr); } catch(e) {}
                }
                const newTCache = tCache.filter((c: any) => c.teacherId !== loginTeacherId);
                newTCache.unshift({
                    teacherId: loginTeacherId,
                    className: teacherData.className,
                    classCode: teacherData.classCode,
                    apiKey: teacherData.apiKey
                });
                localStorage.setItem('teacherLoginCache', JSON.stringify(newTCache.slice(0, 3))); // keep top 3
                
                window.location.href = '/shop';
            } else {
                alert("등록되지 않은 선생님 ID입니다.\n먼저 회원가입을 진행해주세요.");
            }
        } catch (error: any) {
            alert("로그인 중 오류가 발생했습니다: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    // --- TEACHER REGISTER LOGIC ---
    const handleVerifyApiKey = async () => {
        if (!apiKey) return;
        setLoading(true);
        try {
            const response = await dahandinClient.getClassList(apiKey);
            if (response.result && response.data) {
                setClasses(response.data);
                setIsVerified(true);
            } else {
                alert('API Key가 유효하지 않습니다.');
            }
        } catch (error) {
            alert('API Key 확인 중 오류가 발생했습니다.');
        } finally {
            setLoading(false);
        }
    };

    const handleTeacherRegister = async () => {
        if (!teacherId || !selectedClass || !schoolName || !teacherName) {
            alert("모든 정보를 입력해주세요.");
            return;
        }
        setLoading(true);
        try {
            // Check if ID already exists
            const existing = await firebaseService.getTeacherInfo(teacherId);
            if (existing) {
                alert("이미 존재하는 ID입니다. 다른 ID를 사용해주세요.");
                return;
            }

            // Register
            const classCode = selectedClass.code || selectedClass.name;
            await firebaseService.registerTeacher(teacherId, "nopassword", apiKey, selectedClass.name, classCode, schoolName, teacherName);

            alert(`회원가입이 완료되었습니다!\n이제 [${teacherId}] ID로 로그인할 수 있습니다.`);
            setView('teacher-login');
            setLoginTeacherId(teacherId); // Prefill login
        } catch (error: any) {
            alert("가입 처리 중 오류 발생: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    // --- STUDENT LOGIC ---
    const checkTeacherIdForStudent = async (tId: string) => {
        if (!tId) return;
        setLoading(true);
        try {
            // Check if Teacher ID exists in DB
            const info = await firebaseService.getTeacherInfo(tId);

            if (info) {
                setTeacherInfo(info);
            } else {
                alert("등록되지 않은 선생님 아이디입니다. 아이디를 다시 확인해주세요.");
            }
        } catch (error: any) {
            console.error(error);
            alert("선생님 정보 확인 중 오류가 발생했습니다.");
        } finally {
            setLoading(false);
        }
    };

    const handleStudentLogin = async (sCode: string) => {
        if (!teacherInfo) return;
        setLoading(true);
        setStudentCode(sCode);

        try {
            // sCode is now the Student Unique ID (Invite Code)
            const response = await dahandinClient.getStudentTotal(sCode, teacherInfo.apiKey);
            if (response.result && response.data) {
                const studentData = response.data;

                localStorage.setItem('apiKey', teacherInfo.apiKey);
                localStorage.setItem('userRole', 'student');
                localStorage.setItem('studentCode', studentData.code || sCode);
                localStorage.setItem('studentName', studentData.name || '');
                localStorage.setItem('studentNumber', (studentData.number ?? '').toString());
                localStorage.setItem('studentCookie', (studentData.totalCookie ?? 0).toString());
                localStorage.setItem('classCode', teacherInfo.classCode || '');
                localStorage.setItem('className', teacherInfo.className || '');

                // Update Login Cache
                const tInfoId = loginTeacherId || studentTeacherId || teacherInfo.teacherId;
                if (tInfoId) {
                    const cacheStr = localStorage.getItem('studentLoginCache') || '[]';
                    let loginCache = [];
                    try {
                        loginCache = JSON.parse(cacheStr);
                    } catch (e) {}
                    
                    loginCache = loginCache.filter((c: any) => c.code !== studentData.code);
                    loginCache.unshift({
                        code: studentData.code,
                        name: studentData.name,
                        teacherId: tInfoId
                    });
                    loginCache = loginCache.slice(0, 5); // Keep recent 5
                    localStorage.setItem('studentLoginCache', JSON.stringify(loginCache));
                }

                window.location.href = '/shop';
            } else {
                alert('학생 코드가 올바르지 않습니다.');
            }
        } catch (error: any) {
            console.error(error);
            alert('로그인 오류: ' + (error.message || '알 수 없음'));
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveCache = (codeToRemove: string) => {
        const newCache = cachedStudents.filter(c => c.code !== codeToRemove);
        setCachedStudents(newCache);
        if (newCache.length > 0) {
            localStorage.setItem('studentLoginCache', JSON.stringify(newCache));
        } else {
            localStorage.removeItem('studentLoginCache');
        }
    };
    const handleTeacherCacheLogin = (cache: any) => {
        localStorage.setItem('apiKey', cache.apiKey);
        localStorage.setItem('userRole', 'teacher');
        localStorage.setItem('classCode', cache.classCode);
        localStorage.setItem('className', cache.className);
        localStorage.setItem('teacherId', cache.teacherId);

        // Update cache order
        const currentCacheStr = localStorage.getItem('teacherLoginCache');
        if (currentCacheStr) {
            try {
                const currentCache = JSON.parse(currentCacheStr);
                const filtered = currentCache.filter((c: any) => c.teacherId !== cache.teacherId);
                filtered.unshift(cache);
                localStorage.setItem('teacherLoginCache', JSON.stringify(filtered));
            } catch(e) {}
        }
        window.location.href = '/shop';
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-black p-4 relative overflow-hidden">
            {/* Animated GIF Background (Blurred Backdrop + Contained Foreground) */}
            <img
                src="/assets/background/login-bg.gif"
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-45 scale-110 z-0"
            />
            <img
                src="/assets/background/login-bg.gif"
                alt=""
                className="absolute inset-0 w-full h-full object-contain opacity-95 z-0"
            />

            {/* Subtle Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/10 via-purple-900/10 to-pink-900/10 z-0 mix-blend-multiply"></div>

            {/* Animated background shapes */}
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-white/20 rounded-full mix-blend-overlay filter blur-[100px] animate-blob z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-pink-400/30 rounded-full mix-blend-overlay filter blur-[100px] animate-blob animation-delay-2000 z-0"></div>
            <div className="absolute -bottom-32 left-20 w-[500px] h-[500px] bg-purple-400/30 rounded-full mix-blend-overlay filter blur-[100px] animate-blob animation-delay-4000 z-0"></div>

            {/* Admin Login Button (Top Right) */}
            <div className="absolute top-4 right-4 z-20">
                <button
                    onClick={() => { setView('admin-login'); resetState(); }}
                    className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/30 backdrop-blur-md border border-white/20 rounded-full text-xs font-bold text-white transition-all shadow-lg hover:shadow-xl"
                >
                    <span>🛠</span> 관리자 로그인
                </button>
            </div>

            <div className="w-full max-w-lg bg-white/80 backdrop-blur-xl border border-white/50 rounded-3xl shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] overflow-hidden transition-all duration-500 relative z-10 hover:shadow-[0_8px_40px_0_rgba(31,38,135,0.5)]">

                {/* Header */}
                <div className={`p-8 text-center transition-colors duration-500 relative overflow-hidden ${view.startsWith('teacher') || view === 'admin-login' ? 'bg-gray-900/80 backdrop-blur-md' : 'bg-indigo-600/80 backdrop-blur-md'}`}>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                    <h1 className="text-4xl font-black text-white mb-2 relative z-10 tracking-tight drop-shadow-md">다했니 월드</h1>
                    <p key={`header-text-${view}`} className={`font-medium relative z-10 ${view.startsWith('teacher') || view === 'admin-login' ? 'text-gray-300' : 'text-indigo-100'}`}>
                        {view === 'main' && "우리 반 친구들과 함께해요!"}
                        {view === 'student' && "학생 로그인"}
                        {view === 'teacher-login' && "선생님 로그인"}
                        {view === 'teacher-register' && "선생님 회원가입"}
                        {view === 'admin-login' && "관리자 로그인"}
                    </p>
                </div>

                <div className="p-8">
                    {/* VIEW: MAIN */}
                    {view === 'main' && (
                        <div key="view-main" className="space-y-4 animate-fade-in-up">
                            <button
                                onClick={() => { setView('student'); resetState(); }}
                                className="w-full py-8 rounded-2xl border-2 border-indigo-200/50 bg-white/60 backdrop-blur-sm hover:bg-white hover:border-indigo-400 hover:shadow-[0_0_25px_rgba(79,70,229,0.2)] transition-all duration-300 group flex flex-col items-center justify-center gap-3 transform hover:-translate-y-1"
                            >
                                <span className="text-5xl group-hover:scale-110 transition-transform duration-300 drop-shadow-sm">🎓</span>
                                <span className="text-xl font-extrabold text-gray-800 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-indigo-600 group-hover:to-pink-500">학생 입장하기</span>
                            </button>
                            <button
                                onClick={() => { setView('teacher-login'); resetState(); }}
                                className="w-full py-4 rounded-xl text-gray-500 hover:text-gray-800 font-bold text-sm transition-colors hover:bg-gray-100/50 mt-2"
                            >
                                선생님이신가요?
                            </button>
                        </div>
                    )}

                    {/* VIEW: ADMIN LOGIN */}
                    {view === 'admin-login' && (
                        <div key="view-admin" className="space-y-6">
                            <div className="flex justify-between items-center">
                                <button onClick={() => setView('main')} className="text-gray-400 hover:text-gray-600 text-sm font-bold">← 뒤로가기</button>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">관리자 아이디</label>
                                <input
                                    type="text"
                                    value={adminId}
                                    onChange={(e) => setAdminId(e.target.value)}
                                    placeholder="관리자 ID"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-500 outline-none font-bold text-lg mb-4"
                                />
                                <label className="block text-sm font-bold text-gray-700 mb-2">비밀번호</label>
                                <input
                                    type="password"
                                    value={adminPw}
                                    onChange={(e) => setAdminPw(e.target.value)}
                                    placeholder="비밀번호"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-500 outline-none text-lg"
                                />
                            </div>

                            <button
                                onClick={handleAdminLogin}
                                disabled={!adminId || !adminPw}
                                className="w-full py-4 bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-xl font-bold text-lg hover:from-gray-900 hover:to-black shadow-[0_4px_14px_0_rgba(0,0,0,0.39)] transform transition duration-300 hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:transform-none disabled:shadow-none"
                            >
                                관리자 입장
                            </button>
                        </div>
                    )}

                    {/* VIEW: TEACHER LOGIN */}
                    {view === 'teacher-login' && (
                        <div key="view-teacher-login" className="space-y-6">
                            <div className="flex justify-between items-center">
                                <button onClick={() => setView('main')} className="text-gray-400 hover:text-gray-600 text-sm font-bold">← 뒤로가기</button>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">선생님 ID</label>
                                <input
                                    type="text"
                                    value={loginTeacherId}
                                    onChange={(e) => setLoginTeacherId(e.target.value)}
                                    placeholder="아이디를 입력하세요"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-500 outline-none font-bold text-lg mb-4"
                                />
                                <label className="block text-sm font-bold text-gray-700 mb-2">다했니 API Key (비밀번호)</label>
                                <div className="relative">
                                    <input
                                        type={showApiKey ? 'text' : 'password'}
                                        value={apiKey}
                                        onChange={(e) => setApiKey(e.target.value)}
                                        placeholder="본인의 API Key를 입력하세요"
                                        className="w-full px-4 py-3 pr-20 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-500 outline-none text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowApiKey(prev => !prev)}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                    >
                                        {showApiKey ? '숨기기' : '보이기'}
                                    </button>
                                </div>
                                <p className="text-xs text-red-500 mt-2 font-bold">※ 학생들의 무단 접속 방지를 위해 API Key 인증이 필요합니다.</p>
                                <p className="text-xs text-gray-500 mt-1">💡 API Key는 다했니 오른쪽 상단 <span className="font-bold text-gray-700">[내정보] - [다했니 API 센터]</span>에서 발급이 가능합니다.</p>
                            </div>

                            {cachedTeachers.length > 0 && (
                                <div className="mb-2 bg-emerald-50/50 p-4 rounded-xl border border-emerald-100">
                                    <label className="block text-sm font-bold text-emerald-800 mb-2">최근 관리자 접속 (클릭 시 자동 입장)</label>
                                    <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                                        {cachedTeachers.map((cache, idx) => (
                                            <div key={idx} className="shrink-0 flex items-center bg-white border border-emerald-200 rounded-lg overflow-hidden shadow-sm hover:border-emerald-300 transition-colors group">
                                                <button 
                                                    onClick={() => handleTeacherCacheLogin(cache)}
                                                    className="px-3 py-2 text-emerald-700 font-bold hover:bg-emerald-50 transition-colors text-sm"
                                                >
                                                    {cache.teacherId} ({cache.className})
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        const newCache = cachedTeachers.filter(c => c.teacherId !== cache.teacherId);
                                                        setCachedTeachers(newCache);
                                                        if (newCache.length > 0) {
                                                            localStorage.setItem('teacherLoginCache', JSON.stringify(newCache));
                                                        } else {
                                                            localStorage.removeItem('teacherLoginCache');
                                                        }
                                                    }}
                                                    className="px-2 py-2 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors border-l border-emerald-100"
                                                    title="기록 삭제"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={handleTeacherLogin}
                                disabled={loading || !loginTeacherId || !apiKey}
                                className="w-full py-4 bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-xl font-bold text-lg hover:from-gray-900 hover:to-black shadow-[0_4px_14px_0_rgba(0,0,0,0.39)] transform transition duration-300 hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:transform-none disabled:shadow-none"
                            >
                                {loading ? '인증 및 입장...' : '입장하기'}
                            </button>

                            <div className="text-center pt-4 border-t border-gray-100">
                                <p className="text-sm text-gray-500 mb-2">아직 계정이 없으신가요?</p>
                                <button
                                    onClick={() => { setView('teacher-register'); resetState(); }}
                                    className="text-gray-800 font-bold hover:underline"
                                >
                                    선생님 회원가입
                                </button>
                            </div>
                        </div>
                    )}

                    {/* VIEW: TEACHER REGISTER */}
                    {view === 'teacher-register' && (
                        <div key="view-teacher-register" className="space-y-6">
                            <div className="flex justify-between items-center">
                                <button onClick={() => setView('teacher-login')} className="text-gray-400 hover:text-gray-600 text-sm font-bold">← 로그인으로</button>
                            </div>

                            {/* Step 1: API Key */}
                            <div className={`transition-opacity duration-300 ${isVerified ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                                <label className="block text-sm font-bold text-gray-700 mb-2">다했니 API Key</label>
                                <p className="text-xs text-gray-500 mb-3">💡 API Key는 다했니 오른쪽 상단 <span className="font-bold text-gray-700">[내정보] - [다했니 API 센터]</span>에서 발급이 가능합니다.</p>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <input
                                            type={showApiKey ? 'text' : 'password'}
                                            value={apiKey}
                                            onChange={(e) => setApiKey(e.target.value)}
                                            placeholder="API Key 입력"
                                            className="w-full px-4 py-3 pr-20 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-500 outline-none"
                                            disabled={isVerified}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowApiKey(prev => !prev)}
                                            disabled={isVerified}
                                            className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
                                        >
                                            {showApiKey ? '숨기기' : '보이기'}
                                        </button>
                                    </div>
                                    <button
                                        onClick={handleVerifyApiKey}
                                        disabled={loading || isVerified || !apiKey}
                                        className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold hover:from-indigo-700 hover:to-purple-700 shadow-[0_4px_14px_0_rgba(79,70,229,0.39)] transform transition duration-300 hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 disabled:transform-none disabled:shadow-none"
                                    >
                                        인증
                                    </button>
                                </div>
                            </div>

                            {/* Step 2: ID & Class & School Info (Only after verify) */}
                            {isVerified && (
                                <div className="animate-fade-in-up space-y-4 border-t pt-6">
                                    <div className="bg-green-50 text-green-700 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2">
                                        <span>✅</span> API Key 인증 완료
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">학교명</label>
                                        <input
                                            type="text"
                                            value={schoolName}
                                            onChange={(e) => setSchoolName(e.target.value)}
                                            placeholder="예: 다했니초등학교"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-500 outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">선생님 성함</label>
                                        <input
                                            type="text"
                                            value={teacherName}
                                            onChange={(e) => setTeacherName(e.target.value)}
                                            placeholder="선생님 성함을 입력하세요"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-500 outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">사용할 선생님 ID</label>
                                        <input
                                            type="text"
                                            value={teacherId}
                                            onChange={(e) => setTeacherId(e.target.value)}
                                            placeholder="아이디를 입력하세요"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-500 outline-none font-bold text-lg"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">소속 학급 선택</label>
                                        <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-xl p-2 space-y-1 custom-scrollbar">
                                            {classes.map(cls => (
                                                <button
                                                    key={cls.code || cls.name}
                                                    onClick={() => setSelectedClass(cls)}
                                                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${selectedClass?.name === cls.name ? 'bg-gray-800 text-white font-bold' : 'hover:bg-gray-100 text-gray-700'}`}
                                                >
                                                    {cls.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleTeacherRegister}
                                        disabled={loading || !teacherId || !selectedClass || !schoolName || !teacherName}
                                        className="w-full py-4 bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-xl font-bold text-lg hover:from-gray-900 hover:to-black shadow-[0_4px_14px_0_rgba(0,0,0,0.39)] transform transition duration-300 hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:transform-none disabled:shadow-none"
                                    >
                                        {loading ? '가입 완료' : '가입하기'}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* VIEW: STUDENT */}
                    {view === 'student' && (
                        <div key="view-student" className="space-y-8 text-center">
                            <div className="flex justify-start">
                                <button onClick={() => setView('main')} className="text-gray-400 hover:text-gray-600 text-sm font-bold">← 뒤로가기</button>
                            </div>

                            {!teacherInfo ? (
                                <div className="animate-fade-in-up text-left">
                                    <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">선생님 확인</h3>

                                    <div className="mb-6">
                                        <label className="block text-sm font-bold text-gray-700 mb-2">선생님 아이디</label>
                                        <input
                                            type="text"
                                            value={studentTeacherId}
                                            onChange={(e) => setStudentTeacherId(e.target.value)}
                                            placeholder="선생님이 알려주신 아이디를 입력하세요"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-gray-500 outline-none"
                                        />
                                    </div>

                                    <button
                                        onClick={() => checkTeacherIdForStudent(studentTeacherId)}
                                        disabled={loading || !studentTeacherId}
                                        className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold text-lg hover:from-indigo-700 hover:to-purple-700 shadow-[0_4px_14px_0_rgba(79,70,229,0.39)] transform transition duration-300 hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:transform-none disabled:shadow-none"
                                    >
                                        선생님 찾기
                                    </button>
                                </div>
                            ) : (
                                <div className="animate-fade-in-up">
                                    <div className="bg-indigo-50 p-4 rounded-xl mb-6">
                                        <div className="text-sm text-indigo-600 font-bold mb-1">인증된 학급</div>
                                        <div className="text-2xl font-black text-indigo-800">{teacherInfo.className}</div>
                                    </div>

                                    <div className="mb-8 w-full">
                                        <p className="text-gray-700 font-bold mb-3 text-center">약관동의 후 입장 가능합니다.</p>
                                        <div 
                                            onClick={() => {
                                                if (isStudentAgreed) {
                                                    // 이미 동의된 상태에서 클릭 시 취소
                                                    setIsStudentAgreed(false);
                                                } else {
                                                    // 미동의 상태에서 클릭 시 팝업 띄우기
                                                    const confirmed = window.confirm("선생님 다했니 계정의 학생 정보가 본 서비스로 불러와질 수 있습니다. 내용을 확인하셨으며 연동에 동의하시겠습니까?");
                                                    if (confirmed) {
                                                        setIsStudentAgreed(true);
                                                    }
                                                }
                                            }}
                                            className={`w-full bg-white border-2 rounded-xl py-3 px-4 flex items-center justify-between cursor-pointer transition-all ${isStudentAgreed ? 'border-green-500 shadow-[0_0_10px_rgba(34,197,94,0.15)]' : 'border-gray-300 hover:border-green-400'}`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${isStudentAgreed ? 'border-green-500 bg-green-500' : 'border-gray-300'}`}>
                                                    {isStudentAgreed && <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>}
                                                </div>
                                                <span className="font-bold text-gray-800 text-sm sm:text-base">
                                                    개인정보 처리방침 및 동의서 <span className="text-red-500 font-normal ml-1">(필수)</span>
                                                </span>
                                            </div>
                                            <div className="flex gap-3 text-xs sm:text-sm">
                                                <a href="/docs/개인정보처리방침.pdf" target="_blank" onClick={(e) => e.stopPropagation()} className="text-green-600 underline font-bold hover:text-green-700">약관확인</a>
                                                <a href="/docs/학부모동의서.hwp" onClick={(e) => e.stopPropagation()} className="text-green-600 underline font-bold hover:text-green-700">동의서확인</a>
                                            </div>
                                        </div>
                                    </div>

                                    {isStudentAgreed ? (
                                        <div className="animate-fade-in-up">
                                            {cachedStudents.length > 0 && teacherInfo && (
                                                <div className="mb-6 bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                                                    <label className="block text-sm font-bold text-indigo-800 mb-2">최근 로그인 기록 (클릭 시 자동 입장)</label>
                                                    <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                                                        {cachedStudents.filter(c => c.teacherId === studentTeacherId || !studentTeacherId).map((c, i) => (
                                                            <div key={i} className="shrink-0 flex items-center bg-white border border-indigo-200 rounded-lg overflow-hidden shadow-sm hover:border-indigo-300 transition-colors group">
                                                                <button 
                                                                    onClick={() => handleStudentLogin(c.code)}
                                                                    className="px-3 py-2 text-indigo-700 font-bold hover:bg-indigo-50 transition-colors text-sm"
                                                                >
                                                                    {c.name}
                                                                </button>
                                                                <button
                                                                    onClick={() => handleRemoveCache(c.code)}
                                                                    className="px-2 py-2 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors border-l border-indigo-100"
                                                                    title="기록 삭제"
                                                                >
                                                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                                </button>
                                                            </div>
                                                        ))}
                                                        {cachedStudents.filter(c => c.teacherId === studentTeacherId || !studentTeacherId).length === 0 && (
                                                            <span className="text-sm text-gray-500 py-1">기록이 없습니다.</span>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            <h3 className="text-xl font-bold text-gray-800 mb-4">새로운 코드로 로그인</h3>
                                            <div className="mb-4">
                                                {/* Student Code (Invite Code) - 9 chars */}
                                                <SegmentedInput
                                                    length={9}
                                                    onComplete={handleStudentLogin}
                                                    disabled={loading}
                                                    type="text"
                                                    autoFocus={true}
                                                />
                                            </div>
                                            <p className="text-xs text-gray-400">내 &apos;다했니&apos; 학생 코드 9자리를 직접 입력해주세요.</p>
                                        </div>
                                    ) : (
                                        <div className="py-8 opacity-50 flex flex-col items-center justify-center transition-opacity duration-300">
                                            {/* 코드를 입력할 수 있는 형태만 남겨두되 흐리게 처리 (UX 통일성) */}
                                            <h3 className="text-xl font-bold text-gray-400 mb-6">학생 코드를 입력하세요</h3>
                                            <div className="flex gap-2 justify-center mb-4 pointer-events-none">
                                                {Array.from({length: 9}).map((_, i) => (
                                                    <div key={i} className="w-10 h-10 md:w-12 md:h-12 border-2 border-gray-200 rounded-lg bg-gray-50 flex items-center justify-center">
                                                    </div>
                                                ))}
                                            </div>
                                            <p className="text-xs text-gray-400 font-bold">약관에 동의해야 입력할 수 있습니다.</p>
                                        </div>
                                    )}

                                    <button
                                        onClick={() => { setTeacherInfo(null); setStudentTeacherId(''); }}
                                        className="text-sm text-gray-400 underline hover:text-gray-600 mt-4"
                                    >
                                        선생님 아이디 다시 입력하기
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: rgba(229, 231, 235, 0.5);
                    border-radius: 20px;
                }
                @keyframes fade-in-up {
                    0% { opacity: 0; transform: translateY(15px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-up {
                    animation: fade-in-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
                @keyframes blob {
                    0% { transform: translate(0px, 0px) scale(1); }
                    33% { transform: translate(30px, -50px) scale(1.1); }
                    66% { transform: translate(-20px, 20px) scale(0.9); }
                    100% { transform: translate(0px, 0px) scale(1); }
                }
                .animate-blob {
                    animation: blob 7s infinite;
                }
                .animation-delay-2000 {
                    animation-delay: 2s;
                }
                .animation-delay-4000 {
                    animation-delay: 4s;
                }
            `}</style>
        </div>
    );
}
