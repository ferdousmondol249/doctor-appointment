import React, { useEffect, useMemo, useState, useContext } from "react";
import { AppContext } from "../Context/AppContex.jsx";

const Bar = ({ value, max, label }) => {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="mb-2">
      <div className="flex justify-between text-xs text-gray-600 mb-1">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="h-3 bg-gray-200 rounded">
        <div
          className="h-3 bg-purple-600 rounded"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

const PieLegend = ({ color, label, value }) => (
  <div className="flex items-center text-sm text-gray-700 gap-2">
    <span className="w-3 h-3 rounded" style={{ background: color }} />
    <span>
      {label}: {value}
    </span>
  </div>
);

const AdminCharts = () => {
  const { API } = useContext(AppContext);
  const [monthly, setMonthly] = useState([]);
  const [sentiment, setSentiment] = useState({ positive: 0, negative: 0 });
  const [specAppts, setSpecAppts] = useState([]); // [{speciality, count}]
  const [patients7d, setPatients7d] = useState([]); // [{date, count}]
  const [statusSummary, setStatusSummary] = useState({ pending: 0, completed: 0, cancelled: 0 });
  const [docsBySpec, setDocsBySpec] = useState([]); // [{speciality, count}]
  const [patientsBySpec, setPatientsBySpec] = useState([]); // [{speciality, count}]

  useEffect(() => {
    const load = async () => {
      try {
        const res1 = await fetch(`${API}/admin/appointments-by-month?last_n_months=6`);
        const d1 = await res1.json();
        if (res1.ok && d1?.status_code === 200) setMonthly(d1.data || []);
      } catch (e) {
        console.error('Failed to load monthly appointments', e);
      }
      try {
        const res2 = await fetch(`${API}/admin/feedback-sentiment?days=60`);
        const d2 = await res2.json();
        if (res2.ok && d2?.status_code === 200) setSentiment(d2.data || { positive: 0, negative: 0 });
      } catch (e) {
        console.error('Failed to load feedback sentiment', e);
      }
      try {
        const r3 = await fetch(`${API}/admin/appointments-by-speciality`);
        const d3 = await r3.json();
        if (r3.ok && d3?.status_code === 200) setSpecAppts(d3.data || []);
      } catch (e) { console.error('Failed to load appointments by speciality', e); }
      try {
        const r4 = await fetch(`${API}/admin/patients-last-7-days`);
        const d4 = await r4.json();
        if (r4.ok && d4?.status_code === 200) setPatients7d(d4.data || []);
      } catch (e) { console.error('Failed to load patients last 7 days', e); }
      try {
        const r5 = await fetch(`${API}/admin/appointment-status-summary`);
        const d5 = await r5.json();
        if (r5.ok && d5?.status_code === 200) setStatusSummary(d5.data || { pending: 0, completed: 0, cancelled: 0 });
      } catch (e) { console.error('Failed to load status summary', e); }
      try {
        const r6 = await fetch(`${API}/admin/doctors-by-speciality`);
        const d6 = await r6.json();
        if (r6.ok && d6?.status_code === 200) setDocsBySpec(d6.data || []);
      } catch (e) { console.error('Failed to load doctors by speciality', e); }
      try {
        const r7 = await fetch(`${API}/admin/patients-by-speciality`);
        const d7 = await r7.json();
        if (r7.ok && d7?.status_code === 200) setPatientsBySpec(d7.data || []);
      } catch (e) { console.error('Failed to load patients by speciality', e); }
    };
    load();
  }, [API]);

  const maxVal = useMemo(() => monthly.reduce((m, x) => Math.max(m, x.count || 0), 0), [monthly]);

  const total = sentiment.positive + sentiment.negative;
  const posPct = total ? (sentiment.positive / total) * 100 : 0;
  const negPct = total ? (sentiment.negative / total) * 100 : 0;

  const maxSpecAppt = useMemo(() => specAppts.reduce((m, x) => Math.max(m, x.count || 0), 0), [specAppts]);
  const maxDocsSpec = useMemo(() => docsBySpec.reduce((m, x) => Math.max(m, x.count || 0), 0), [docsBySpec]);
  const maxPatientsSpec = useMemo(() => patientsBySpec.reduce((m, x) => Math.max(m, x.count || 0), 0), [patientsBySpec]);

  const linePoints = useMemo(() => {
    if (!patients7d.length) return '';
    const w = 220, h = 60, pad = 5;
    const xs = patients7d.map((_, i) => pad + (i * (w - pad*2)) / (patients7d.length - 1));
    const maxY = Math.max(1, ...patients7d.map(p => p.count || 0));
    const ys = patients7d.map(p => h - pad - ((p.count || 0) / maxY) * (h - pad*2));
    return xs.map((x, i) => `${x},${ys[i]}`).join(' ');
  }, [patients7d]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
      <div className="bg-white shadow rounded p-4">
        <h3 className="font-semibold mb-3">Appointments (last 6 months)</h3>
        {monthly.length ? (
          <div>
            {monthly.map((m) => (
              <Bar key={`${m.year}-${m.month}`} value={m.count} max={maxVal} label={`${m.year}-${String(m.month).padStart(2, '0')}`} />
            ))}
          </div>
        ) : (
          <div className="text-gray-500 text-sm">No data</div>
        )}
      </div>

      <div className="bg-white shadow rounded p-4">
        <h3 className="font-semibold mb-3">Feedback Sentiment (last 60 days)</h3>
        {total ? (
          <div>
            <div className="flex h-6 w-full overflow-hidden rounded mb-3">
              <div className="bg-green-500" style={{ width: `${posPct}%` }} />
              <div className="bg-red-500" style={{ width: `${negPct}%` }} />
            </div>
            <div className="flex gap-4">
              <PieLegend color="#22c55e" label="Positive" value={sentiment.positive} />
              <PieLegend color="#ef4444" label="Negative" value={sentiment.negative} />
            </div>
          </div>
        ) : (
          <div className="text-gray-500 text-sm">No feedback in period</div>
        )}
      </div>

      <div className="bg-white shadow rounded p-4">
        <h3 className="font-semibold mb-3">Appointments by Speciality</h3>
        {specAppts.length ? (
          <div>
            {specAppts.map((s) => (
              <Bar key={s.speciality} value={s.count} max={maxSpecAppt} label={s.speciality} />
            ))}
          </div>
        ) : (
          <div className="text-gray-500 text-sm">No data</div>
        )}
      </div>

      <div className="bg-white shadow rounded p-4">
        <h3 className="font-semibold mb-3">Patients (last 7 days)</h3>
        {patients7d.length ? (
          <div>
            <svg width="100%" height="80" viewBox="0 0 240 80">
              <polyline fill="none" stroke="#7c3aed" strokeWidth="2" points={linePoints} />
            </svg>
            <div className="flex justify-between text-xs text-gray-600 mt-1">
              {patients7d.map(p => (<span key={p.date}>{p.date.slice(5)}</span>))}
            </div>
          </div>
        ) : (
          <div className="text-gray-500 text-sm">No data</div>
        )}
      </div>

      <div className="bg-white shadow rounded p-4">
        <h3 className="font-semibold mb-3">Appointment Status</h3>
        <Bar value={statusSummary.completed || 0} max={Math.max(1, statusSummary.completed || 0, statusSummary.pending || 0, statusSummary.cancelled || 0)} label={`Completed (${statusSummary.completed||0})`} />
        <Bar value={statusSummary.pending || 0} max={Math.max(1, statusSummary.completed || 0, statusSummary.pending || 0, statusSummary.cancelled || 0)} label={`Pending (${statusSummary.pending||0})`} />
        <Bar value={statusSummary.cancelled || 0} max={Math.max(1, statusSummary.completed || 0, statusSummary.pending || 0, statusSummary.cancelled || 0)} label={`Cancelled (${statusSummary.cancelled||0})`} />
      </div>

      <div className="bg-white shadow rounded p-4">
        <h3 className="font-semibold mb-3">Doctors by Speciality</h3>
        {docsBySpec.length ? (
          <div>
            {docsBySpec.map((s) => (
              <Bar key={s.speciality} value={s.count} max={maxDocsSpec} label={s.speciality} />
            ))}
          </div>
        ) : (
          <div className="text-gray-500 text-sm">No data</div>
        )}
      </div>

      <div className="bg-white shadow rounded p-4">
        <h3 className="font-semibold mb-3">Patients by Speciality</h3>
        {patientsBySpec.length ? (
          <div>
            {patientsBySpec.map((s) => (
              <Bar key={s.speciality} value={s.count} max={maxPatientsSpec} label={s.speciality} />
            ))}
          </div>
        ) : (
          <div className="text-gray-500 text-sm">No data</div>
        )}
      </div>
    </div>
  );
}
;

export default AdminCharts;
