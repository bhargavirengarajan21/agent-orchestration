'use client';

import { useState } from 'react';
import { getIncidents, getAlerts, getErrors } from '../lib/api';

type Section = 'incidents' | 'alerts' | 'errors';

export default function Dashboard() {
  const [activeSection, setActiveSection] = useState<Section>('incidents');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  async function loadData(section: Section) {
    setActiveSection(section);
    setLoading(true);
    setError(null);
    setLoaded(false);

    try {
      let result: any[] = [];
      if (section === 'incidents') result = await getIncidents();
      if (section === 'alerts') result = await getAlerts();
      if (section === 'errors') result = await getErrors();
      setData(result);
      setLoaded(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function renderIncidents() {
    if (data.length === 0) return <p className="text-gray-500 text-sm p-4">No incidents found.</p>;
    return (
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left p-3 text-gray-600 font-medium">Title</th>
            <th className="text-left p-3 text-gray-600 font-medium">Priority</th>
            <th className="text-left p-3 text-gray-600 font-medium">State</th>
            <th className="text-left p-3 text-gray-600 font-medium">Created</th>
          </tr>
        </thead>
        <tbody>
          {data.map((incident, i) => (
            <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="p-3 text-gray-800">{incident.title}</td>
              <td className="p-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  incident.priority === 'CRITICAL' ? 'bg-red-100 text-red-700' :
                  incident.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                  incident.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {incident.priority}
                </span>
              </td>
              <td className="p-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  incident.state === 'ACTIVATED' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {incident.state}
                </span>
              </td>
              <td className="p-3 text-gray-500">{new Date(incident.createdAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  function renderAlerts() {
    if (data.length === 0) return <p className="text-gray-500 text-sm p-4">No alert policies found.</p>;
    return (
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left p-3 text-gray-600 font-medium">ID</th>
            <th className="text-left p-3 text-gray-600 font-medium">Name</th>
            <th className="text-left p-3 text-gray-600 font-medium">Incident Preference</th>
          </tr>
        </thead>
        <tbody>
          {data.map((policy, i) => (
            <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="p-3 text-gray-500">{policy.id}</td>
              <td className="p-3 text-gray-800">{policy.name}</td>
              <td className="p-3 text-gray-600">{policy.incidentPreference}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  function renderErrors() {
    if (data.length === 0) return <p className="text-gray-500 text-sm p-4">No errors found.</p>;
    return (
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left p-3 text-gray-600 font-medium">Error Class</th>
            <th className="text-left p-3 text-gray-600 font-medium">Message</th>
            <th className="text-left p-3 text-gray-600 font-medium">Service</th>
            <th className="text-left p-3 text-gray-600 font-medium">Count</th>
          </tr>
        </thead>
        <tbody>
          {data.map((err, i) => (
            <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="p-3 text-red-600">{err.errorClass}</td>
              <td className="p-3 text-gray-800">{err.message}</td>
              <td className="p-3 text-gray-600">{err.entityName}</td>
              <td className="p-3 text-gray-500">{err.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Section tabs */}
      <div className="flex gap-2 p-4 border-b border-gray-200">
        {(['incidents', 'alerts', 'errors'] as Section[]).map((section) => (
          <button
            key={section}
            onClick={() => loadData(section)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
              activeSection === section
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {section}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {!loaded && !loading && (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-400 text-sm">Select a section above to load data</p>
          </div>
        )}
        {loading && (
          <div className="flex items-center justify-center h-full">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        {error && (
          <div className="p-4">
            <p className="text-red-500 text-sm">Error: {error}</p>
          </div>
        )}
        {loaded && !loading && (
          <div className="overflow-x-auto">
            {activeSection === 'incidents' && renderIncidents()}
            {activeSection === 'alerts' && renderAlerts()}
            {activeSection === 'errors' && renderErrors()}
          </div>
        )}
      </div>
    </div>
  );
}