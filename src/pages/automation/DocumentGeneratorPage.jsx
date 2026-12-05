import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FileText, Download, CheckCircle2, Eye, Sparkles } from 'lucide-react';
import api, { downloadFileFromApi, extractErrorMessage } from '../../utils/api';
import { PageHeader, LoadingState, EmptyState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const DocumentGeneratorPage = () => {
    const [templates, setTemplates] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [generated, setGenerated] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({ templateKey: '', employeeId: '', title: '' });
    const [previewDoc, setPreviewDoc] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const load = async () => {
        try {
            setLoading(true);
            const [tRes, eRes, gRes] = await Promise.all([
                api.get('/api/documents/templates'),
                api.get('/api/employees?limit=200'),
                api.get('/api/documents/generated')
            ]);
            const tpls = tRes.data?.templates || [];
            setTemplates(tpls);
            setEmployees(eRes.data?.data || []);
            setGenerated(gRes.data?.documents || []);
            if (tpls.length && !form.templateKey) setForm((f) => ({ ...f, templateKey: tpls[0].key }));
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const handleGenerate = async (e) => {
        e.preventDefault();
        if (!form.templateKey) return toast.error('Select a template');
        setSubmitting(true);
        try {
            const res = await api.post('/api/documents/generate', form);
            toast.success('Document generated');
            setPreviewDoc(res.data);
            load();
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            await api.patch(`/api/documents/generated/${id}/approve`);
            toast.success('Document approved');
            load();
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    const handleDownload = async (doc, format) => {
        try {
            const safe = String(doc.title || 'document').replace(/[^a-zA-Z0-9_-]+/g, '_');
            await downloadFileFromApi(`/api/documents/generated/${doc._id}/download?format=${format}`, `${safe}.${format}`);
            toast.success(`Downloaded ${format.toUpperCase()}`);
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    if (loading) return <LoadingState />;

    return (
        <div>
            <PageHeader
                badge="Phase 3.6 · Document Engine"
                title="Document Generator"
                subtitle="Generate Appointment, Confirmation, Service, Resignation Acceptance, Clearance letters, and Management Reports with PDF & DOCX downloads."
            />

            <form onSubmit={handleGenerate} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 mb-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Template *</label>
                    <select className={inputCls} value={form.templateKey} onChange={(e) => setForm({ ...form, templateKey: e.target.value })}>
                        {templates.map((t) => <option key={t.key} value={t.key}>{t.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Verified Employee</label>
                    <select className={inputCls} value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                        <option value="">General / No specific employee</option>
                        {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName} ({e.employeeCode || e.employeeId || 'EMP'})</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Custom Title (optional)</label>
                    <input placeholder="Auto-generated if blank" className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                </div>
                <button type="submit" disabled={submitting} className={btnPrimaryCls}>
                    <Sparkles size={15} /> {submitting ? 'Generating...' : 'Generate Letter'}
                </button>
            </form>

            {generated.length === 0 ? <EmptyState title="No generated documents yet" /> : (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-white/10 text-left text-slate-500 uppercase">
                                <th className="p-3.5">Title</th>
                                <th className="p-3.5">Employee</th>
                                <th className="p-3.5">Status</th>
                                <th className="p-3.5">Generated</th>
                                <th className="p-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {generated.map((d) => (
                                <tr key={d._id}>
                                    <td className="p-3.5 font-bold flex items-center gap-2"><FileText size={14} className="text-indigo-500" /> {d.title}</td>
                                    <td className="p-3.5">{d.employeeId?.fullName || 'General'}</td>
                                    <td className="p-3.5"><StatusBadge status={d.status} /></td>
                                    <td className="p-3.5 font-mono text-slate-500">{new Date(d.createdAt).toLocaleDateString()}</td>
                                    <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                                        <button type="button" onClick={() => setPreviewDoc(d)} className={btnSecondaryCls}><Eye size={12} /> Preview</button>
                                        {d.status !== 'Approved' && (
                                            <button type="button" onClick={() => handleApprove(d._id)} className={btnSecondaryCls}><CheckCircle2 size={12} /> Approve</button>
                                        )}
                                        <button type="button" onClick={() => handleDownload(d, 'pdf')} className={btnPrimaryCls}><Download size={12} /> PDF</button>
                                        <button type="button" onClick={() => handleDownload(d, 'docx')} className={btnSecondaryCls}><Download size={12} /> DOCX</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal open={Boolean(previewDoc)} onClose={() => setPreviewDoc(null)} title={previewDoc?.title || 'Document Preview'} maxWidth="max-w-2xl">
                {previewDoc && (
                    <div className="space-y-4">
                        <div className="p-6 rounded-xl bg-white text-slate-900 border border-slate-200 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: previewDoc.renderedHtml }} />
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => handleDownload(previewDoc, 'pdf')} className={btnPrimaryCls}><Download size={13} /> Download PDF</button>
                            <button type="button" onClick={() => handleDownload(previewDoc, 'docx')} className={btnSecondaryCls}><Download size={13} /> Download DOCX</button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default DocumentGeneratorPage;
