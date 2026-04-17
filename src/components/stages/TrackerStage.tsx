import { useState } from 'react';
import { useStore, ApplicationRecord } from '../../store/useStore';
import { Trash } from 'lucide-react';

const COLS = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];

export function TrackerStage() {
  const { trackerApps, updateAppStatus } = useStore();
  const [view, setView] = useState<'kanban' | 'list'>('kanban');

  const uaeCount = trackerApps.filter(a => a.market === 'UAE').length;
  const deCount = trackerApps.filter(a => a.market === 'Germany').length;
  const rr = trackerApps.length > 0 ? Math.round((trackerApps.filter(a => ['Interview', 'Offer'].includes(a.status)).length / trackerApps.length) * 100) : 0;

  return (
    <div className="max-w-[1200px] mx-auto space-y-6 pb-12 h-full flex flex-col">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-heading font-extrabold text-text mb-1">Application Tracker</h1>
          <p className="text-text2">Monitor your pipeline across markets.</p>
        </div>
        <div className="bg-gray-100 rounded-lg p-1 flex">
          <button onClick={() => setView('kanban')} className={`px-3 py-1 text-sm font-medium rounded-md ${view === 'kanban' ? 'bg-white shadow-sm' : 'text-gray-500'}`}>Kanban</button>
          <button onClick={() => setView('list')} className={`px-3 py-1 text-sm font-medium rounded-md ${view === 'list' ? 'bg-white shadow-sm' : 'text-gray-500'}`}>List</button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="card p-5"><p className="text-[10px] uppercase font-bold text-text3 mb-1">Total Apps</p><p className="font-heading text-3xl font-bold">{trackerApps.length}</p></div>
        <div className="card p-5"><p className="text-[10px] uppercase font-bold text-text3 mb-1">UAE Apps</p><p className="font-heading text-3xl font-bold">{uaeCount}</p></div>
        <div className="card p-5"><p className="text-[10px] uppercase font-bold text-text3 mb-1">DE Apps</p><p className="font-heading text-3xl font-bold">{deCount}</p></div>
        <div className="card p-5"><p className="text-[10px] uppercase font-bold text-text3 mb-1">Response Rate</p><p className="font-heading text-3xl font-bold text-green-dark">{rr}%</p></div>
      </div>

      {view === 'kanban' && (
        <div className="flex-1 min-h-[500px] flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
          {COLS.map(col => (
            <div key={col} className="bg-gray-50 rounded-xl p-3 min-w-[260px] w-[260px] flex flex-col gap-3 border border-gray-200">
              <h3 className="font-bold text-xs uppercase tracking-wider text-text3 flex justify-between">
                {col} <span className="bg-gray-200 text-gray-600 px-1.5 rounded">{trackerApps.filter(a => a.status === col).length}</span>
              </h3>
              {trackerApps.filter(a => a.status === col).map(app => (
                <div key={app.id} className={`card p-4 bg-white cursor-grab hover:-translate-y-1 transition-transform ${col==='Interview' ? 'border-l-4 border-l-green' : ''}`}>
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${app.market==='Germany' ? 'bg-blue/10 text-blue' : 'bg-green/10 text-green-dark'}`}>{app.market}</span>
                    <span className="text-[10px] text-gray-400">{app.date}</span>
                  </div>
                  <h4 className="font-bold text-sm leading-snug">{app.company}</h4>
                  <p className="text-xs text-text2 truncate mb-3">{app.role}</p>
                  <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-50">
                    <span className="text-xs font-bold text-green-dark">{app.score} Match</span>
                    <select value={col} onChange={(e) => updateAppStatus(app.id, e.target.value as any)} className="text-[10px] bg-gray-100 rounded border-none p-1 font-medium">
                      {COLS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {view === 'list' && (
        <div className="card w-full overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-[10px] uppercase font-bold text-text3">
              <tr>
                <th className="px-4 py-3 border-b">Company</th><th className="px-4 py-3 border-b">Role</th><th className="px-4 py-3 border-b">Market</th>
                <th className="px-4 py-3 border-b">Match</th><th className="px-4 py-3 border-b">Date</th><th className="px-4 py-3 border-b text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {trackerApps.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-text3">No applications tracked yet.</td></tr>}
              {trackerApps.map(app => (
                <tr key={app.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{app.company}</td><td className="px-4 py-3 text-text2 truncate max-w-[200px]">{app.role}</td>
                  <td className="px-4 py-3"><span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${app.market==='Germany' ? 'bg-blue/10 text-blue' : 'bg-green/10 text-green-dark'}`}>{app.market}</span></td>
                  <td className="px-4 py-3 font-bold text-green-dark">{app.score}</td><td className="px-4 py-3 text-text3 text-xs">{app.date}</td>
                  <td className="px-4 py-3 text-right">
                    <select value={app.status} onChange={(e) => updateAppStatus(app.id, e.target.value as any)} className="text-xs bg-transparent border border-gray-200 rounded p-1 font-medium bg-white">
                      {COLS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
