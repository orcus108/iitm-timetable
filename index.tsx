
import React, { useState, useRef, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Type } from '@google/genai';
import { 
  YearMode, 
  Course, 
  TimetableEntry, 
  Day, 
  Clash 
} from './types';
import { 
  FIRST_YEAR_SLOTS, 
  NON_FIRST_YEAR_SLOTS, 
  COLORS, 
  DAYS, 
  TIME_SLOTS 
} from './constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const App: React.FC = () => {
  const [yearMode, setYearMode] = useState<YearMode>('NonFirstYear');
  const [orientation, setOrientation] = useState<'vertical' | 'horizontal'>('vertical');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [clashes, setClashes] = useState<Clash[]>([]);
  const [error, setError] = useState<string | null>(null);
  const timetableRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const slotMap = yearMode === 'FirstYear' ? FIRST_YEAR_SLOTS : NON_FIRST_YEAR_SLOTS;

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const formatCourseId = (id: string) => {
    return id.replace(/\s+/g, '').toUpperCase();
  };

  const parseCourses = async (text: string, imageData?: string) => {
    setIsProcessing(true);
    setError(null);
    try {
      const prompt = `
        You are an expert IIT Madras course parser. 
        Extract a list of courses and their slots from the provided ${imageData ? 'image and/or ' : ''}text.
        Return ONLY a JSON array of objects with "id" (course code) and "slots" (array of slot names).
        Slots for ${yearMode} are things like ${yearMode === 'FirstYear' ? 'A1, B1, C1, A2, P, Q' : 'A, B, C, D, L, P, Q'}.
        Text to parse: "${text}"
      `;

      const contents: any[] = [{ text: prompt }];
      if (imageData) {
        contents.push({
          inlineData: {
            mimeType: 'image/png',
            data: imageData.split(',')[1],
          },
        });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts: contents },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                slots: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['id', 'slots'],
            },
          },
        },
      });

      const parsed = JSON.parse(response.text || '[]');
      const newCourses: Course[] = parsed.map((c: any, index: number) => ({
        ...c,
        id: formatCourseId(c.id),
        name: formatCourseId(c.id),
        color: COLORS[index % COLORS.length],
      }));

      validateAndSetCourses(newCourses);
    } catch (err) {
      setError('Failed to parse timetable. Please try manual text entry.');
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const validateAndSetCourses = (newCourses: Course[]) => {
    const formattedCourses = newCourses.map(c => ({ ...c, id: formatCourseId(c.id) }));
    const entries: TimetableEntry[] = [];
    const newClashes: Clash[] = [];

    for (const course of formattedCourses) {
      for (const slotName of course.slots) {
        const instances = slotMap[slotName.toUpperCase()];
        if (!instances) {
          setError(`Invalid slot "${slotName}" for ${yearMode} mode.`);
          return;
        }
        instances.forEach(instance => {
          entries.push({ course, slot: slotName, instance });
        });
      }
    }

    entries.forEach((e1, i) => {
      entries.slice(i + 1).forEach(e2 => {
        if (e1.instance.day === e2.instance.day) {
          const s1 = parseInt(e1.instance.start.replace(':', ''));
          const e1_end = parseInt(e1.instance.end.replace(':', ''));
          const s2 = parseInt(e2.instance.start.replace(':', ''));
          const e2_end = parseInt(e2.instance.end.replace(':', ''));
          if ((s1 < e2_end && e1_end > s2)) {
            newClashes.push({
              day: e1.instance.day,
              time: `${e1.instance.start}-${e1.instance.end}`,
              courses: [e1.course.id, e2.course.id]
            });
          }
        }
      });
    });

    setClashes(newClashes);
    setCourses(formattedCourses);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      await parseCourses(inputText, base64);
    };
    reader.readAsDataURL(file);
  };

  const exportAsImage = async () => {
    if (!timetableRef.current) return;
    try {
      const canvas = await (window as any).html2canvas(timetableRef.current, {
        scale: 2,
        backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
        logging: false,
        useCORS: true,
        allowTaint: true,
        onclone: (clonedDoc: Document) => {
          const el = clonedDoc.querySelector('[data-timetable-container]') as HTMLElement;
          if (el) {
            el.style.width = '1200px'; 
            el.style.padding = '20px';
          }
        }
      });
      const link = document.createElement('a');
      link.download = `IITM_Timetable_${yearMode}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      setError('PNG export failed.');
    }
  };

  const exportToGCal = () => {
    let icsContent = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//IITM Timetable Pro//EN\n";
    courses.forEach(course => {
      course.slots.forEach(slotName => {
        const instances = slotMap[slotName.toUpperCase()];
        instances?.forEach(inst => {
          const dayCode = inst.day.toUpperCase().slice(0, 2);
          icsContent += `BEGIN:VEVENT\nSUMMARY:${course.id}\nRRULE:FREQ=WEEKLY;BYDAY=${dayCode}\nDTSTART:20240101T${inst.start.replace(':', '')}00\nDTEND:20240101T${inst.end.replace(':', '')}00\nEND:VEVENT\n`;
        });
      });
    });
    icsContent += "END:VCALENDAR";
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', 'iitm_timetable.ics');
    link.click();
  };

  // Helper to get number of buckets a class spans
  const getBucketSpan = (inst: any) => {
    const instStart = parseInt(inst.start.replace(':', ''));
    const instEnd = parseInt(inst.end.replace(':', ''));
    const bucketsCovered = TIME_SLOTS.filter(t => {
      const bTime = parseInt(t.replace(':', ''));
      return bTime >= instStart && bTime < instEnd;
    });
    return bucketsCovered.length;
  };

  return (
    <div className={`min-h-screen p-4 md:p-8 transition-colors duration-300 ${isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">IITM Timetable Pro</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Official Course Scheduler.</p>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm transition-all">
              {isDarkMode ? '🌞' : '🌙'}
            </button>
            <div className="flex bg-white dark:bg-slate-900 p-1 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
              <button onClick={() => setYearMode('FirstYear')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${yearMode === 'FirstYear' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>1st Year</button>
              <button onClick={() => setYearMode('NonFirstYear')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${yearMode === 'NonFirstYear' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>Non-1st</button>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6 no-print">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
              <h2 className="text-lg font-semibold mb-4">Course Input</h2>
              <textarea value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="e.g. CS1100 A, PH1010 B, ME2100 P" className="w-full h-32 p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 transition-all outline-none text-sm font-mono" />
              <div className="mt-4 flex gap-3">
                <button onClick={() => parseCourses(inputText)} disabled={isProcessing || !inputText.trim()} className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 shadow-sm transition-all">{isProcessing ? 'Formatting...' : 'Generate'}</button>
                <button onClick={() => fileInputRef.current?.click()} className="px-4 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 shadow-sm" title="Upload Image">📷</button>
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
              </div>
              {error && <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-xl font-medium">{error}</div>}
            </div>
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
              <h3 className="font-semibold mb-4">Orientation</h3>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setOrientation('vertical')} className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all ${orientation === 'vertical' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600'}`}>Days Col</button>
                <button onClick={() => setOrientation('horizontal')} className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all ${orientation === 'horizontal' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600'}`}>Days Row</button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className={`p-4 md:p-8 rounded-2xl shadow-sm border transition-colors ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} overflow-x-auto`}>
              <div className="flex items-center justify-between mb-6 no-print">
                <h2 className="text-lg font-bold">Timetable Grid</h2>
                <div className="flex gap-2">
                  <button onClick={exportAsImage} className="px-4 py-2 text-sm font-bold border rounded-xl">PNG</button>
                  <button onClick={exportToGCal} className="px-4 py-2 text-sm font-bold bg-blue-600 text-white rounded-xl">GCal</button>
                </div>
              </div>

              <div ref={timetableRef} data-timetable-container className={`p-4 ${isDarkMode ? 'bg-slate-900' : 'bg-white'} min-w-[900px]`}>
                {orientation === 'vertical' ? (
                  <div className={`grid border-l border-t ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`} style={{ gridTemplateColumns: `60px repeat(5, 1fr)` }}>
                    <div className={`h-12 border-r border-b ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'}`}></div>
                    {DAYS.map(day => <div key={day} className={`h-12 flex items-center justify-center border-r border-b font-bold uppercase text-[10px] tracking-widest ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>{day}</div>)}
                    {TIME_SLOTS.map(time => (
                      <React.Fragment key={time}>
                        <div className={`flex items-center justify-center border-r border-b text-[10px] font-mono ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>{time}</div>
                        {DAYS.map(day => {
                          const bucketStart = parseInt(time.replace(':', ''));
                          const entries = courses.flatMap(c => 
                            c.slots.flatMap(s => 
                              (slotMap[s.toUpperCase()] || []).filter(inst => {
                                const instStart = parseInt(inst.start.replace(':', ''));
                                return inst.day === day && instStart === bucketStart;
                              }).map(inst => ({ c, s, inst }))
                            )
                          );
                          const isLunch = time === '12:00';
                          return (
                            <div key={`${day}-${time}`} className={`relative h-20 border-r border-b ${isDarkMode ? 'border-slate-800' : 'border-slate-100'} ${isLunch ? 'bg-slate-50/50 dark:bg-slate-800/20' : ''}`}>
                              {isLunch && day === 'Wed' && <span className="absolute inset-0 flex items-center justify-center text-[8px] font-bold uppercase tracking-widest opacity-30">Lunch Break</span>}
                              {entries.map((e, idx) => {
                                const span = getBucketSpan(e.inst);
                                return (
                                  <div key={idx} className="absolute inset-x-1 top-1 p-2 rounded-lg border text-[11px] font-extrabold uppercase leading-tight flex items-center justify-center shadow-md z-20 text-center" 
                                    style={{ 
                                      backgroundColor: e.c.color, 
                                      borderColor: `${e.c.color}cc`, 
                                      color: '#0f172a',
                                      height: `calc(${span * 100}% + ${(span - 1) * 1}px - 8px)`
                                    }}>
                                    {e.c.id}
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </div>
                ) : (
                  <div className={`grid border-l border-t ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`} style={{ gridTemplateColumns: `80px repeat(${TIME_SLOTS.length}, 1fr)` }}>
                    <div className={`h-12 border-r border-b ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'}`}></div>
                    {TIME_SLOTS.map(time => <div key={time} className={`h-12 flex items-center justify-center border-r border-b font-bold text-[10px] ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>{time}</div>)}
                    {DAYS.map(day => (
                      <React.Fragment key={day}>
                        <div className={`flex items-center justify-center border-r border-b text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>{day}</div>
                        {TIME_SLOTS.map(time => {
                          const bucketStart = parseInt(time.replace(':', ''));
                          const entries = courses.flatMap(c => 
                            c.slots.flatMap(s => 
                              (slotMap[s.toUpperCase()] || []).filter(inst => {
                                const instStart = parseInt(inst.start.replace(':', ''));
                                return inst.day === day && instStart === bucketStart;
                              }).map(inst => ({ c, s, inst }))
                            )
                          );
                          const isLunch = time === '12:00';
                          return (
                            <div key={`${day}-${time}`} className={`relative h-24 border-r border-b ${isDarkMode ? 'border-slate-800' : 'border-slate-100'} ${isLunch ? 'bg-slate-50/50 dark:bg-slate-800/20' : ''}`}>
                               {entries.map((e, idx) => {
                                 const span = getBucketSpan(e.inst);
                                 return (
                                  <div key={idx} className="absolute inset-y-1 left-1 p-2 rounded-lg border text-[11px] font-extrabold uppercase leading-tight flex items-center justify-center shadow-md z-20 text-center" 
                                    style={{ 
                                      backgroundColor: e.c.color, 
                                      borderColor: `${e.c.color}cc`, 
                                      color: '#0f172a',
                                      width: `calc(${span * 100}% + ${(span - 1) * 1}px - 8px)`
                                    }}>
                                    {e.c.id}
                                  </div>
                                 );
                               })}
                            </div>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(<App />);
