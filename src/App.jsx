import React, { useState, useEffect, useMemo } from 'react';

import { createClient } from '@supabase/supabase-js';

import {

  Dumbbell,

  TrendingUp,

  Scale,

  ShieldCheck,

  Check,

  Play,

  Clock,

  ChevronDown,

  ChevronUp,

  Trash2,

  Lock,

  Sparkles,

  CheckCircle2,

  X,

  Bell,

  Target,

  MessageSquare,

  Send,

  LogOut

} from 'lucide-react';



// Safely read Vite environment variables when running in a Vite/Vercel build

function readEnvValue(key) {

  try {

    if (typeof import.meta !== 'undefined' && import.meta.env && key in import.meta.env) {

      return String(import.meta.env[key] || '');

    }

  } catch (_err) {

    // Fallback when running outside a Vite build context

  }

  return '';

}



const SUPABASE_URL = readEnvValue('VITE_SUPABASE_URL');

const SUPABASE_ANON_KEY = readEnvValue('VITE_SUPABASE_ANON_KEY');

const COACH_EMAIL = readEnvValue('VITE_COACH_EMAIL').trim().toLowerCase();



// Initialize Supabase client only when URL and anon key are configured

const supabase =

  SUPABASE_URL && SUPABASE_ANON_KEY ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;



// Calculate estimated 1RM using Epley's formula

function calculateE1RM(weight, reps) {

  const w = parseFloat(weight) || 0;

  const r = parseInt(reps, 10) || 0;

  if (w <= 0 || r <= 0) return 0;

  if (r === 1) return Math.round(w * 10) / 10;

  return Math.round(w * (1 + r / 30) * 10) / 10;

}



// Format seconds into MM:SS rest timer display

function formatRestTimer(totalSeconds) {

  const safe = Math.max(0, parseInt(totalSeconds, 10) || 0);

  const mins = Math.floor(safe / 60);

  const secs = safe % 60;

  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;

}



function PortTalbotLogoBadge() {

  return (

    <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-amber-500/40 flex items-center justify-center shrink-0">

      <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none" aria-label="Port Talbot Barbell Club">

        <line x1="8" y1="8" x2="32" y2="32" stroke="#f59e0b" strokeWidth="2.6" strokeLinecap="round" />

        <line x1="32" y1="8" x2="8" y2="32" stroke="#f59e0b" strokeWidth="2.6" strokeLinecap="round" />

        <rect x="10" y="10" width="4" height="4" transform="rotate(45 12 12)" fill="#ffffff" />

        <rect x="26" y="10" width="4" height="4" transform="rotate(45 28 12)" fill="#ffffff" />

        <rect x="10" y="26" width="4" height="4" transform="rotate(45 12 28)" fill="#ffffff" />

        <rect x="26" y="26" width="4" height="4" transform="rotate(45 28 28)" fill="#ffffff" />

      </svg>

    </div>

  );

}



const INITIAL_PROGRAMS = [

  {

    id: 'prog-pl-base',

    title: '12-Week Powerlifting Base',

    tag: 'Strength & Peaking',

    daysPerWeek: 4,

    description: 'Build squat, bench, and deadlift volume with controlled RPE progression.',

    days: [

      {

        id: 'day-1',

        name: 'Day 1: Competition Squat & Accessories',

        focus: 'Lower Strength • RPE 7–8.5',

        exercises: [

          { id: 'e-1', name: 'Competition Squat', sets: 4, reps: '5', targetRpe: '8', restSec: 180, notes: 'Brace hard, control descent' },

          { id: 'e-2', name: 'Romanian Deadlift', sets: 3, reps: '8', targetRpe: '8', restSec: 150, notes: 'Hamstring stretch, neutral spine' }

        ]

      },

      {

        id: 'day-2',

        name: 'Day 2: Competition Bench & Upper Volume',

        focus: 'Upper Pressing • RPE 7.5–8.5',

        exercises: [

          { id: 'e-3', name: 'Competition Bench Press', sets: 4, reps: '5', targetRpe: '8', restSec: 180, notes: 'Pause on chest, tight upper back' },

          { id: 'e-4', name: 'Chest-Supported Row', sets: 3, reps: '10', targetRpe: '8', restSec: 120, notes: 'Squeeze shoulder blades' }

        ]

      }

    ]

  },

  {

    id: 'prog-upper-lower',

    title: '4-Day Upper / Lower Hypertrophy',

    tag: 'Muscle Growth',

    daysPerWeek: 4,

    description: 'Balanced split targeting size, work capacity, and joint-friendly progression.',

    days: [

      {

        id: 'ul-1',

        name: 'Day 1: Upper A (Push Focus)',

        focus: 'Chest, Shoulders & Triceps',

        exercises: [

          { id: 'ul-e1', name: 'Incline Barbell Press', sets: 3, reps: '8-10', targetRpe: '8', restSec: 150, notes: '30° bench angle' },

          { id: 'ul-e2', name: 'Cable Lateral Raise', sets: 4, reps: '12-15', targetRpe: '9', restSec: 90, notes: 'Smooth constant tension' }

        ]

      }

    ]

  }

];



const INITIAL_WORKOUT_HISTORY = [

  {

    id: 'wh-1',

    date: '2026-12-08',

    programTitle: '12-Week Powerlifting Base',

    dayName: 'Day 1: Competition Squat & Accessories',

    summary: 'Competition Squat 145 kg × 5, Romanian Deadlift 120 kg × 8',

    exercisesCount: 2,

    totalVolume: 5810,

    prsHit: 1

  }

];



const INITIAL_LIFT_HISTORY = {

  'Competition Squat': [

    { date: '2026-11-24', e1rm: 162.5 },

    { date: '2026-12-08', e1rm: 169.2 }

  ],

  'Competition Bench Press': [

    { date: '2026-11-26', e1rm: 115.0 },

    { date: '2026-12-03', e1rm: 117.5 }

  ]

};



const INITIAL_BODYWEIGHT_LOGS = [

  { date: '2026-12-03', weight: 83.9 },

  { date: '2026-12-06', weight: 84.1 },

  { date: '2026-12-09', weight: 83.5 },

  { date: '2026-12-11', weight: 83.4 }

];



const INITIAL_MEASUREMENTS = [

  {

    date: '2026-12-06',

    chest: 107.0,

    waist: 82.0,

    hips: 98.0,

    leftArm: 38.8,

    rightArm: 39.0,

    leftThigh: 62.0,

    rightThigh: 62.2

  }

];



const INITIAL_ANNOUNCEMENTS = [

  {

    id: 'ann-1',

    title: 'New Calibrated Competition Plates on Platforms 1–4',

    body: 'We have added calibrated kg plates and a new stiff power bar. Please rack all weights promptly after your working sets.',

    tag: 'Gym Notice',

    pinned: true,

    createdAt: '2026-12-10T09:00:00.000Z'

  }

];



const INITIAL_MEMBER_GOALS = [

  {

    name: 'Rhys Davies',

    primaryGoal: 'Powerlifting / Strength',

    sessionsPerWeek: '4',

    note: 'Working toward a 200 kg deadlift and steady squat depth.'

  }

];



const INITIAL_DIRECT_MESSAGES = [

  {

    id: 'dm-1',

    senderName: 'Rhys Davies',

    senderGoal: 'Powerlifting / Strength',

    text: 'Coach, would a custom 6-week deadlift block make sense after this base block?',

    timeLabel: 'Yesterday',

    coachReply: 'Spot on Rhys — finish this block first, then we can map out a tailored block.'

  }

];



function ProgramsTab({ programs, onStartWorkout }) {

  const [expandedId, setExpandedId] = useState(programs[0]?.id || null);



  return (

    <div className="space-y-4">

      <div className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4">

        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[10px] font-black uppercase tracking-wider mb-1">

          <Sparkles className="w-3 h-3" /> Free Member Programming

        </span>

        <h2 className="text-lg font-black text-white">Club Training Programs</h2>

        <p className="text-xs text-zinc-400 mt-0.5">

          Expand a program to review sets, reps, and RPE, then start any session.

        </p>

      </div>



      {programs.map((prog) => {

        const isExpanded = expandedId === prog.id;

        return (

          <div key={prog.id} className="bg-[#181b21] border border-zinc-800 rounded-2xl overflow-hidden">

            <button

              type="button"

              onClick={() => setExpandedId(isExpanded ? null : prog.id)}

              className="w-full p-4 text-left flex items-start justify-between gap-3"

            >

              <div className="space-y-1">

                <div className="flex items-center gap-2">

                  <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[10px] font-black uppercase">

                    {prog.tag}

                  </span>

                  <span className="text-[11px] font-bold text-zinc-400">{prog.daysPerWeek} Days / Week</span>

                </div>

                <h3 className="text-sm font-black text-white">{prog.title}</h3>

                <p className="text-xs text-zinc-400">{prog.description}</p>

              </div>

              <div className="text-zinc-400 pt-1 shrink-0">

                {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}

              </div>

            </button>



            {isExpanded && (

              <div className="px-4 pb-4 pt-1 border-t border-zinc-800/80 space-y-3 bg-[#12151a]">

                {prog.days.map((day) => (

                  <div key={day.id} className="bg-[#181b21] border border-zinc-800 rounded-xl p-3 space-y-2.5">

                    <div className="flex items-center justify-between gap-2">

                      <div>

                        <div className="text-xs font-black text-white">{day.name}</div>

                        <div className="text-[11px] text-zinc-400">{day.focus}</div>

                      </div>

                      <button

                        type="button"

                        onClick={() => onStartWorkout(prog, day)}

                        className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs flex items-center gap-1"

                      >

                        <Play className="w-3.5 h-3.5 fill-black" />

                        Start

                      </button>

                    </div>

                    <div className="divide-y divide-zinc-800/70">

                      {day.exercises.map((ex) => (

                        <div key={ex.id} className="py-1.5 flex items-center justify-between text-xs gap-2">

                          <span className="font-semibold text-zinc-200">{ex.name}</span>

                          <span className="font-mono text-[11px] text-zinc-400">

                            {ex.sets} × {ex.reps} @ RPE {ex.targetRpe}

                          </span>

                        </div>

                      ))}

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>

        );

      })}

    </div>

  );

}



function WorkoutTab({ activeSession, setActiveSession, onCompleteWorkout, onCancelWorkout, onGoToPrograms }) {

  if (!activeSession) {

    return (

      <div className="bg-[#181b21] border border-zinc-800 rounded-2xl p-6 text-center space-y-3">

        <Dumbbell className="w-8 h-8 text-amber-400 mx-auto" />

        <h2 className="text-base font-black text-white">No Active Workout</h2>

        <p className="text-xs text-zinc-400">Pick a program day from the Programs tab to start logging sets.</p>

        <button

          type="button"

          onClick={onGoToPrograms}

          className="px-4 py-2.5 rounded-xl bg-amber-500 text-black font-black text-xs uppercase"

        >

          Browse Programs

        </button>

      </div>

    );

  }



  const updateSet = (exId, setNum, field, value) => {

    setActiveSession((prev) => ({

      ...prev,

      exercises: prev.exercises.map((ex) =>

        ex.id !== exId

          ? ex

          : {

              ...ex,

              sets: ex.sets.map((s) => (s.setNum === setNum ? { ...s, [field]: value } : s))

            }

      )

    }));

  };



  const toggleDone = (exId, setNum, restSec) => {

    setActiveSession((prev) => ({

      ...prev,

      exercises: prev.exercises.map((ex) => {

        if (ex.id !== exId) return ex;

        return {

          ...ex,

          sets: ex.sets.map((s) => {

            if (s.setNum !== setNum) return s;

            const next = !s.completed;

            if (next && typeof ex.onTriggerRest === 'function') ex.onTriggerRest(restSec);

            return { ...s, completed: next };

          })

        };

      })

    }));

  };



  return (

    <div className="space-y-4">

      <div className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4 flex items-center justify-between gap-2">

        <div>

          <span className="text-[10px] font-black uppercase text-amber-400">{activeSession.programTitle}</span>

          <h2 className="text-base font-black text-white">{activeSession.dayName}</h2>

        </div>

        <div className="flex items-center gap-2">

          <button

            type="button"

            onClick={onCancelWorkout}

            className="px-2.5 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-400 text-xs font-bold"

          >

            Discard

          </button>

          <button

            type="button"

            onClick={onCompleteWorkout}

            className="px-3.5 py-2 rounded-xl bg-emerald-500 text-black font-black text-xs"

          >

            Finish

          </button>

        </div>

      </div>



      {activeSession.exercises.map((ex) => (

        <div key={ex.id} className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4 space-y-3">

          <div>

            <h3 className="text-sm font-black text-white">{ex.name}</h3>

            <p className="text-[11px] text-zinc-400">

              {ex.sets.length} sets × {ex.targetReps} reps @ RPE {ex.targetRpe}

            </p>

          </div>

          <div className="space-y-2">

            {ex.sets.map((s) => (

              <div

                key={s.setNum}

                className={`grid grid-cols-12 items-center gap-2 p-2 rounded-xl border ${

                  s.completed ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-[#111318] border-zinc-800'

                }`}

              >

                <span className="col-span-2 text-center font-mono text-xs font-bold text-zinc-400">#{s.setNum}</span>

                <input

                  type="number"

                  step="0.5"

                  value={s.weight}

                  onChange={(e) => updateSet(ex.id, s.setNum, 'weight', e.target.value)}

                  className="col-span-4 bg-zinc-900 border border-zinc-700 rounded-lg py-1.5 text-center text-xs font-black text-white"

                />

                <input

                  type="number"

                  value={s.reps}

                  onChange={(e) => updateSet(ex.id, s.setNum, 'reps', e.target.value)}

                  className="col-span-4 bg-zinc-900 border border-zinc-700 rounded-lg py-1.5 text-center text-xs font-black text-white"

                />

                <div className="col-span-2 flex justify-center">

                  <button

                    type="button"

                    onClick={() => toggleDone(ex.id, s.setNum, ex.restSec)}

                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${

                      s.completed ? 'bg-emerald-500 text-black' : 'bg-zinc-800 text-zinc-400'

                    }`}

                  >

                    <Check className="w-4 h-4 stroke-[2.5]" />

                  </button>

                </div>

              </div>

            ))}

          </div>

        </div>

      ))}

    </div>

  );

}



function ProgressTab({ liftHistory, workoutHistory }) {

  const liftNames = Object.keys(liftHistory || {});

  const [selectedLift, setSelectedLift] = useState(liftNames[0] || 'Competition Squat');

  const [calcWeight, setCalcWeight] = useState('140');

  const [calcReps, setCalcReps] = useState('5');



  const e1rm = calculateE1RM(calcWeight, calcReps);

  const recorded = [...(liftHistory[selectedLift] || [])].reverse();



  return (

    <div className="space-y-4">

      <div className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4 space-y-3">

        <div className="flex items-center justify-between">

          <div>

            <span className="text-[10px] font-black uppercase text-amber-400">Strength Reference</span>

            <h2 className="text-base font-black text-white">Estimated 1RM Calculator</h2>

          </div>

          <div className="bg-[#111318] border border-amber-500/30 rounded-xl px-3 py-1.5 text-right">

            <div className="text-[10px] font-bold uppercase text-zinc-400">Est. 1RM</div>

            <div className="text-lg font-black text-amber-400 tabular-nums">{e1rm} kg</div>

          </div>

        </div>



        <div className="grid grid-cols-2 gap-3">

          <div>

            <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Weight (kg)</label>

            <input

              type="number"

              step="0.5"

              value={calcWeight}

              onChange={(e) => setCalcWeight(e.target.value)}

              className="w-full bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-sm font-black text-white"

            />

          </div>

          <div>

            <label className="block text-[10px] font-bold uppercase text-zinc-400 mb-1">Reps</label>

            <input

              type="number"

              min="1"

              max="20"

              value={calcReps}

              onChange={(e) => setCalcReps(e.target.value)}

              className="w-full bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-sm font-black text-white"

            />

          </div>

        </div>



        <div className="grid grid-cols-3 gap-2">

          {[95, 90, 85, 80, 75, 70].map((pct) => (

            <div key={pct} className="bg-[#111318] border border-zinc-800 rounded-xl px-2.5 py-2 flex justify-between text-xs">

              <span className="font-bold text-zinc-400">{pct}%</span>

              <span className="font-black text-white tabular-nums">{Math.round(((e1rm * pct) / 100) * 2) / 2} kg</span>

            </div>

          ))}

        </div>

      </div>



      <div className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4 space-y-3">

        <div className="flex items-center justify-between gap-2">

          <h3 className="text-sm font-black text-white">Logged Lift Est. 1RMs</h3>

          {liftNames.length > 0 && (

            <select

              value={selectedLift}

              onChange={(e) => setSelectedLift(e.target.value)}

              className="bg-[#111318] border border-zinc-700 rounded-xl px-2.5 py-1.5 text-xs font-bold text-amber-400"

            >

              {liftNames.map((n) => (

                <option key={n} value={n}>{n}</option>

              ))}

            </select>

          )}

        </div>

        <div className="space-y-2">

          {recorded.map((entry, idx) => (

            <div key={idx} className="bg-[#111318] border border-zinc-800 rounded-xl px-3 py-2 flex justify-between text-xs">

              <span className="font-mono text-zinc-400">{entry.date}</span>

              <span className="font-black text-amber-400 tabular-nums">{entry.e1rm} kg Est. 1RM</span>

            </div>

          ))}

        </div>

      </div>



      <div className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4 space-y-2.5">

        <h3 className="text-sm font-black text-white">Completed Sessions</h3>

        {workoutHistory.map((log) => (

          <div key={log.id} className="bg-[#111318] border border-zinc-800 rounded-xl p-3 space-y-1 text-xs">

            <div className="flex justify-between">

              <span className="font-black text-white">{log.dayName}</span>

              <span className="font-mono text-zinc-400">{log.date}</span>

            </div>

            <p className="text-zinc-300">{log.summary}</p>

          </div>

        ))}

      </div>

    </div>

  );

}



function DualBodyweightChart({ data }) {

  const enriched = useMemo(() => {

    const sorted = [...(data || [])].sort((a, b) => a.date.localeCompare(b.date));

    return sorted.map((pt, idx) => {

      const slice = sorted.slice(Math.max(0, idx - 6), idx + 1);

      const avg = slice.reduce((acc, item) => acc + Number(item.weight || 0), 0) / Math.max(1, slice.length);

      return { ...pt, weight: Number(pt.weight), rollingAvg: Math.round(avg * 10) / 10 };

    });

  }, [data]);



  if (!enriched.length) return null;

  const latest = enriched[enriched.length - 1];



  return (

    <div className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4 flex items-center justify-between">

      <div>

        <div className="text-xs font-black uppercase text-white">Latest Weigh-In</div>

        <div className="text-[11px] text-zinc-400">{latest.date}</div>

      </div>

      <div className="text-right">

        <div className="text-sm font-black text-sky-400 tabular-nums">{latest.weight} kg</div>

        <div className="text-xs font-bold text-amber-400 tabular-nums">7d Avg: {latest.rollingAvg} kg</div>

      </div>

    </div>

  );

}



function MetricsTab({

  bodyweightLogs,

  onSaveBodyweight,

  measurements,

  onSaveMeasurements,

  memberProfile,

  onSaveMemberProfile,

  directMessages,

  onSendDirectMessage,

  showToast

}) {

  const [subTab, setSubTab] = useState('weight');

  const [weightInput, setWeightInput] = useState(

    String(bodyweightLogs[bodyweightLogs.length - 1]?.weight || 83.5)

  );

  const [weightDate, setWeightDate] = useState(new Date().toISOString().split('T')[0]);



  const latestMeas = measurements[0] || {

    chest: 107.0,

    waist: 82.0,

    hips: 98.0,

    leftArm: 38.8,

    rightArm: 39.0,

    leftThigh: 62.0,

    rightThigh: 62.2

  };

  const [measForm, setMeasForm] = useState({

    chest: String(latestMeas.chest),

    waist: String(latestMeas.waist),

    hips: String(latestMeas.hips),

    leftArm: String(latestMeas.leftArm),

    rightArm: String(latestMeas.rightArm),

    leftThigh: String(latestMeas.leftThigh),

    rightThigh: String(latestMeas.rightThigh)

  });



  const [goalForm, setGoalForm] = useState({

    name: memberProfile?.name || '',

    primaryGoal: memberProfile?.primaryGoal || 'Powerlifting / Strength',

    sessionsPerWeek: memberProfile?.sessionsPerWeek || '4',

    note: memberProfile?.note || ''

  });

  const [dmText, setDmText] = useState('');



  const handleAddWeight = async (e) => {

    e.preventDefault();

    const val = parseFloat(weightInput);

    if (!val || val < 30 || val > 250) return;

    const next = [...bodyweightLogs.filter((d) => d.date !== weightDate), { date: weightDate, weight: val }].sort(

      (a, b) => a.date.localeCompare(b.date)

    );

    await onSaveBodyweight(next);

    showToast('Bodyweight saved!', 'success');

  };



  const handleSaveMeas = async (e) => {

    e.preventDefault();

    const next = [

      {

        date: new Date().toISOString().split('T')[0],

        chest: parseFloat(measForm.chest) || 0,

        waist: parseFloat(measForm.waist) || 0,

        hips: parseFloat(measForm.hips) || 0,

        leftArm: parseFloat(measForm.leftArm) || 0,

        rightArm: parseFloat(measForm.rightArm) || 0,

        leftThigh: parseFloat(measForm.leftThigh) || 0,

        rightThigh: parseFloat(measForm.rightThigh) || 0

      },

      ...measurements

    ];

    await onSaveMeasurements(next);

    showToast('Girth measurements saved!', 'success');

  };



  const handleSaveGoal = async (e) => {

    e.preventDefault();

    if (!goalForm.name.trim()) return;

    await onSaveMemberProfile({

      name: goalForm.name.trim(),

      primaryGoal: goalForm.primaryGoal,

      sessionsPerWeek: goalForm.sessionsPerWeek,

      note: goalForm.note.trim()

    });

    showToast('Goals saved for Coach!', 'success');

  };



  const handleSendDm = async (e) => {

    e.preventDefault();

    if (!dmText.trim()) return;

    await onSendDirectMessage({

      senderName: goalForm.name.trim() || memberProfile?.name || 'Club Member',

      senderGoal: goalForm.primaryGoal || memberProfile?.primaryGoal || 'General Training',

      text: dmText.trim()

    });

    setDmText('');

    showToast('Message sent to Coach!', 'success');

  };



  return (

    <div className="space-y-4">

      <div className="grid grid-cols-3 bg-[#181b21] border border-zinc-800 rounded-2xl p-1 gap-1">

        {[

          { id: 'weight', label: 'Bodyweight' },

          { id: 'girth', label: 'Girth (cm)' },

          { id: 'profile', label: 'Goals & DM' }

        ].map((t) => (

          <button

            key={t.id}

            type="button"

            onClick={() => setSubTab(t.id)}

            className={`py-2 rounded-xl text-xs font-black ${

              subTab === t.id ? 'bg-amber-500 text-black' : 'text-zinc-400'

            }`}

          >

            {t.label}

          </button>

        ))}

      </div>



      {subTab === 'weight' && (

        <div className="space-y-4">

          <form onSubmit={handleAddWeight} className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4 space-y-3">

            <h2 className="text-sm font-black text-white">Log Bodyweight</h2>

            <div className="grid grid-cols-2 gap-2">

              <input

                type="number"

                step="0.1"

                value={weightInput}

                onChange={(e) => setWeightInput(e.target.value)}

                className="bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-sm font-black text-white"

              />

              <input

                type="date"

                value={weightDate}

                onChange={(e) => setWeightDate(e.target.value)}

                className="bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-xs font-bold text-white"

              />

            </div>

            <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-500 text-black font-black text-xs uppercase">

              Save Weigh-In

            </button>

          </form>

          <DualBodyweightChart data={bodyweightLogs} />

        </div>

      )}



      {subTab === 'girth' && (

        <form onSubmit={handleSaveMeas} className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4 space-y-3">

          <h2 className="text-sm font-black text-white">Girth Measurements (cm)</h2>

          <div className="grid grid-cols-2 gap-2">

            {[

              ['chest', 'Chest'],

              ['waist', 'Waist'],

              ['hips', 'Hips'],

              ['leftArm', 'Left Arm'],

              ['rightArm', 'Right Arm'],

              ['leftThigh', 'Left Thigh'],

              ['rightThigh', 'Right Thigh']

            ].map(([k, label]) => (

              <div key={k} className="bg-[#111318] border border-zinc-800 rounded-xl px-3 py-2 flex items-center justify-between">

                <span className="text-xs font-bold text-zinc-300">{label}</span>

                <input

                  type="number"

                  step="0.1"

                  value={measForm[k]}

                  onChange={(e) => setMeasForm({ ...measForm, [k]: e.target.value })}

                  className="w-16 bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-right text-xs font-black text-amber-400"

                />

              </div>

            ))}

          </div>

          <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-500 text-black font-black text-xs uppercase">

            Save Girth Log

          </button>

        </form>

      )}



      {subTab === 'profile' && (

        <div className="space-y-4">

          <form onSubmit={handleSaveGoal} className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4 space-y-3">

            <h2 className="text-sm font-black text-white flex items-center gap-2">

              <Target className="w-4 h-4 text-amber-400" /> My Training Goals

            </h2>

            <input

              type="text"

              placeholder="Your Name"

              value={goalForm.name}

              onChange={(e) => setGoalForm({ ...goalForm, name: e.target.value })}

              className="w-full bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-xs font-bold text-white"

            />

            <div className="grid grid-cols-2 gap-2">

              <select

                value={goalForm.primaryGoal}

                onChange={(e) => setGoalForm({ ...goalForm, primaryGoal: e.target.value })}

                className="bg-[#111318] border border-zinc-700 rounded-xl px-2.5 py-2 text-xs font-bold text-white"

              >

                <option>Powerlifting / Strength</option>

                <option>Muscle Gain / Hypertrophy</option>

                <option>Fat Loss & Conditioning</option>

                <option>Beginner Confidence</option>

              </select>

              <select

                value={goalForm.sessionsPerWeek}

                onChange={(e) => setGoalForm({ ...goalForm, sessionsPerWeek: e.target.value })}

                className="bg-[#111318] border border-zinc-700 rounded-xl px-2.5 py-2 text-xs font-bold text-white"

              >

                <option value="2">2 Days / Week</option>

                <option value="3">3 Days / Week</option>

                <option value="4">4 Days / Week</option>

                <option value="5">5 Days / Week</option>

              </select>

            </div>

            <textarea

              rows={2}

              placeholder="What would you like help with?"

              value={goalForm.note}

              onChange={(e) => setGoalForm({ ...goalForm, note: e.target.value })}

              className="w-full bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"

            />

            <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-500 text-black font-black text-xs uppercase">

              Save Goals

            </button>

          </form>



          <form onSubmit={handleSendDm} className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4 space-y-3">

            <h3 className="text-sm font-black text-white flex items-center gap-2">

              <MessageSquare className="w-4 h-4 text-amber-400" /> Direct Message Coach

            </h3>

            <textarea

              rows={2}

              placeholder="Message your coach..."

              value={dmText}

              onChange={(e) => setDmText(e.target.value)}

              className="w-full bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"

            />

            <button

              type="submit"

              className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-black text-xs uppercase flex items-center justify-center gap-1.5"

            >

              <Send className="w-3.5 h-3.5 text-amber-400" /> Send Message

            </button>

            {directMessages.map((msg) => (

              <div key={msg.id} className="bg-[#111318] border border-zinc-800 rounded-xl p-3 space-y-1.5 text-xs">

                <div className="flex justify-between text-[10px] text-zinc-400">

                  <span className="font-bold text-white">{msg.senderName}</span>

                  <span>{msg.timeLabel}</span>

                </div>

                <p className="text-zinc-200">{msg.text}</p>

                {msg.coachReply && (

                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-2 text-amber-200">

                    Coach: {msg.coachReply}

                  </div>

                )}

              </div>

            ))}

          </form>

        </div>

      )}

    </div>

  );

}



function NoticesTab({ announcements, isCoach, onDeleteAnnouncement }) {

  const sorted = [...(announcements || [])].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (

    <div className="space-y-4">

      <div className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4">

        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[10px] font-black uppercase mb-1">

          <Bell className="w-3 h-3" /> Club Noticeboard

        </span>

        <h2 className="text-lg font-black text-white">Announcements & Notices</h2>

      </div>

      {sorted.map((item) => (

        <div

          key={item.id}

          className={`bg-[#181b21] rounded-2xl p-4 space-y-2 border ${

            item.pinned ? 'border-amber-500/50' : 'border-zinc-800'

          }`}

        >

          <div className="flex items-center justify-between">

            <div className="flex items-center gap-1.5">

              {item.pinned && (

                <span className="px-2 py-0.5 rounded bg-amber-500 text-black text-[10px] font-black uppercase">

                  Pinned

                </span>

              )}

              <span className="px-2 py-0.5 rounded bg-zinc-800 text-amber-300 text-[10px] font-bold uppercase">

                {item.tag}

              </span>

            </div>

            {isCoach && (

              <button type="button" onClick={() => onDeleteAnnouncement(item.id)} className="text-zinc-500 hover:text-red-400">

                <Trash2 className="w-3.5 h-3.5" />

              </button>

            )}

          </div>

          <h3 className="text-sm font-black text-white">{item.title}</h3>

          <p className="text-xs text-zinc-300 whitespace-pre-line">{item.body}</p>

        </div>

      ))}

    </div>

  );

}



function AdminTab({

  programs,

  onPublishProgram,

  announcements,

  onDeleteNotice,

  onPublishNotice,

  setHasUnreadNotices,

  memberGoalsList,

  directMessages,

  onCoachReplyMessage,

  gymPin,

  setGymPin,

  onResetDemoData,

  showToast

}) {

  const [noticeTitle, setNoticeTitle] = useState('');

  const [noticeBody, setNoticeBody] = useState('');

  const [noticeTag, setNoticeTag] = useState('Gym Notice');

  const [noticePinned, setNoticePinned] = useState(false);



  const [progTitle, setProgTitle] = useState('');

  const [progTag, setProgTag] = useState('Strength & Peaking');

  const [daysPerWeek, setDaysPerWeek] = useState('4');

  const [progDesc, setProgDesc] = useState('');

  const [exName, setExName] = useState('Competition Squat');

  const [exSets, setExSets] = useState('4');

  const [exReps, setExReps] = useState('5');

  const [exRpe, setExRpe] = useState('8');



  const [replyDrafts, setReplyDrafts] = useState({});



  const submitNotice = async (e) => {

    e.preventDefault();

    if (!noticeTitle.trim() || !noticeBody.trim()) return;

    await onPublishNotice({

      id: `ann-${Date.now()}`,

      title: noticeTitle.trim(),

      body: noticeBody.trim(),

      tag: noticeTag,

      pinned: noticePinned,

      createdAt: new Date().toISOString()

    });

    setHasUnreadNotices(true);

    setNoticeTitle('');

    setNoticeBody('');

    setNoticePinned(false);

    showToast('Notice published!', 'success');

  };



  const submitProgram = async (e) => {

    e.preventDefault();

    if (!progTitle.trim() || !exName.trim()) return;

    await onPublishProgram({

      id: `prog-${Date.now()}`,

      title: progTitle.trim(),

      tag: progTag,

      daysPerWeek: parseInt(daysPerWeek, 10) || 4,

      description: progDesc.trim() || 'Club program by coaching staff.',

      days: [

        {

          id: `day-${Date.now()}`,

          name: 'Day 1: Main Session',

          focus: `${progTag} • Coach Prescribed`,

          exercises: [

            {

              id: `ex-${Date.now()}`,

              name: exName.trim(),

              sets: parseInt(exSets, 10) || 3,

              reps: exReps || '5',

              targetRpe: exRpe || '8',

              restSec: 180,

              notes: ''

            }

          ]

        }

      ]

    });

    setProgTitle('');

    setProgDesc('');

    showToast('Program published!', 'success');

  };



  return (

    <div className="space-y-5">

      <div className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4 space-y-2">

        <h2 className="text-sm font-black text-white flex items-center gap-2">

          <Lock className="w-4 h-4 text-amber-400" /> Gym Floor PIN

        </h2>

        <input

          type="text"

          value={gymPin}

          onChange={(e) => setGymPin(e.target.value)}

          className="w-28 bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-center font-mono font-black text-amber-400"

        />

      </div>



      <form onSubmit={submitNotice} className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4 space-y-3">

        <h2 className="text-sm font-black text-white">Post Announcement</h2>

        <input

          type="text"

          placeholder="Headline"

          value={noticeTitle}

          onChange={(e) => setNoticeTitle(e.target.value)}

          className="w-full bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-xs font-bold text-white"

        />

        <div className="grid grid-cols-2 gap-2">

          <select

            value={noticeTag}

            onChange={(e) => setNoticeTag(e.target.value)}

            className="bg-[#111318] border border-zinc-700 rounded-xl px-2.5 py-2 text-xs font-bold text-white"

          >

            <option>Gym Notice</option>

            <option>Maintenance</option>

            <option>Events & Comps</option>

            <option>Hours / Access</option>

          </select>

          <label className="flex items-center justify-center gap-2 bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-xs font-bold text-white">

            <input type="checkbox" checked={noticePinned} onChange={(e) => setNoticePinned(e.target.checked)} />

            Pin to top

          </label>

        </div>

        <textarea

          rows={3}

          placeholder="Notice body..."

          value={noticeBody}

          onChange={(e) => setNoticeBody(e.target.value)}

          className="w-full bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"

        />

        <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-500 text-black font-black text-xs uppercase">

          Publish Notice

        </button>

        {announcements.map((a) => (

          <div key={a.id} className="flex items-center justify-between text-xs bg-[#111318] px-3 py-2 rounded-xl">

            <span className="truncate">{a.title}</span>

            <button type="button" onClick={() => onDeleteNotice(a.id)} className="text-zinc-500 hover:text-red-400">

              <Trash2 className="w-3.5 h-3.5" />

            </button>

          </div>

        ))}

      </form>



      <form onSubmit={submitProgram} className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4 space-y-3">

        <h2 className="text-sm font-black text-white">Publish Program ({programs.length} active)</h2>

        <input

          type="text"

          placeholder="Program Title"

          value={progTitle}

          onChange={(e) => setProgTitle(e.target.value)}

          className="w-full bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-xs font-bold text-white"

        />

        <div className="grid grid-cols-2 gap-2">

          <select

            value={progTag}

            onChange={(e) => setProgTag(e.target.value)}

            className="bg-[#111318] border border-zinc-700 rounded-xl px-2.5 py-2 text-xs font-bold text-white"

          >

            <option>Strength & Peaking</option>

            <option>Muscle Growth</option>

            <option>Fat Loss & Conditioning</option>

          </select>

          <select

            value={daysPerWeek}

            onChange={(e) => setDaysPerWeek(e.target.value)}

            className="bg-[#111318] border border-zinc-700 rounded-xl px-2.5 py-2 text-xs font-bold text-white"

          >

            <option value="3">3 Days / Week</option>

            <option value="4">4 Days / Week</option>

            <option value="5">5 Days / Week</option>

          </select>

        </div>

        <input

          type="text"

          placeholder="Description"

          value={progDesc}

          onChange={(e) => setProgDesc(e.target.value)}

          className="w-full bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white"

        />

        <div className="grid grid-cols-4 gap-2">

          <input

            type="text"

            value={exName}

            onChange={(e) => setExName(e.target.value)}

            className="col-span-2 bg-[#111318] border border-zinc-700 rounded-xl px-2.5 py-2 text-xs text-white"

          />

          <input

            type="number"

            value={exSets}

            onChange={(e) => setExSets(e.target.value)}

            className="bg-[#111318] border border-zinc-700 rounded-xl px-2 py-2 text-xs text-white text-center"

          />

          <input

            type="text"

            value={`${exReps} @${exRpe}`}

            onChange={(e) => {

              const parts = e.target.value.split('@');

              setExReps((parts[0] || '').trim());

              setExRpe((parts[1] || '8').trim());

            }}

            className="bg-[#111318] border border-zinc-700 rounded-xl px-2 py-2 text-xs text-white text-center"

          />

        </div>

        <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-500 text-black font-black text-xs uppercase">

          Publish Program

        </button>

      </form>



      <div className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4 space-y-2.5">

        <h2 className="text-sm font-black text-white">Member Goals</h2>

        {memberGoalsList.map((m, idx) => (

          <div key={idx} className="bg-[#111318] border border-zinc-800 rounded-xl p-3 text-xs space-y-1">

            <div className="flex justify-between">

              <span className="font-black text-white">{m.name}</span>

              <span className="text-amber-400 font-bold">{m.primaryGoal}</span>

            </div>

            {m.note && <p className="text-zinc-300">{m.note}</p>}

          </div>

        ))}

      </div>



      <div className="bg-[#181b21] border border-zinc-800 rounded-2xl p-4 space-y-3">

        <h2 className="text-sm font-black text-white">Direct Messages</h2>

        {directMessages.map((msg) => (

          <div key={msg.id} className="bg-[#111318] border border-zinc-800 rounded-xl p-3 text-xs space-y-2">

            <div className="flex justify-between">

              <span className="font-black text-white">{msg.senderName}</span>

              <span className="text-amber-400">{msg.senderGoal}</span>

            </div>

            <p className="text-zinc-200">{msg.text}</p>

            {msg.coachReply ? (

              <div className="text-emerald-300 bg-emerald-500/10 rounded-lg p-2">Replied: {msg.coachReply}</div>

            ) : (

              <div className="flex gap-2">

                <input

                  type="text"

                  placeholder="Reply..."

                  value={replyDrafts[msg.id] || ''}

                  onChange={(e) => setReplyDrafts({ ...replyDrafts, [msg.id]: e.target.value })}

                  className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white"

                />

                <button

                  type="button"

                  onClick={async () => {

                    const val = (replyDrafts[msg.id] || '').trim();

                    if (!val) return;

                    await onCoachReplyMessage(msg.id, val);

                    setReplyDrafts((prev) => ({ ...prev, [msg.id]: '' }));

                    showToast('Reply sent!', 'success');

                  }}

                  className="px-3 py-1.5 rounded-lg bg-amber-500 text-black font-black text-xs"

                >

                  Reply

                </button>

              </div>

            )}

          </div>

        ))}

      </div>



      <button

        type="button"

        onClick={onResetDemoData}

        className="w-full py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-bold text-zinc-300"

      >

        Reset Demo Data

      </button>

    </div>

  );

}



export default function App() {

  const [session, setSession] = useState(null);

  const [authReady, setAuthReady] = useState(!supabase);

  const [authMode, setAuthMode] = useState('login');

  const [authEmail, setAuthEmail] = useState('');

  const [authPassword, setAuthPassword] = useState('');

  const [authName, setAuthName] = useState('');

  const [signupPinInput, setSignupPinInput] = useState('');



  const [activeTab, setActiveTab] = useState('programs');

  const [isCoachView, setIsCoachView] = useState(false);

  const [hasUnreadNotices, setHasUnreadNotices] = useState(true);

  const [gymPin, setGymPin] = useState('1997');



  const [programs, setPrograms] = useState(INITIAL_PROGRAMS);

  const [workoutHistory, setWorkoutHistory] = useState(INITIAL_WORKOUT_HISTORY);

  const [liftHistory, setLiftHistory] = useState(INITIAL_LIFT_HISTORY);

  const [bodyweightLogs, setBodyweightLogs] = useState(INITIAL_BODYWEIGHT_LOGS);

  const [measurements, setMeasurements] = useState(INITIAL_MEASUREMENTS);

  const [announcements, setAnnouncements] = useState(INITIAL_ANNOUNCEMENTS);

  const [memberProfile, setMemberProfile] = useState(INITIAL_MEMBER_GOALS[0]);

  const [memberGoalsList, setMemberGoalsList] = useState(INITIAL_MEMBER_GOALS);

  const [directMessages, setDirectMessages] = useState(INITIAL_DIRECT_MESSAGES);



  const [activeSession, setActiveSession] = useState(null);

  const [restSeconds, setRestSeconds] = useState(0);

  const [restRunning, setRestRunning] = useState(false);

  const [toast, setToast] = useState(null);



  const showToast = (message, type = 'info') => {

    setToast({ message, type });

    setTimeout(() => setToast(null), 3000);

  };



  useEffect(() => {

    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {

      setSession(data.session || null);

      setAuthReady(true);

    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {

      setSession(nextSession || null);

    });

    return () => listener.subscription.unsubscribe();

  }, []);



  useEffect(() => {

    if (!supabase || !session?.user) return;



    const loadDatabaseState = async () => {

      const [pinRes, progRes, annRes, logsRes, bwRes, girthRes, goalsRes, dmRes] =

        await Promise.all([

          supabase.from('gym_settings').select('access_pin').eq('id', 1).single(),

          supabase.from('programs').select('*').order('created_at', { ascending: false }),

          supabase.from('announcements').select('*').order('created_at', { ascending: false }),

          supabase.from('workout_logs').select('*').order('workout_date', { ascending: false }),

          supabase.from('bodyweight_logs').select('*').order('log_date', { ascending: true }),

          supabase.from('girth_measurements').select('*').order('log_date', { ascending: false }),

          supabase.from('member_goals').select('*'),

          supabase.from('direct_messages').select('*').order('created_at', { ascending: false })

        ]);



      if (pinRes.data?.access_pin) setGymPin(pinRes.data.access_pin);

      if (progRes.data && progRes.data.length > 0) {

        setPrograms(

          progRes.data.map((p) => ({

            id: p.id,

            title: p.title,

            tag: p.tag,

            daysPerWeek: p.days_per_week,

            description: p.description || '',

            days: Array.isArray(p.days) ? p.days : []

          }))

        );

      }

      if (annRes.data) {

        setAnnouncements(

          annRes.data.map((a) => ({

            id: a.id,

            title: a.title,

            body: a.body,

            tag: a.tag,

            pinned: !!a.pinned,

            createdAt: a.created_at

          }))

        );

      }

      if (logsRes.data) {

        setWorkoutHistory(

          logsRes.data.map((l) => ({

            id: l.id,

            date: l.workout_date,

            programTitle: l.program_title,

            dayName: l.day_name,

            summary: l.summary || '',

            exercisesCount: l.exercises_count || 0,

            totalVolume: Number(l.total_volume) || 0,

            prsHit: Number(l.prs_hit) || 0

          }))

        );



        const rebuiltLifts = { ...INITIAL_LIFT_HISTORY };

        [...logsRes.data].reverse().forEach((row) => {

          (row.lift_e1rms || []).forEach((item) => {

            if (!item?.liftName || !item?.e1rm) return;

            const currentList = rebuiltLifts[item.liftName] || [];

            rebuiltLifts[item.liftName] = [

              ...currentList,

              { date: row.workout_date, e1rm: Number(item.e1rm) }

            ];

          });

        });

        setLiftHistory(rebuiltLifts);

      }

      if (bwRes.data && bwRes.data.length > 0) {

        setBodyweightLogs(

          bwRes.data.map((b) => ({

            date: b.log_date,

            weight: Number(b.weight_kg)

          }))

        );

      }

      if (girthRes.data && girthRes.data.length > 0) {

        setMeasurements(

          girthRes.data.map((g) => ({

            date: g.log_date,

            chest: Number(g.chest) || 0,

            waist: Number(g.waist) || 0,

            hips: Number(g.hips) || 0,

            leftArm: Number(g.left_arm) || 0,

            rightArm: Number(g.right_arm) || 0,

            leftThigh: Number(g.left_thigh) || 0,

            rightThigh: Number(g.right_thigh) || 0

          }))

        );

      }

      if (goalsRes.data && goalsRes.data.length > 0) {

        const mappedGoals = goalsRes.data.map((g) => ({

          name: g.name,

          primaryGoal: g.primary_goal,

          sessionsPerWeek: g.sessions_per_week,

          note: g.note || ''

        }));

        setMemberGoalsList(mappedGoals);

        const mine = goalsRes.data.find((g) => g.user_id === session.user.id);

        if (mine) {

          setMemberProfile({

            name: mine.name,

            primaryGoal: mine.primary_goal,

            sessionsPerWeek: mine.sessions_per_week,

            note: mine.note || ''

          });

        }

      }

      if (dmRes.data) {

        setDirectMessages(

          dmRes.data.map((m) => ({

            id: m.id,

            senderName: m.sender_name,

            senderGoal: m.sender_goal,

            text: m.message_text,

            timeLabel: new Date(m.created_at).toLocaleDateString('en-GB', {

              day: '2-digit',

              month: 'short'

            }),

            coachReply: m.coach_reply || ''

          }))

        );

      }

    };



    loadDatabaseState();

  }, [session]);



  useEffect(() => {

    if (!restRunning) return;

    const timer = setInterval(() => {

      setRestSeconds((prev) => {

        if (prev <= 1) {

          setRestRunning(false);

          return 0;

        }

        return prev - 1;

      });

    }, 1000);

    return () => clearInterval(timer);

  }, [restRunning]);



  const isAuthenticatedCoach =

    !supabase ||

    (session?.user?.email && COACH_EMAIL && session.user.email.toLowerCase() === COACH_EMAIL);



  const handleAuthSubmit = async (e) => {

    e.preventDefault();

    if (!supabase) return;



    if (authMode === 'signup') {

      const { data: pinRow } = await supabase

        .from('gym_settings')

        .select('access_pin')

        .eq('id', 1)

        .single();

      const activePin = pinRow?.access_pin || gymPin;

      if (signupPinInput.trim() !== String(activePin).trim()) {

        showToast('Incorrect Gym Floor PIN. Check the club noticeboard.', 'error');

        return;

      }

      const { error } = await supabase.auth.signUp({

        email: authEmail.trim(),

        password: authPassword,

        options: { data: { full_name: authName.trim() } }

      });

      if (error) {

        showToast(error.message, 'error');

      } else {

        showToast('Account created — welcome to Port Talbot Barbell Club!', 'success');

      }

    } else {

      const { error } = await supabase.auth.signInWithPassword({

        email: authEmail.trim(),

        password: authPassword

      });

      if (error) {

        showToast(error.message, 'error');

      }

    }

  };



  const handleStartWorkout = (prog, day) => {

    const triggerRest = (sec) => {

      setRestSeconds(sec || 120);

      setRestRunning(true);

    };

    setActiveSession({

      programTitle: prog.title,

      dayName: day.name,

      exercises: day.exercises.map((ex, idx) => ({

        id: `${ex.id}-${idx}`,

        name: ex.name,

        targetReps: ex.reps,

        targetRpe: ex.targetRpe,

        restSec: ex.restSec || 120,

        notes: ex.notes,

        onTriggerRest: triggerRest,

        sets: Array.from({ length: ex.sets }, (_, sIdx) => ({

          setNum: sIdx + 1,

          weight: '',

          reps: ex.reps.split('-')[0] || '5',

          completed: false

        }))

      }))

    });

    setActiveTab('workout');

  };



  const handleCompleteWorkout = async () => {

    if (!activeSession) return;

    const todayDate = new Date().toISOString().split('T')[0];

    let totalVolume = 0;

    let prsHit = 0;

    const parts = [];

    const sessionLiftE1rms = [];

    const nextLifts = { ...liftHistory };



    activeSession.exercises.forEach((ex) => {

      let bestE1rm = 0;

      let bestLabel = '';

      ex.sets.forEach((s) => {

        const w = parseFloat(s.weight) || 0;

        const r = parseInt(s.reps, 10) || 0;

        if (s.completed && w > 0 && r > 0) {

          totalVolume += w * r;

          const e1rm = calculateE1RM(w, r);

          if (e1rm > bestE1rm) {

            bestE1rm = e1rm;

            bestLabel = `${w} kg × ${r}`;

          }

        }

      });

      if (bestE1rm > 0) {

        parts.push(`${ex.name} ${bestLabel}`);

        sessionLiftE1rms.push({ liftName: ex.name, e1rm: bestE1rm });

        const prevSeries = nextLifts[ex.name] || [];

        const prevBest = prevSeries.reduce((m, pt) => Math.max(m, pt.e1rm), 0);

        if (bestE1rm > prevBest) prsHit += 1;

        nextLifts[ex.name] = [...prevSeries, { date: todayDate, e1rm: bestE1rm }];

      }

    });



    const newLog = {

      id: `wh-${Date.now()}`,

      date: todayDate,

      programTitle: activeSession.programTitle,

      dayName: activeSession.dayName,

      summary: parts.length ? parts.join(', ') : 'Completed session',

      exercisesCount: activeSession.exercises.length,

      totalVolume: Math.round(totalVolume),

      prsHit

    };



    if (supabase && session?.user) {

      const { data: inserted } = await supabase

        .from('workout_logs')

        .insert({

          user_id: session.user.id,

          workout_date: todayDate,

          program_title: activeSession.programTitle,

          day_name: activeSession.dayName,

          summary: newLog.summary,

          exercises_count: newLog.exercisesCount,

          total_volume: newLog.totalVolume,

          prs_hit: newLog.prsHit,

          lift_e1rms: sessionLiftE1rms

        })

        .select()

        .single();

      if (inserted?.id) newLog.id = inserted.id;

    }



    setLiftHistory(nextLifts);

    setWorkoutHistory((prev) => [newLog, ...prev]);

    setActiveSession(null);

    setRestRunning(false);

    setActiveTab('progress');

    showToast('Workout session saved!', 'success');

  };



  const handleSaveBodyweight = async (nextLogs) => {

    setBodyweightLogs(nextLogs);

    if (supabase && session?.user && nextLogs.length > 0) {

      const latest = nextLogs[nextLogs.length - 1];

      await supabase.from('bodyweight_logs').upsert(

        {

          user_id: session.user.id,

          log_date: latest.date,

          weight_kg: latest.weight

        },

        { onConflict: 'user_id,log_date' }

      );

    }

  };



  const handleSaveMeasurements = async (nextMeasurements) => {

    setMeasurements(nextMeasurements);

    if (supabase && session?.user && nextMeasurements.length > 0) {

      const latest = nextMeasurements[0];

      await supabase.from('girth_measurements').insert({

        user_id: session.user.id,

        log_date: latest.date,

        chest: latest.chest,

        waist: latest.waist,

        hips: latest.hips,

        left_arm: latest.leftArm,

        right_arm: latest.rightArm,

        left_thigh: latest.leftThigh,

        right_thigh: latest.rightThigh

      });

    }

  };



  const handleSaveMemberProfile = async (nextProfile) => {

    setMemberProfile(nextProfile);

    setMemberGoalsList((prev) => [

      nextProfile,

      ...prev.filter((x) => x.name.toLowerCase() !== nextProfile.name.toLowerCase())

    ]);

    if (supabase && session?.user) {

      await supabase.from('member_goals').upsert(

        {

          user_id: session.user.id,

          name: nextProfile.name,

          primary_goal: nextProfile.primaryGoal,

          sessions_per_week: nextProfile.sessionsPerWeek,

          note: nextProfile.note

        },

        { onConflict: 'user_id' }

      );

    }

  };



  const handleSendDirectMessage = async ({ senderName, senderGoal, text }) => {

    const entry = {

      id: `dm-${Date.now()}`,

      senderName,

      senderGoal,

      text,

      timeLabel: 'Just now',

      coachReply: ''

    };

    if (supabase && session?.user) {

      const { data: inserted } = await supabase

        .from('direct_messages')

        .insert({

          user_id: session.user.id,

          sender_name: senderName,

          sender_goal: senderGoal,

          message_text: text,

          coach_reply: ''

        })

        .select()

        .single();

      if (inserted?.id) entry.id = inserted.id;

    }

    setDirectMessages((prev) => [entry, ...prev]);

  };



  const handleCoachReplyMessage = async (msgId, replyText) => {

    setDirectMessages((prev) =>

      prev.map((m) => (m.id === msgId ? { ...m, coachReply: replyText } : m))

    );

    if (supabase) {

      await supabase.from('direct_messages').update({ coach_reply: replyText }).eq('id', msgId);

    }

  };



  const handleUpdateGymPin = async (nextPin) => {

    setGymPin(nextPin);

    if (supabase) {

      await supabase.from('gym_settings').update({ access_pin: nextPin }).eq('id', 1);

    }

  };



  const handlePublishProgram = async (newProg) => {

    if (supabase) {

      const { data: inserted } = await supabase

        .from('programs')

        .insert({

          title: newProg.title,

          tag: newProg.tag,

          days_per_week: newProg.daysPerWeek,

          description: newProg.description,

          days: newProg.days

        })

        .select()

        .single();

      if (inserted?.id) newProg.id = inserted.id;

    }

    setPrograms((prev) => [newProg, ...prev]);

  };



  const handlePublishNotice = async (created) => {

    if (supabase) {

      const { data: inserted } = await supabase

        .from('announcements')

        .insert({

          title: created.title,

          body: created.body,

          tag: created.tag,

          pinned: created.pinned

        })

        .select()

        .single();

      if (inserted?.id) created.id = inserted.id;

    }

    setAnnouncements((prev) => [created, ...prev]);

  };



  const handleDeleteNotice = async (id) => {

    setAnnouncements((prev) => prev.filter((item) => item.id !== id));

    if (supabase) {

      await supabase.from('announcements').delete().eq('id', id);

    }

  };



  const handleResetDemoData = () => {

    setPrograms(INITIAL_PROGRAMS);

    setWorkoutHistory(INITIAL_WORKOUT_HISTORY);

    setLiftHistory(INITIAL_LIFT_HISTORY);

    setBodyweightLogs(INITIAL_BODYWEIGHT_LOGS);

    setMeasurements(INITIAL_MEASUREMENTS);

    setAnnouncements(INITIAL_ANNOUNCEMENTS);

    setMemberProfile(INITIAL_MEMBER_GOALS[0]);

    setMemberGoalsList(INITIAL_MEMBER_GOALS);

    setDirectMessages(INITIAL_DIRECT_MESSAGES);

    setGymPin('1997');

    setActiveSession(null);

    setRestRunning(false);

    showToast('Demo data reset!', 'info');

  };



  if (supabase && !authReady) {

    return (

      <div className="min-h-screen bg-[#0c0e12] text-zinc-100 flex items-center justify-center max-w-md mx-auto">

        <Dumbbell className="w-7 h-7 text-amber-400 animate-pulse" />

      </div>

    );

  }



  if (supabase && !session) {

    return (

      <div className="min-h-screen bg-[#0c0e12] text-zinc-100 flex flex-col justify-center px-5 max-w-md mx-auto border-x border-zinc-800/80">

        <div className="flex items-center gap-3 mb-6">

          <PortTalbotLogoBadge />

          <div>

            <h1 className="font-black text-base text-white">PORT TALBOT BARBELL CLUB</h1>

            <p className="text-xs text-zinc-400">Member Training & Progress Portal</p>

          </div>

        </div>

        <form onSubmit={handleAuthSubmit} className="bg-[#181b21] border border-zinc-800 rounded-2xl p-5 space-y-3">

          <div className="grid grid-cols-2 bg-[#111318] p-1 rounded-xl border border-zinc-800">

            <button

              type="button"

              onClick={() => setAuthMode('login')}

              className={`py-2 rounded-lg text-xs font-black ${authMode === 'login' ? 'bg-amber-500 text-black' : 'text-zinc-400'}`}

            >

              Sign In

            </button>

            <button

              type="button"

              onClick={() => setAuthMode('signup')}

              className={`py-2 rounded-lg text-xs font-black ${authMode === 'signup' ? 'bg-amber-500 text-black' : 'text-zinc-400'}`}

            >

              Join with PIN

            </button>

          </div>

          {authMode === 'signup' && (

            <>

              <input

                type="text"

                required

                placeholder="Your Name"

                value={authName}

                onChange={(e) => setAuthName(e.target.value)}

                className="w-full bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-xs font-bold text-white"

              />

              <input

                type="text"

                required

                placeholder="Gym Floor PIN"

                value={signupPinInput}

                onChange={(e) => setSignupPinInput(e.target.value)}

                className="w-full bg-[#111318] border border-amber-500/40 rounded-xl px-3 py-2 text-xs font-mono font-bold text-white"

              />

            </>

          )}

          <input

            type="email"

            required

            placeholder="Email"

            value={authEmail}

            onChange={(e) => setAuthEmail(e.target.value)}

            className="w-full bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-xs font-bold text-white"

          />

          <input

            type="password"

            required

            minLength={6}

            placeholder="Password (min 6 chars)"

            value={authPassword}

            onChange={(e) => setAuthPassword(e.target.value)}

            className="w-full bg-[#111318] border border-zinc-700 rounded-xl px-3 py-2 text-xs font-bold text-white"

          />

          <button type="submit" className="w-full py-2.5 rounded-xl bg-amber-500 text-black font-black text-xs uppercase">

            {authMode === 'login' ? 'Open Training App' : 'Create Free Account'}

          </button>

        </form>

      </div>

    );

  }



  return (

    <div className="min-h-screen bg-[#0c0e12] text-zinc-100 flex flex-col max-w-md mx-auto border-x border-zinc-800/80 shadow-2xl relative">

      <header className="sticky top-0 z-30 bg-[#0c0e12]/95 backdrop-blur-md border-b border-zinc-800 px-4 py-3 flex items-center justify-between gap-2">

        <div className="flex items-center gap-2.5 min-w-0">

          <PortTalbotLogoBadge />

          <div className="min-w-0">

            <h1 className="font-black text-xs sm:text-sm text-white truncate">PORT TALBOT BARBELL CLUB</h1>

            <span className="text-[11px] text-zinc-400 block truncate">

              {isCoachView ? 'Coach Admin Mode' : 'Member Training Hub'}

            </span>

          </div>

        </div>

        <div className="flex items-center gap-1.5 shrink-0">

          {isAuthenticatedCoach && (

            <button

              type="button"

              onClick={() => setIsCoachView((v) => !v)}

              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${

                isCoachView

                  ? 'bg-red-500/15 border-red-500/50 text-red-300'

                  : 'bg-zinc-900 border-zinc-700 text-zinc-200'

              }`}

            >

              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />

              {isCoachView ? 'Member View' : 'Coach'}

            </button>

          )}

          {supabase && session && (

            <button

              type="button"

              onClick={async () => {

                await supabase.auth.signOut();

                setIsCoachView(false);

              }}

              className="p-2 rounded-full bg-zinc-900 border border-zinc-700 text-zinc-400 hover:text-white"

            >

              <LogOut className="w-3.5 h-3.5" />

            </button>

          )}

        </div>

      </header>



      {toast && (

        <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-xl border border-amber-500/40 bg-zinc-900 text-amber-200 text-xs font-bold flex items-center justify-between">

          <span className="flex items-center gap-2">

            <CheckCircle2 className="w-4 h-4 shrink-0" />

            {toast.message}

          </span>

          <button type="button" onClick={() => setToast(null)}>

            <X className="w-3.5 h-3.5" />

          </button>

        </div>

      )}



      <main className="flex-1 overflow-y-auto px-4 pt-4 pb-28">

        {isCoachView && isAuthenticatedCoach ? (

          <AdminTab

            programs={programs}

            onPublishProgram={handlePublishProgram}

            announcements={announcements}

            onPublishNotice={handlePublishNotice}

            onDeleteNotice={handleDeleteNotice}

            setHasUnreadNotices={setHasUnreadNotices}

            memberGoalsList={memberGoalsList}

            directMessages={directMessages}

            onCoachReplyMessage={handleCoachReplyMessage}

            gymPin={gymPin}

            setGymPin={handleUpdateGymPin}

            onResetDemoData={handleResetDemoData}

            showToast={showToast}

          />

        ) : (

          <>

            {activeTab === 'programs' && <ProgramsTab programs={programs} onStartWorkout={handleStartWorkout} />}

            {activeTab === 'workout' && (

              <WorkoutTab

                activeSession={activeSession}

                setActiveSession={setActiveSession}

                onCompleteWorkout={handleCompleteWorkout}

                onCancelWorkout={() => {

                  setActiveSession(null);

                  setRestRunning(false);

                }}

                onGoToPrograms={() => setActiveTab('programs')}

              />

            )}

            {activeTab === 'progress' && <ProgressTab liftHistory={liftHistory} workoutHistory={workoutHistory} />}

            {activeTab === 'metrics' && (

              <MetricsTab

                bodyweightLogs={bodyweightLogs}

                onSaveBodyweight={handleSaveBodyweight}

                measurements={measurements}

                onSaveMeasurements={handleSaveMeasurements}

                memberProfile={memberProfile}

                onSaveMemberProfile={handleSaveMemberProfile}

                directMessages={directMessages}

                onSendDirectMessage={handleSendDirectMessage}

                showToast={showToast}

              />

            )}

            {activeTab === 'notices' && (

              <NoticesTab

                announcements={announcements}

                isCoach={isAuthenticatedCoach}

                onDeleteAnnouncement={handleDeleteNotice}

              />

            )}

          </>

        )}

      </main>



      {restRunning && !isCoachView && (

        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[416px] z-30 bg-[#181b21] border border-amber-500/50 rounded-2xl px-4 py-2.5 flex items-center justify-between">

          <div className="flex items-center gap-2">

            <Clock className="w-4 h-4 text-amber-400 animate-pulse" />

            <span className="font-mono font-black text-base text-amber-400">{formatRestTimer(restSeconds)}</span>

          </div>

          <div className="flex items-center gap-1.5">

            <button

              type="button"

              onClick={() => setRestSeconds((s) => s + 30)}

              className="px-2.5 py-1 rounded-lg bg-zinc-800 text-xs font-bold text-zinc-200"

            >

              +30s

            </button>

            <button

              type="button"

              onClick={() => setRestRunning(false)}

              className="px-2.5 py-1 rounded-lg bg-amber-500 text-black text-xs font-black"

            >

              Skip

            </button>

          </div>

        </div>

      )}



      {!isCoachView && (

        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-[#0c0e12]/95 backdrop-blur-md border-t border-zinc-800 px-1.5 py-2 grid grid-cols-5">

          {[

            { id: 'programs', label: 'Programs', icon: Dumbbell },

            { id: 'workout', label: 'Log', icon: Play, hasDot: !!activeSession },

            { id: 'progress', label: '1RM', icon: TrendingUp },

            { id: 'metrics', label: 'Metrics', icon: Scale },

            { id: 'notices', label: 'Notices', icon: Bell, hasDot: hasUnreadNotices }

          ].map((item) => {

            const Icon = item.icon;

            const active = activeTab === item.id;

            return (

              <button

                key={item.id}

                type="button"

                onClick={() => {

                  setActiveTab(item.id);

                  if (item.id === 'notices') setHasUnreadNotices(false);

                }}

                className={`relative flex flex-col items-center justify-center py-1 gap-1 rounded-xl ${

                  active ? 'text-amber-400' : 'text-zinc-500'

                }`}

              >

                <Icon className="w-5 h-5" />

                <span className="text-[10px] font-bold">{item.label}</span>

                {item.hasDot && <span className="absolute top-1 right-4 w-2 h-2 rounded-full bg-amber-400 animate-ping" />}

              </button>

            );

          })}

        </nav>

      )}

    </div>

  );

}
