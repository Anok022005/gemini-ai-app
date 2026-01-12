
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { DailyLog, LoggedItem, FoodItem, AppHistory, UserSettings, ConsistencyStatus, MealType } from './types';
import { FOOD_DATABASE } from './constants';
import { loadHistory, saveHistory, loadSettings, saveSettings } from './services/storageService';
import { getAIFoodEstimation } from './services/geminiService';
import { PlusIcon, WaterIcon } from './components/Icons';

// --- Professional UI Components ---

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/60 rounded-3xl p-6 premium-shadow ${className}`}>
    {children}
  </div>
);

const MacroBar = ({ label, current, total, color }: { label: string; current: number; total: number; color: string }) => {
  const percentage = Math.min(Math.round((current / total) * 100), 100);
  return (
    <div className="flex-1 space-y-1.5">
      <div className="flex justify-between items-end">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
        <span className="text-[10px] font-bold dark:text-slate-200">{Math.round(current)}g</span>
      </div>
      <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-1000 ease-out ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

const CalorieRing = ({ current, total }: { current: number; total: number }) => {
  const percentage = Math.min(Math.round((current / total) * 100), 100);
  const isOver = current > total;
  
  return (
    <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
      <svg className="w-full h-full transform -rotate-90">
        <circle
          cx="96"
          cy="96"
          r="88"
          stroke="currentColor"
          strokeWidth="12"
          fill="transparent"
          className="text-slate-100 dark:text-slate-800/50"
        />
        <circle
          cx="96"
          cy="96"
          r="88"
          stroke="currentColor"
          strokeWidth="12"
          fill="transparent"
          strokeDasharray={552.92}
          strokeDashoffset={552.92 - (552.92 * percentage) / 100}
          strokeLinecap="round"
          className={`transition-all duration-1000 ease-out ${isOver ? 'text-rose-500' : 'text-primary'}`}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-4xl font-extrabold tracking-tighter text-slate-900 dark:text-white">{current}</span>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Kcal Eaten</span>
      </div>
    </div>
  );
};

const WaterSection = ({ intake, goal, onUpdate }: { intake: number; goal: number; onUpdate: (val: number) => void }) => {
  const percentage = Math.min(Math.round((intake / goal) * 100), 100);
  return (
    <Card className="flex items-center gap-6">
      <div className="relative w-16 h-16 flex items-center justify-center bg-blue-50 dark:bg-blue-500/10 rounded-2xl text-blue-500">
        <WaterIcon className="w-8 h-8" />
      </div>
      <div className="flex-1 space-y-2">
        <div className="flex justify-between items-end">
          <h4 className="text-sm font-bold tracking-tight">Hydration</h4>
          <span className="text-xs font-bold text-slate-400">{intake} / {goal} ml</span>
        </div>
        <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-blue-500 transition-all duration-700" style={{ width: `${percentage}%` }} />
        </div>
        <div className="flex gap-2 pt-1">
          <button onClick={() => onUpdate(250)} className="text-[10px] font-extrabold uppercase px-3 py-1 bg-blue-500 text-white rounded-lg active:scale-95 transition-all">+250ml</button>
          <button onClick={() => onUpdate(500)} className="text-[10px] font-extrabold uppercase px-3 py-1 bg-blue-500 text-white rounded-lg active:scale-95 transition-all">+500ml</button>
          <button onClick={() => onUpdate(-intake)} className="text-[10px] font-extrabold uppercase px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-lg active:scale-95 transition-all">Clear</button>
        </div>
      </div>
    </Card>
  );
};

const CalendarView = ({ history, target }: { history: AppHistory, target: number }) => {
  const [viewDate, setViewDate] = useState(new Date());
  
  const days = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const arr = [];
    for (let i = 0; i < firstDay; i++) arr.push(null);
    for (let i = 1; i <= daysInMonth; i++) arr.push(new Date(year, month, i));
    return arr;
  }, [viewDate]);

  const getStatus = (date: Date) => {
    const key = date.toISOString().split('T')[0];
    const log = history[key];
    if (!log || log.items.length === 0) return 'empty';
    
    const total = log.items.reduce((sum, i) => sum + i.totalCalories, 0);
    const diff = total - log.target;
    const threshold = log.target * 0.1; // 10% threshold

    if (Math.abs(diff) <= threshold) return ConsistencyStatus.WITHIN;
    return diff > 0 ? ConsistencyStatus.EXCESS : ConsistencyStatus.DEFICIT;
  };

  return (
    <Card className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-extrabold tracking-tight">
          {viewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
        </h2>
        <div className="flex gap-2">
          <button onClick={() => setViewDate(new Date(viewDate.setMonth(viewDate.getMonth() - 1)))} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all">←</button>
          <button onClick={() => setViewDate(new Date(viewDate.setMonth(viewDate.getMonth() + 1)))} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all">→</button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
          <div key={d} className="text-center text-[10px] font-bold text-slate-400 uppercase py-2">{d}</div>
        ))}
        {days.map((date, idx) => {
          if (!date) return <div key={`empty-${idx}`} />;
          const status = getStatus(date);
          const colorClass = 
            status === ConsistencyStatus.WITHIN ? 'bg-emerald-500 text-white' :
            status === ConsistencyStatus.EXCESS ? 'bg-rose-500 text-white' :
            status === ConsistencyStatus.DEFICIT ? 'bg-amber-400 text-white' :
            'bg-slate-50 dark:bg-slate-800 text-slate-400';

          return (
            <div 
              key={date.toISOString()} 
              className={`aspect-square rounded-xl flex items-center justify-center text-[11px] font-bold transition-all ${colorClass}`}
            >
              {date.getDate()}
            </div>
          );
        })}
      </div>

      <div className="pt-4 border-t dark:border-slate-800 flex flex-wrap gap-4 justify-center">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Within Goal</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-rose-500" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Excess</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-amber-400" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Deficit</span>
        </div>
      </div>
    </Card>
  );
};

const FoodSearchModal = ({ isOpen, onClose, onAdd }: { isOpen: boolean; onClose: () => void; onAdd: (item: LoggedItem) => void }) => {
  const [query, setQuery] = useState('');
  const [quantity, setQuantity] = useState<number>(1);
  const [gramWeight, setGramWeight] = useState<number>(100);
  const [selectedItem, setSelectedItem] = useState<FoodItem | null>(null);
  const [isSearchingAI, setIsSearchingAI] = useState(false);
  const [mode, setMode] = useState<'unit' | 'grams'>('unit');
  const [mealType, setMealType] = useState<MealType>('breakfast');

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedItem(null);
      setQuantity(1);
      setGramWeight(100);
      setMode('unit');
      const hour = new Date().getHours();
      if (hour < 11) setMealType('breakfast');
      else if (hour < 16) setMealType('lunch');
      else if (hour < 21) setMealType('dinner');
      else setMealType('snack');
    }
  }, [isOpen]);

  const filteredResults = useMemo(() => {
    if (!query) return [];
    return FOOD_DATABASE.filter(f => f.name.toLowerCase().includes(query.toLowerCase()));
  }, [query]);

  const handleSearchAI = async () => {
    if (!query) return;
    setIsSearchingAI(true);
    const result = await getAIFoodEstimation(query);
    if (result) setSelectedItem(result);
    setIsSearchingAI(false);
  };

  const totals = useMemo(() => {
    if (!selectedItem) return { kcal: 0, p: 0, c: 0, f: 0 };
    const q = mode === 'unit' ? (quantity || 0) : (gramWeight || 0) / 100;
    const baseKcal = mode === 'unit' ? selectedItem.calories : (selectedItem.caloriesPer100g || 0);
    const baseP = mode === 'unit' ? selectedItem.protein : (selectedItem.proteinPer100g || 0);
    const baseC = mode === 'unit' ? selectedItem.carbs : (selectedItem.carbsPer100g || 0);
    const baseF = mode === 'unit' ? selectedItem.fats : (selectedItem.fatsPer100g || 0);
    
    return {
      kcal: Math.round(baseKcal * (mode === 'unit' ? q : 1)),
      p: Number((baseP * (mode === 'unit' ? q : 1)).toFixed(1)),
      c: Number((baseC * (mode === 'unit' ? q : 1)).toFixed(1)),
      f: Number((baseF * (mode === 'unit' ? q : 1)).toFixed(1)),
    };
  }, [selectedItem, mode, quantity, gramWeight]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-slate-900 w-full max-w-lg rounded-t-[2.5rem] sm:rounded-[2.5rem] premium-shadow overflow-hidden max-h-[90vh] flex flex-col animate-in slide-in-from-bottom-10">
        <div className="p-6 border-b dark:border-slate-800/50 flex justify-between items-center">
          <h2 className="text-lg font-bold tracking-tight">Add Food</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors font-bold text-slate-400">✕</button>
        </div>
        
        <div className="p-6 overflow-y-auto hide-scrollbar space-y-6 flex-1">
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl">
            {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map(t => (
              <button
                key={t}
                onClick={() => setMealType(t)}
                className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all ${mealType === t ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400'}`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="relative">
            <input
              type="text"
              className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-none focus:ring-2 focus:ring-primary/20 outline-none transition-all text-base placeholder-slate-400"
              placeholder="Search or describe food..."
              value={query}
              onChange={(e) => {
                  setQuery(e.target.value);
                  if (selectedItem) setSelectedItem(null);
              }}
            />
          </div>

          {!selectedItem ? (
            <div className="space-y-2">
              {filteredResults.map(food => (
                <button
                  key={food.id}
                  className="w-full p-4 flex justify-between items-center bg-slate-50 dark:bg-slate-800/30 rounded-2xl hover:bg-primary/5 transition-all text-left border border-transparent hover:border-primary/20"
                  onClick={() => setSelectedItem(food)}
                >
                  <div>
                    <div className="font-bold text-slate-800 dark:text-slate-100">{food.name}</div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">{food.category}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-primary font-extrabold">{food.calories} <span className="text-[10px] font-bold text-slate-400 uppercase">kcal</span></div>
                  </div>
                </button>
              ))}
              {query && filteredResults.length === 0 && (
                <div className="py-12 text-center space-y-4">
                  <p className="text-slate-400 text-sm font-medium">Not found in local database</p>
                  <button 
                    onClick={handleSearchAI}
                    disabled={isSearchingAI}
                    className="w-full py-4 bg-primary text-slate-900 font-extrabold rounded-2xl hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                  >
                    {isSearchingAI ? 'Scanning using AI...' : 'Ask AI to Estimate'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">{selectedItem.name}</h3>
                <div className="flex justify-center gap-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  <span>P: {mode === 'unit' ? selectedItem.protein : selectedItem.proteinPer100g}g</span>
                  <span>C: {mode === 'unit' ? selectedItem.carbs : selectedItem.carbsPer100g}g</span>
                  <span>F: {mode === 'unit' ? selectedItem.fats : selectedItem.fatsPer100g}g</span>
                </div>
              </div>

              <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl">
                <button 
                  onClick={() => setMode('unit')}
                  className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all ${mode === 'unit' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400'}`}
                >
                  By {selectedItem.unit}
                </button>
                <button 
                  onClick={() => setMode('grams')}
                  className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all ${mode === 'grams' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400'}`}
                >
                  By Grams
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-400">
                    {mode === 'unit' ? `Quantity` : 'Weight in Grams'}
                  </span>
                  <input 
                    type="number" 
                    className="text-right w-24 bg-transparent text-3xl font-extrabold text-primary outline-none" 
                    value={mode === 'unit' ? quantity : gramWeight}
                    onChange={(e) => mode === 'unit' ? setQuantity(Number(e.target.value)) : setGramWeight(Number(e.target.value))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => mode === 'unit' ? setQuantity(q => Math.max(0, q - 0.5)) : setGramWeight(w => Math.max(0, w - 50))} className="py-4 bg-slate-100 dark:bg-slate-800/50 text-slate-500 rounded-2xl font-bold transition-all active:scale-95">-</button>
                  <button onClick={() => mode === 'unit' ? setQuantity(q => q + 0.5) : setGramWeight(w => w + 50)} className="py-4 bg-slate-100 dark:bg-slate-800/50 text-slate-500 rounded-2xl font-bold transition-all active:scale-95">+</button>
                </div>
              </div>

              <button 
                className="w-full bg-primary text-slate-900 py-5 font-extrabold text-base rounded-3xl shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                onClick={() => {
                  onAdd({
                    ...selectedItem,
                    timestamp: Date.now(),
                    quantity: mode === 'unit' ? quantity : gramWeight,
                    totalCalories: totals.kcal,
                    totalProtein: totals.p,
                    totalCarbs: totals.c,
                    totalFats: totals.f,
                    loggedAsGrams: mode === 'grams',
                    mealType: mealType
                  });
                  onClose();
                }}
              >
                Add {totals.kcal} Kcal Entry
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Main Application ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'today' | 'history' | 'settings'>('today');
  const [history, setHistory] = useState<AppHistory>(loadHistory());
  const [settings, setSettings] = useState<UserSettings>(loadSettings());
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const todayStr = new Date().toISOString().split('T')[0];
  const currentDayLog = useMemo(() => {
    return history[todayStr] || { date: todayStr, target: settings.dailyTarget, items: [], waterIntake: 0 };
  }, [history, todayStr, settings.dailyTarget]);

  const dailyStats = useMemo(() => {
    return currentDayLog.items.reduce((acc, item) => ({
      kcal: acc.kcal + item.totalCalories,
      p: acc.p + (item.totalProtein || 0),
      c: acc.c + (item.totalCarbs || 0),
      f: acc.f + (item.totalFats || 0)
    }), { kcal: 0, p: 0, c: 0, f: 0 });
  }, [currentDayLog.items]);

  const groupedItems = useMemo(() => {
    const groups: Record<MealType, LoggedItem[]> = { breakfast: [], lunch: [], dinner: [], snack: [] };
    currentDayLog.items.forEach(item => groups[item.mealType || 'snack'].push(item));
    return groups;
  }, [currentDayLog.items]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings.theme]);

  const handleAddFood = useCallback((loggedItem: LoggedItem) => {
    setHistory(prev => {
      const day = prev[todayStr] || { date: todayStr, target: settings.dailyTarget, items: [], waterIntake: 0 };
      const updatedHistory = { ...prev, [todayStr]: { ...day, items: [loggedItem, ...day.items] } };
      saveHistory(updatedHistory);
      return updatedHistory;
    });
  }, [todayStr, settings.dailyTarget]);

  const handleUpdateWater = (amount: number) => {
    setHistory(prev => {
      const day = prev[todayStr] || { date: todayStr, target: settings.dailyTarget, items: [], waterIntake: 0 };
      const newIntake = Math.max(0, (day.waterIntake || 0) + amount);
      const updatedHistory = { ...prev, [todayStr]: { ...day, waterIntake: newIntake } };
      saveHistory(updatedHistory);
      return updatedHistory;
    });
  };

  const handleRemoveFood = (timestamp: number) => {
    setHistory(prev => {
      const day = prev[todayStr];
      if (!day) return prev;
      const updatedHistory = { ...prev, [todayStr]: { ...day, items: day.items.filter(item => item.timestamp !== timestamp) } };
      saveHistory(updatedHistory);
      return updatedHistory;
    });
  };

  return (
    <div className="min-h-screen pb-32 max-w-2xl mx-auto transition-colors">
      <header className="glass sticky top-0 z-40 px-6 py-6 border-b border-slate-200 dark:border-slate-800/50 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-primary to-amber-600">NutriTrack Pro</h1>
          <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mt-0.5">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</p>
        </div>
        <button 
          onClick={() => {
              const newTheme = settings.theme === 'light' ? 'dark' : 'light';
              setSettings(s => ({ ...s, theme: newTheme }));
              saveSettings({ ...settings, theme: newTheme });
          }}
          className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl transition-all active:scale-90"
        >
          {settings.theme === 'light' ? '🌙' : '☀️'}
        </button>
      </header>

      <main className="px-6 py-8 space-y-8 animate-in fade-in duration-500">
        
        {activeTab === 'today' && (
          <>
            <section className="space-y-10">
               <CalorieRing current={dailyStats.kcal} total={settings.dailyTarget} />

               <Card className="space-y-6">
                 <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">Macro Progress</h3>
                 <div className="flex gap-6">
                    <MacroBar label="Protein" current={dailyStats.p} total={150} color="bg-primary" />
                    <MacroBar label="Carbs" current={dailyStats.c} total={250} color="bg-secondary" />
                    <MacroBar label="Fats" current={dailyStats.f} total={70} color="bg-accent" />
                 </div>
               </Card>
            </section>

            <WaterSection intake={currentDayLog.waterIntake || 0} goal={settings.waterGoal} onUpdate={handleUpdateWater} />

            <section className="space-y-6">
              {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map(type => {
                  const items = groupedItems[type];
                  const sectionTotal = items.reduce((sum, i) => sum + i.totalCalories, 0);
                  
                  return (
                    <div key={type} className="space-y-3">
                        <div className="flex justify-between items-end px-2">
                            <h3 className="text-xs font-extrabold uppercase tracking-[0.2em] text-slate-400">{type}</h3>
                            <span className="text-xs font-bold dark:text-slate-300">{sectionTotal} kcal</span>
                        </div>
                        
                        {items.length === 0 ? (
                            <div className="p-6 border-2 border-dashed border-slate-100 dark:border-slate-800/50 rounded-3xl text-center">
                                <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">No entries for {type}</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {items.map((item) => (
                                    <div key={item.timestamp} className="group p-5 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/60 rounded-3xl flex items-center justify-between transition-all hover:border-primary/30">
                                        <div className="space-y-1">
                                            <div className="font-bold text-slate-800 dark:text-slate-100 leading-tight">{item.name}</div>
                                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                                                {item.quantity}{item.loggedAsGrams ? 'g' : ` ${item.unit}(s)`} • P:{Math.round(item.totalProtein)} C:{Math.round(item.totalCarbs)} F:{Math.round(item.totalFats)}
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-2">
                                            <div className="font-extrabold text-slate-900 dark:text-white">{item.totalCalories}</div>
                                            <button onClick={() => handleRemoveFood(item.timestamp)} className="text-[10px] text-rose-500 font-bold uppercase tracking-widest transition-all hover:underline">Remove</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                  );
              })}
            </section>
          </>
        )}

        {activeTab === 'history' && (
          <section className="animate-in fade-in slide-in-from-bottom-5">
             <CalendarView history={history} target={settings.dailyTarget} />
          </section>
        )}

        {activeTab === 'settings' && (
          <section className="space-y-6 animate-in fade-in slide-in-from-bottom-5">
            <h2 className="text-2xl font-extrabold tracking-tight px-2">Settings</h2>
            
            <div className="space-y-4">
              <Card className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Daily Calorie Goal</label>
                    <span className="text-lg font-extrabold text-primary">{settings.dailyTarget} kcal</span>
                  </div>
                  <input 
                    type="range" min="1200" max="4000" step="50"
                    className="w-full accent-primary h-1 bg-slate-100 dark:bg-slate-800 rounded-full cursor-pointer" 
                    value={settings.dailyTarget}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      const newSet = { ...settings, dailyTarget: val };
                      setSettings(newSet);
                      saveSettings(newSet);
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Water Goal</label>
                    <span className="text-lg font-extrabold text-blue-500">{settings.waterGoal} ml</span>
                  </div>
                  <input 
                    type="range" min="1000" max="5000" step="250"
                    className="w-full accent-blue-500 h-1 bg-slate-100 dark:bg-slate-800 rounded-full cursor-pointer" 
                    value={settings.waterGoal}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      const newSet = { ...settings, waterGoal: val };
                      setSettings(newSet);
                      saveSettings(newSet);
                    }}
                  />
                </div>
              </Card>

              <Card className="space-y-4">
                 <button 
                  onClick={() => {
                    if (confirm('Permanently erase all local health data?')) {
                      localStorage.clear();
                      window.location.reload();
                    }
                  }}
                  className="w-full text-rose-500 text-[10px] font-extrabold uppercase tracking-widest py-4 border border-rose-500/10 rounded-2xl hover:bg-rose-50 dark:hover:bg-rose-500/5 transition-all"
                >
                  Factory Reset Local Database
                </button>
              </Card>
            </div>
          </section>
        )}
      </main>

      {activeTab === 'today' && (
        <button 
          onClick={() => setIsModalOpen(true)}
          className="fixed right-6 bottom-32 w-16 h-16 bg-primary text-slate-900 shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40 rounded-full border-4 border-white dark:border-slate-950"
        >
          <PlusIcon className="w-8 h-8" />
        </button>
      )}

      <nav className="glass fixed bottom-0 left-0 right-0 border-t border-slate-200 dark:border-slate-800/50 px-8 py-6 z-50">
        <div className="max-w-md mx-auto flex justify-between items-center">
          <button onClick={() => setActiveTab('today')} className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'today' ? 'text-primary' : 'text-slate-300'}`}>
            <div className={`w-1 h-1 rounded-full mb-1 ${activeTab === 'today' ? 'bg-primary' : 'bg-transparent'}`} />
            <span className="text-[10px] font-extrabold uppercase tracking-[0.2em]">Dashboard</span>
          </button>
          <button onClick={() => setActiveTab('history')} className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'history' ? 'text-primary' : 'text-slate-300'}`}>
            <div className={`w-1 h-1 rounded-full mb-1 ${activeTab === 'history' ? 'bg-primary' : 'bg-transparent'}`} />
            <span className="text-[10px] font-extrabold uppercase tracking-[0.2em]">History</span>
          </button>
          <button onClick={() => setActiveTab('settings')} className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'settings' ? 'text-primary' : 'text-slate-300'}`}>
            <div className={`w-1 h-1 rounded-full mb-1 ${activeTab === 'settings' ? 'bg-primary' : 'bg-transparent'}`} />
            <span className="text-[10px] font-extrabold uppercase tracking-[0.2em]">Settings</span>
          </button>
        </div>
      </nav>

      <FoodSearchModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onAdd={handleAddFood} 
      />
    </div>
  );
}
