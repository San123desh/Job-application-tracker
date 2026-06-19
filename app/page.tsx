'use client';

import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import type { Application } from '@/src/types';

type ApplicationFormData = Omit<Application, 'id' | 'createdAt' | 'updatedAt' | 'appliedDate'> & {
  appliedDate: string; // override Date → string for form use
};


const normalizeApplications = (data: any[]): Application[] =>
  data.map((app) => ({
    ...app,
    appliedDate: new Date(app.appliedDate),
    createdAt: new Date(app.createdAt),
    updatedAt: new Date(app.updatedAt),
  }));



// Convert backend Application → frontend form data
const serializeApplication = (app: Application): ApplicationFormData => ({
  ...app,
  appliedDate: app.appliedDate.toISOString().split('T')[0],
});

// Convert frontend form data → backend Application payload
const deserializeFormData = (form: ApplicationFormData): Omit<Application, 'id' | 'createdAt' | 'updatedAt'> => ({
  ...form,
  appliedDate: new Date(form.appliedDate),
});


const statusColors = {
  APPLIED: 'bg-blue-100 text-blue-800',
  INTERVIEWING: 'bg-yellow-100 text-yellow-800',
  OFFER: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
};

const jobTypeLabels = {
  INTERNSHIP: 'Internship',
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
};


export default function JobApplicationTracker() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [filteredApplications, setFilteredApplications] = useState<Application[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState<Application | null>(null);
  
  
  const [formData, setFormData] = useState<ApplicationFormData>({
    companyName: '',
    jobTitle: '',
    jobType: 'INTERNSHIP',
    status: 'APPLIED',
    appliedDate: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch applications
  const fetchApplications = async () => {
  setLoading(true);
  try {
    let url = '/api/applications';
    const params = new URLSearchParams();
    if (filterStatus) params.append('status', filterStatus);
    if (searchTerm) params.append('search', searchTerm);
    if (params.toString()) url += `?${params.toString()}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch');
    const data = await res.json();

    setApplications(normalizeApplications(data));
  } catch (err) {
    setError('Failed to load applications');
    console.error(err);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchApplications();
  }, [filterStatus, searchTerm]);

  // Filter client side too if needed, but server handles
  useEffect(() => {
    let filtered = [...applications];
    if (filterStatus) {
      filtered = filtered.filter(app => app.status === filterStatus);
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(app => 
        app.companyName.toLowerCase().includes(term) || 
        app.jobTitle.toLowerCase().includes(term)
      );
    }
    setFilteredApplications(filtered);
  }, [applications, filterStatus, searchTerm]);

  const openModal = (app?: Application) => {
  if (app) {
    // Editing an existing application → convert backend Application (Date fields) into form data (string dates)
    setEditingApplication(app);
    setFormData(serializeApplication(app));
  } else {
    // Creating a new application → build a blank Application object and serialize it
    const blankApp: Application = {
      id: 0,
      companyName: '',
      jobTitle: '',
      jobType: 'INTERNSHIP',
      status: 'APPLIED',
      appliedDate: new Date(),   // Date type here
      notes: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setEditingApplication(null);
    setFormData(serializeApplication(blankApp));
  }

  setIsModalOpen(true);
  setError('');
};



  const closeModal = () => {
    setIsModalOpen(false);
    setEditingApplication(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  setError('');

  try {
    const url = editingApplication 
      ? `/api/applications/${editingApplication.id}` 
      : '/api/applications';
    
    const method = editingApplication ? 'PATCH' : 'POST';
    
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(deserializeFormData(formData)), // ✅ conversion
    });

    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || 'Failed to save');
    }

    await fetchApplications();
    closeModal();
  } catch (err: any) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};


  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this application?')) return;

    try {
      const res = await fetch(`/api/applications/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchApplications();
    } catch (err) {
      setError('Failed to delete application');
    }
  };

  const getStatusBadge = (status: string) => {
    return (
      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${statusColors[status as keyof typeof statusColors]}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Job Application Tracker</h1>
            <p className="text-zinc-600 mt-2">Track and manage your job applications</p>
          </div>
          <button
            onClick={() => openModal()}
            className="bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-zinc-800 transition-colors flex items-center gap-2"
          >
            + New Application
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8 bg-white p-6 rounded-xl shadow-sm">
          <div className="flex-1">
            <label className="block text-sm font-medium text-zinc-600 mb-2">Search</label>
            <input
              type="text"
              placeholder="Search company or job title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
          <div className="w-full md:w-64">
            <label className="block text-sm font-medium text-zinc-600 mb-2">Filter by Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-4 py-3 border border-zinc-200 rounded-lg focus:outline-none focus:border-black bg-white"
            >
              <option value="">All Statuses</option>
              <option value="APPLIED">Applied</option>
              <option value="INTERVIEWING">Interviewing</option>
              <option value="OFFER">Offer</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Applications List */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="font-semibold text-lg">Your Applications ({filteredApplications.length})</h2>
            {loading && <div className="text-sm text-zinc-500">Loading...</div>}
          </div>

          {filteredApplications.length === 0 && !loading ? (
            <div className="p-12 text-center text-zinc-500">
              No applications found. Add one to get started!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-zinc-50">
                    <th className="px-6 py-4 text-left text-sm font-medium text-zinc-500">Company</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-zinc-500">Job Title</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-zinc-500">Type</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-zinc-500">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-zinc-500">Applied</th>
                    <th className="px-6 py-4 text-right text-sm font-medium text-zinc-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.map((app) => (
                    <tr key={app.id} className="border-b hover:bg-zinc-50 transition-colors">
                      <td className="px-6 py-5 font-medium">{app.companyName}</td>
                      <td className="px-6 py-5 text-zinc-700">{app.jobTitle}</td>
                      <td className="px-6 py-5 text-sm text-zinc-600">
                        {jobTypeLabels[app.jobType]}
                      </td>
                      <td className="px-6 py-5">
                        {getStatusBadge(app.status)}
                      </td>
                      <td className="px-6 py-5 text-sm text-zinc-600">
                        {format(new Date(app.appliedDate), 'MMM dd, yyyy')}
                      </td>
                      <td className="px-6 py-5 text-right space-x-2">
                        <button
                          onClick={() => openModal(app)}
                          className="text-blue-600 hover:text-blue-800 px-3 py-1 text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(app.id)}
                          className="text-red-600 hover:text-red-800 px-3 py-1 text-sm"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add/Edit Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-auto">
              <div className="p-8">
                <h2 className="text-2xl font-semibold mb-6">
                  {editingApplication ? 'Edit Application' : 'Add New Application'}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-1.5">Company Name</label>
                    <input
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                      required
                      minLength={2}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5">Job Title</label>
                    <input
                      type="text"
                      value={formData.jobTitle}
                      onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1.5">Job Type</label>
                      <select
                        value={formData.jobType}
                        onChange={(e) => setFormData({ ...formData, jobType: e.target.value as any })}
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                      >
                        <option value="INTERNSHIP">Internship</option>
                        <option value="FULL_TIME">Full-time</option>
                        <option value="PART_TIME">Part-time</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1.5">Status</label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                        className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                      >
                        <option value="APPLIED">Applied</option>
                        <option value="INTERVIEWING">Interviewing</option>
                        <option value="OFFER">Offer</option>
                        <option value="REJECTED">Rejected</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5">Applied Date</label>
                    <input
                      type="date"
                      value={formData.appliedDate}
                      onChange={(e) => setFormData({ ...formData, appliedDate: e.target.value })}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1.5">Notes (Optional)</label>
                    <textarea
                      value={formData.notes ?? ''}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={4}
                      className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black resize-y"
                      placeholder="Additional notes, interview details, etc."
                    />
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="flex-1 py-3 border border-zinc-300 rounded-lg font-medium hover:bg-zinc-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 py-3 bg-black text-white rounded-lg font-medium hover:bg-zinc-800 disabled:opacity-70 transition-colors"
                    >
                      {loading ? 'Saving...' : editingApplication ? 'Update' : 'Create'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
