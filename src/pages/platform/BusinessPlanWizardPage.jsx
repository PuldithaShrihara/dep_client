import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
    ChevronRight, ChevronDown, CheckCircle2, ShieldAlert, ArrowLeft,
    PackageCheck, Eye, Copy, Sparkles
} from 'lucide-react';
import { API_ORIGIN } from '../../config';
import { getAxiosErrorMessage } from '../../utils/toastHelpers';

const PREVIEW_DEMO = {
    marketing: {
        title: 'Marketing Campaign & Content Calendar Preview',
        rows: [
            ['Q1 Brand Launch', 'Instagram / Reels', 'Client Review'],
            ['Product Hero Carousel', 'Facebook / LinkedIn', 'Approved']
        ]
    },
    leave: {
        title: 'Leave Balances & Approval Queue Preview',
        rows: [
            ['Annual Leave', '14 Entitled / 2 Used', '12 Remaining'],
            ['Casual Leave', '7 Entitled / 1 Used', '6 Remaining']
        ]
    },
    employees: {
        title: 'Employee Master & SL NIC Auto-Parser Preview',
        rows: [
            ['EMP-0042 • Nimali Perera', '945123456V → 1994-01-12 (Female)', 'Confirmed'],
            ['EMP-0043 • Kasun Silva', '199212345678 → 1992-05-02 (Male)', 'Probation']
        ]
    }
};

const BusinessPlanWizardPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [step, setStep] = useState(1);
    const [categories, setCategories] = useState([]);
    const [templates, setTemplates] = useState([]);
    const [expandedCats, setExpandedCats] = useState({ core: true, planning: true, marketing: true, hrms: true });
    const [inspectedItem, setInspectedItem] = useState(null);
    const [validationInfo, setValidationInfo] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [provisionResult, setProvisionResult] = useState(null);

    const [client, setClient] = useState({
        companyName: '',
        registrationNumber: '',
        industry: '',
        address: '',
        contactPerson: '',
        email: '',
        phone: '',
        primaryColor: '#4f46e5',
        employeeCount: 25,
        branchCount: 1,
        timezone: 'Asia/Colombo'
    });

    const [pkg, setPkg] = useState({
        packageName: '',
        description: '',
        packageType: 'Custom',
        templateId: '',
        implementationNotes: '',
        agreedImplementationPrice: 0,
        maintenancePrice: 0,
        selectedModules: ['core-administration', 'department-planning', 'reporting'],
        selectedFeatures: ['core.auth', 'core.users', 'core.org', 'core.audit']
    });

    useEffect(() => {
        axios.get(`${API_ORIGIN}/api/platform/catalogue`).then(({ data }) => {
            const cats = data.categories || [];
            const tpls = data.templates || [];
            setCategories(cats);
            setTemplates(tpls);
            if (cats[0]?.modules?.[0]) setInspectedItem(cats[0].modules[0]);

            const tplId = searchParams.get('template');
            if (tplId) {
                const found = tpls.find((t) => t._id === tplId);
                if (found) {
                    setPkg((prev) => ({
                        ...prev,
                        templateId: found._id,
                        packageName: found.name,
                        packageType: found.packageType,
                        description: found.description,
                        selectedModules: found.selectedModules || prev.selectedModules,
                        selectedFeatures: found.selectedFeatures || prev.selectedFeatures
                    }));
                }
            }
        }).catch((err) => toast.error(getAxiosErrorMessage(err, 'Failed to load module catalogue')));
    }, [searchParams]);

    useEffect(() => {
        if (pkg.selectedModules.length === 0) return;
        axios.post(`${API_ORIGIN}/api/platform/validate-package`, {
            selectedModules: pkg.selectedModules,
            selectedFeatures: pkg.selectedFeatures
        }).then(({ data }) => setValidationInfo(data)).catch(() => {});
    }, [pkg.selectedModules, pkg.selectedFeatures]);

    const applyTemplate = (tplId) => {
        const found = templates.find((t) => t._id === tplId);
        if (!found) return;
        setPkg((prev) => ({
            ...prev,
            templateId: found._id,
            packageName: prev.packageName || found.name,
            packageType: found.packageType,
            description: prev.description || found.description,
            selectedModules: found.selectedModules || [],
            selectedFeatures: found.selectedFeatures || []
        }));
        toast.success(`Loaded "${found.name}" selections`);
    };

    const toggleModule = (mod) => {
        if (mod.mandatory) return;
        const set = new Set(pkg.selectedModules);
        if (set.has(mod.key)) set.delete(mod.key);
        else set.add(mod.key);
        setPkg({ ...pkg, selectedModules: Array.from(set) });
        setInspectedItem(mod);
    };

    const toggleFeature = (mod, feat) => {
        if (feat.mandatory) return;
        const mSet = new Set(pkg.selectedModules);
        mSet.add(mod.key);
        const fSet = new Set(pkg.selectedFeatures);
        if (fSet.has(feat.key)) fSet.delete(feat.key);
        else fSet.add(feat.key);
        setPkg({ ...pkg, selectedModules: Array.from(mSet), selectedFeatures: Array.from(fSet) });
        setInspectedItem({ ...mod, inspectedFeature: feat });
    };

    const handleProvision = async (statusOverride = 'Active') => {
        setSubmitting(true);
        try {
            const { data } = await axios.post(`${API_ORIGIN}/api/platform/packages/provision`, {
                client,
                package: { ...pkg, status: statusOverride }
            });
            setProvisionResult(data);
            toast.success('Client workspace provisioned successfully!');
        } catch (err) {
            toast.error(getAxiosErrorMessage(err, 'Provisioning failed'));
        } finally {
            setSubmitting(false);
        }
    };

    const resolvedModules = useMemo(
        () => validationInfo?.resolvedModules || pkg.selectedModules,
        [validationInfo, pkg.selectedModules]
    );

    if (provisionResult) {
        return (
            <div className="max-w-3xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-500/30 p-8 space-y-6">
                <div className="flex items-center gap-3">
                    <CheckCircle2 size={32} className="text-emerald-600" />
                    <div>
                        <h1 className="text-xl font-black">Client Workspace Provisioned</h1>
                        <p className="text-xs text-slate-500">
                            {provisionResult.organization?.name} ({provisionResult.organization?.code}) is live and isolated.
                        </p>
                    </div>
                </div>
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 space-y-2 text-xs">
                    <p className="font-black text-amber-800 dark:text-amber-300">One-Time Client Administrator Credentials</p>
                    <p>Username: <strong className="font-mono">{provisionResult.credentials?.username}</strong></p>
                    <p>Temporary Password: <strong className="font-mono">{provisionResult.credentials?.temporaryPassword}</strong></p>
                    <p className="text-slate-600 dark:text-slate-300">{provisionResult.credentials?.note}</p>
                    <button
                        type="button"
                        onClick={() => {
                            navigator.clipboard?.writeText(
                                `Username: ${provisionResult.credentials?.username}\nPassword: ${provisionResult.credentials?.temporaryPassword}`
                            );
                            toast.success('Copied credentials');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold"
                    >
                        <Copy size={12} /> Copy Credentials
                    </button>
                </div>
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={() => navigate('/platform')}
                        className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-black"
                    >
                        Return to Super Admin Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <button
                    type="button"
                    onClick={() => navigate('/platform')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600"
                >
                    <ArrowLeft size={14} /> Back to Platform Console
                </button>
                <div className="flex items-center gap-2 text-xs font-bold">
                    {[1, 2, 3, 4].map((s) => (
                        <span
                            key={s}
                            className={`px-3 py-1 rounded-full ${
                                step === s
                                    ? 'bg-indigo-600 text-white'
                                    : step > s
                                        ? 'bg-emerald-100 text-emerald-700'
                                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                            }`}
                        >
                            Step {s}
                        </span>
                    ))}
                </div>
            </div>

            {step === 1 && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 space-y-4">
                    <h2 className="text-lg font-black">Step 01 — Client Information</h2>
                    <div className="grid sm:grid-cols-3 gap-4 text-xs">
                        <input required placeholder="Company Name *" value={client.companyName} onChange={(e) => setClient({ ...client, companyName: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                        <input placeholder="Registration Number" value={client.registrationNumber} onChange={(e) => setClient({ ...client, registrationNumber: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                        <input placeholder="Industry (e.g. Manufacturing, Agency)" value={client.industry} onChange={(e) => setClient({ ...client, industry: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                        <input placeholder="Contact Person" value={client.contactPerson} onChange={(e) => setClient({ ...client, contactPerson: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                        <input type="email" placeholder="Admin Email Address" value={client.email} onChange={(e) => setClient({ ...client, email: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                        <input placeholder="Telephone Number" value={client.phone} onChange={(e) => setClient({ ...client, phone: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                        <input placeholder="Address" value={client.address} onChange={(e) => setClient({ ...client, address: e.target.value })} className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                        <input placeholder="Timezone" value={client.timezone} onChange={(e) => setClient({ ...client, timezone: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                    </div>
                    <div className="flex justify-end">
                        <button
                            type="button"
                            onClick={() => {
                                if (!client.companyName.trim()) return toast.error('Company name is required');
                                setStep(2);
                            }}
                            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-black"
                        >
                            Next: Package Details
                        </button>
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 space-y-4">
                    <h2 className="text-lg font-black">Step 02 — Package Information</h2>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-slate-500">Load Reusable Template:</span>
                        <select
                            value={pkg.templateId}
                            onChange={(e) => applyTemplate(e.target.value)}
                            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800"
                        >
                            <option value="">-- Custom Package --</option>
                            {templates.map((t) => (
                                <option key={t._id} value={t._id}>{t.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4 text-xs">
                        <input required placeholder="Business Plan Name *" value={pkg.packageName} onChange={(e) => setPkg({ ...pkg, packageName: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                        <input placeholder="Package Type (e.g. Enterprise, HRMS)" value={pkg.packageType} onChange={(e) => setPkg({ ...pkg, packageType: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                        <input type="number" min="0" placeholder="Implementation Price (Record Only)" value={pkg.agreedImplementationPrice} onChange={(e) => setPkg({ ...pkg, agreedImplementationPrice: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                        <input type="number" min="0" placeholder="Monthly Maintenance (Record Only)" value={pkg.maintenancePrice} onChange={(e) => setPkg({ ...pkg, maintenancePrice: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                        <textarea rows={2} placeholder="Package Description" value={pkg.description} onChange={(e) => setPkg({ ...pkg, description: e.target.value })} className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800" />
                    </div>
                    <div className="flex justify-between">
                        <button type="button" onClick={() => setStep(1)} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-white/15 text-xs font-bold">Back</button>
                        <button
                            type="button"
                            onClick={() => {
                                if (!pkg.packageName.trim()) return toast.error('Business plan name is required');
                                setStep(3);
                            }}
                            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-black"
                        >
                            Next: Select Modules & Features
                        </button>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="grid lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 space-y-3">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-black">Step 03 — Module & Feature Catalogue</h2>
                            <span className="text-xs font-bold text-indigo-600">{resolvedModules.length} modules active</span>
                        </div>
                        {validationInfo?.addedDependencies?.length > 0 && (
                            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-xs flex items-start gap-2">
                                <ShieldAlert size={16} className="text-indigo-600 shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-bold">Dependencies automatically included:</p>
                                    <p className="text-slate-600 dark:text-slate-300">
                                        {validationInfo.addedDependencies.map((d) => `${d.module} (required by ${d.requiredBy})`).join(', ')}
                                    </p>
                                </div>
                            </div>
                        )}
                        {categories.map((cat) => {
                            const isOpen = Boolean(expandedCats[cat.id]);
                            return (
                                <div key={cat.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => setExpandedCats({ ...expandedCats, [cat.id]: !isOpen })}
                                        className="w-full px-4 py-3 flex items-center justify-between text-left bg-slate-50 dark:bg-slate-800/50"
                                    >
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-wider">{cat.code}. {cat.name}</p>
                                            <p className="text-[11px] text-slate-500">{cat.description}</p>
                                        </div>
                                        {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                    </button>
                                    {isOpen && (
                                        <div className="p-4 space-y-3">
                                            {cat.modules.map((mod) => {
                                                const checked = mod.mandatory || resolvedModules.includes(mod.key);
                                                return (
                                                    <div key={mod.key} className="p-3 rounded-xl border border-slate-200/80 dark:border-white/10 space-y-2">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                                                                <input
                                                                    type="checkbox"
                                                                    disabled={mod.mandatory}
                                                                    checked={checked}
                                                                    onChange={() => toggleModule(mod)}
                                                                />
                                                                <span>{mod.name}</span>
                                                                {mod.mandatory && <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[10px]">Mandatory</span>}
                                                            </label>
                                                            <button
                                                                type="button"
                                                                onClick={() => setInspectedItem(mod)}
                                                                className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:underline"
                                                            >
                                                                <Eye size={12} /> Preview
                                                            </button>
                                                        </div>
                                                        <div className="pl-5 grid sm:grid-cols-2 gap-1.5">
                                                            {(mod.features || []).map((f) => (
                                                                <label key={f.key} onClick={() => setInspectedItem({ ...mod, inspectedFeature: f })} className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer">
                                                                    <input
                                                                        type="checkbox"
                                                                        disabled={f.mandatory}
                                                                        checked={f.mandatory || pkg.selectedFeatures.includes(f.key)}
                                                                        onChange={() => toggleFeature(mod, f)}
                                                                    />
                                                                    {f.name}
                                                                </label>
                                                            ))}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        <div className="flex justify-between pt-2">
                            <button type="button" onClick={() => setStep(2)} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-white/15 text-xs font-bold">Back</button>
                            <button type="button" onClick={() => setStep(4)} className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-black">
                                Next: Package Summary
                            </button>
                        </div>
                    </div>

                    <div className="lg:col-span-5">
                        <div className="sticky top-20 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 space-y-4">
                            <div className="flex items-center gap-2 text-xs font-black uppercase text-indigo-600">
                                <Sparkles size={14} /> Interactive Feature Explorer
                            </div>
                            {inspectedItem ? (
                                <>
                                    <div>
                                        <h3 className="text-base font-black">{inspectedItem.inspectedFeature?.name || inspectedItem.name}</h3>
                                        <p className="text-xs text-slate-500 mt-1">
                                            {inspectedItem.inspectedFeature?.summary || inspectedItem.summary}
                                        </p>
                                    </div>
                                    <div className="text-xs space-y-2 border-t border-slate-100 dark:border-white/10 pt-3">
                                        <p><strong>Business Purpose:</strong> {inspectedItem.businessPurpose}</p>
                                        <p><strong>Typical Users:</strong> {(inspectedItem.typicalUsers || []).join(', ')}</p>
                                        <p><strong>Dependencies:</strong> {inspectedItem.dependencies?.length ? inspectedItem.dependencies.join(', ') : 'None (standalone)'}</p>
                                    </div>
                                    {PREVIEW_DEMO[inspectedItem.previewType] && (
                                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-white/10 space-y-2">
                                            <p className="text-[11px] font-black uppercase text-slate-400">
                                                Demo Preview — {PREVIEW_DEMO[inspectedItem.previewType].title}
                                            </p>
                                            {PREVIEW_DEMO[inspectedItem.previewType].rows.map((r, i) => (
                                                <div key={i} className="flex justify-between text-[11px] p-2 rounded-lg bg-white dark:bg-slate-900">
                                                    <span className="font-bold">{r[0]}</span>
                                                    <span className="text-slate-500">{r[1]}</span>
                                                    <span className="text-emerald-600 font-bold">{r[2]}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <p className="text-xs text-slate-500">Click any module or feature to preview its capabilities.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {step === 4 && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 space-y-5">
                    <h2 className="text-lg font-black flex items-center gap-2">
                        <PackageCheck size={20} className="text-indigo-600" />
                        Step 04 — Package Summary & Provisioning Confirmation
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-4 text-xs">
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
                            <p className="font-black uppercase text-slate-400">Client Organization</p>
                            <p className="text-sm font-black">{client.companyName}</p>
                            <p>{client.contactPerson} • {client.email}</p>
                            <p>{client.timezone}</p>
                        </div>
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-1">
                            <p className="font-black uppercase text-slate-400">Package Configuration</p>
                            <p className="text-sm font-black">{pkg.packageName}</p>
                            <p>{resolvedModules.length} Modules • {validationInfo?.resolvedFeatures?.length || pkg.selectedFeatures.length} Features</p>
                            <p>Implementation: {pkg.agreedImplementationPrice || 0} • Maintenance: {pkg.maintenancePrice || 0}</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap justify-between gap-3 pt-2">
                        <div className="flex gap-2">
                            <button type="button" onClick={() => setStep(3)} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-white/15 text-xs font-bold">Edit Selection</button>
                            <button type="button" disabled={submitting} onClick={() => handleProvision('Draft')} className="px-4 py-2 rounded-xl border border-indigo-300 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                                Save Draft
                            </button>
                        </div>
                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleProvision('Active')}
                            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black disabled:opacity-50"
                        >
                            {submitting ? 'Provisioning Workspace...' : 'Create Business Plan & Provision Workspace'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BusinessPlanWizardPage;
