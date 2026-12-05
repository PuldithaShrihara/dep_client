import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Upload, Download, Trash2, FileText, ShieldCheck } from 'lucide-react';
import api, { downloadFileFromApi, extractErrorMessage } from '../../utils/api';
import { PageHeader, LoadingState, EmptyState, Modal, StatusBadge, inputCls, btnPrimaryCls, btnSecondaryCls } from '../../components/common/EnterpriseUI';

const DocumentVaultPage = () => {
    const [files, setFiles] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [form, setForm] = useState({ file: null, category: 'General', visibility: 'private', employeeId: '', expiryDate: '' });

    const load = async () => {
        try {
            setLoading(true);
            const [fRes, eRes] = await Promise.allSettled([
                api.get('/api/files'),
                api.get('/api/employees?limit=200')
            ]);
            if (fRes.status === 'fulfilled') setFiles(fRes.value.data?.files || fRes.value.data?.data || []);
            if (eRes.status === 'fulfilled') setEmployees(eRes.value.data?.data || []);
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!form.file) return toast.error('Select a file to upload');
        setUploading(true);
        try {
            const fd = new FormData();
            fd.append('file', form.file);
            fd.append('category', form.category);
            fd.append('visibility', form.visibility);
            if (form.employeeId) fd.append('employeeId', form.employeeId);
            if (form.expiryDate) fd.append('expiryDate', form.expiryDate);
            await api.post('/api/files/upload', fd);
            toast.success('File uploaded securely');
            setModalOpen(false);
            setForm({ file: null, category: 'General', visibility: 'private', employeeId: '', expiryDate: '' });
            load();
        } catch (err) {
            toast.error(extractErrorMessage(err));
        } finally {
            setUploading(false);
        }
    };

    const handleDownload = async (f) => {
        try {
            await downloadFileFromApi(`/api/files/${f._id}/download`, f.originalName || 'document');
        } catch (err) {
            toast.error(extractErrorMessage(err, 'Download blocked or file missing'));
        }
    };

    const handleArchive = async (id) => {
        if (!window.confirm('Archive this file?')) return;
        try {
            await api.delete(`/api/files/${id}`);
            toast.success('File archived');
            load();
        } catch (err) {
            toast.error(extractErrorMessage(err));
        }
    };

    return (
        <div>
            <PageHeader
                badge="Phase 2.8 & 5.11 · Protected Storage"
                title="Document Vault"
                subtitle="Secure magic-byte validated storage for employee documents, certificates, insurance records, and attachments with confidential download protection."
                actions={<button type="button" onClick={() => setModalOpen(true)} className={btnPrimaryCls}><Upload size={15} /> Upload Document</button>}
            />

            {loading ? <LoadingState /> : files.length === 0 ? (
                <EmptyState title="No documents uploaded yet" description="Upload NIC copies, contracts, certificates, or company files." />
            ) : (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-x-auto">
                    <table className="w-full text-xs">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-white/10 text-left text-slate-500 uppercase">
                                <th className="p-3.5">Document</th>
                                <th className="p-3.5">Category</th>
                                <th className="p-3.5">Visibility</th>
                                <th className="p-3.5">Expiry</th>
                                <th className="p-3.5">Size</th>
                                <th className="p-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {files.map((f) => (
                                <tr key={f._id}>
                                    <td className="p-3.5 font-bold flex items-center gap-2"><FileText size={14} className="text-indigo-500" /> {f.originalName}</td>
                                    <td className="p-3.5">{f.category}</td>
                                    <td className="p-3.5"><StatusBadge status={f.visibility} /></td>
                                    <td className="p-3.5 font-mono">{f.expiryDate || '—'}</td>
                                    <td className="p-3.5">{Math.max(1, Math.round((f.size || 0) / 1024))} KB</td>
                                    <td className="p-3.5 text-right space-x-2">
                                        <button type="button" onClick={() => handleDownload(f)} className={btnSecondaryCls}><Download size={13} /> Download</button>
                                        <button type="button" onClick={() => handleArchive(f._id)} className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"><Trash2 size={14} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Upload Protected Document">
                <form onSubmit={handleUpload} className="space-y-4">
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">File (PDF, DOCX, XLSX, CSV, JPG, PNG — max 10MB)</label>
                        <input type="file" required onChange={(e) => setForm({ ...form, file: e.target.files?.[0] || null })} className={inputCls} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-1">Category</label>
                            <select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                                <option>General</option>
                                <option>NIC Copy</option>
                                <option>Educational Certificate</option>
                                <option>Employment Contract</option>
                                <option>CV</option>
                                <option>Insurance Document</option>
                                <option>Training Certificate</option>
                                <option>Task Attachment</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-1">Visibility</label>
                            <select className={inputCls} value={form.visibility} onChange={(e) => setForm({ ...form, visibility: e.target.value })}>
                                <option value="private">Private (Authenticated)</option>
                                <option value="confidential">Confidential (HR Only)</option>
                                <option value="public">Public</option>
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-1">Link Employee (optional)</label>
                            <select className={inputCls} value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                                <option value="">None</option>
                                {employees.map((e) => <option key={e._id} value={e._id}>{e.fullName}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-1">Expiry Date (optional)</label>
                            <input type="date" className={inputCls} value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-emerald-600 dark:text-emerald-400">
                        <ShieldCheck size={14} /> Content magic bytes are verified server-side on upload.
                    </div>
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setModalOpen(false)} className={btnSecondaryCls}>Cancel</button>
                        <button type="submit" disabled={uploading} className={btnPrimaryCls}>{uploading ? 'Uploading...' : 'Upload'}</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default DocumentVaultPage;
