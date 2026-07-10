import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { Head, useForm, router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { Fragment, useState } from 'react';

function LevelBadge({ children }) {
    return (
        <span className="rounded-sm bg-hairline-soft px-1.5 py-0.5 text-[10px] uppercase text-mute">
            {children}
        </span>
    );
}

export default function Index({ categories }) {
    const [showParentForm, setShowParentForm] = useState(false);
    const [activeParent, setActiveParent] = useState(null);
    const [search, setSearch] = useState('');

    const parentForm = useForm({ name: '' });
    const childForm = useForm({ parent_id: '', name: '' });

    const submitParent = (e) => {
        e.preventDefault();
        parentForm.post(route('operational-categories.store'), {
            onSuccess: () => {
                parentForm.reset();
                setShowParentForm(false);
            },
        });
    };

    const openChildForm = (parent) => {
        setActiveParent(parent);
        childForm.setData('parent_id', parent.id);
    };

    const closeChildForm = () => {
        setActiveParent(null);
        childForm.reset();
        childForm.clearErrors();
    };

    const submitChild = (e) => {
        e.preventDefault();
        childForm.post(route('operational-categories.store'), {
            onSuccess: closeChildForm,
        });
    };

    const destroy = (id) => {
        if (confirm('Hapus kategori ini? Sub-kategori di dalamnya juga akan terhapus.')) {
            router.delete(route('operational-categories.destroy', id));
        }
    };

    const term = search.toLowerCase();
    const filtered = categories.filter(
        (parent) => parent.name.toLowerCase().includes(term) || parent.children.some((c) => c.name.toLowerCase().includes(term))
    );

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                            Keuangan
                        </p>
                        <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                            Kategori Operasional
                        </h2>
                    </div>
                    <PrimaryButton type="button" onClick={() => setShowParentForm(true)}>
                        Tambah Kategori Induk
                    </PrimaryButton>
                </div>
            }
        >
            <Head title="Kategori Operasional" />

            <SlideOver title="Tambah Kategori Induk" show={showParentForm} onClose={() => setShowParentForm(false)}>
                <form onSubmit={submitParent} className="space-y-4">
                    <div>
                        <InputLabel htmlFor="parent_name" value="Nama Kategori Induk" />
                        <TextInput
                            id="parent_name"
                            className="mt-1 block w-full"
                            placeholder="cth. Admin, Sewa, Gaji"
                            value={parentForm.data.name}
                            onChange={(e) => parentForm.setData('name', e.target.value)}
                        />
                        <InputError message={parentForm.errors.name} className="mt-1" />
                    </div>

                    <PrimaryButton disabled={parentForm.processing} className="w-full">
                        Simpan
                    </PrimaryButton>
                </form>
            </SlideOver>

            <SlideOver
                title={activeParent ? `Tambah Sub Kategori — ${activeParent.name}` : 'Tambah Sub Kategori'}
                show={activeParent !== null}
                onClose={closeChildForm}
            >
                <form onSubmit={submitChild} className="space-y-4">
                    <p className="text-[14px] text-mute">
                        Menambahkan sub-kategori di bawah <span className="font-medium text-ink">{activeParent?.name}</span>.
                    </p>

                    <div>
                        <InputLabel htmlFor="child_name" value="Nama Sub Kategori" />
                        <TextInput
                            id="child_name"
                            className="mt-1 block w-full"
                            placeholder="cth. Admin Bank, Admin Transfer"
                            value={childForm.data.name}
                            onChange={(e) => childForm.setData('name', e.target.value)}
                            isFocused
                        />
                        <InputError message={childForm.errors.name} className="mt-1" />
                    </div>

                    <PrimaryButton disabled={childForm.processing} className="w-full">
                        Simpan
                    </PrimaryButton>
                </form>
            </SlideOver>

            <div className="space-y-4 p-4 sm:p-6 lg:p-8">
                <TextInput
                    type="text"
                    placeholder="Cari kategori..."
                    className="w-full sm:w-64"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <div className="overflow-hidden rounded-lg bg-canvas-elevated shadow-card">
                    {categories.length === 0 ? (
                        <p className="px-4 py-6 text-center text-[14px] text-mute">
                            Belum ada kategori operasional.
                        </p>
                    ) : filtered.length === 0 ? (
                        <p className="px-4 py-6 text-center text-[14px] text-mute">Tidak ada hasil.</p>
                    ) : (
                        <table className="min-w-full divide-y divide-hairline text-[14px]">
                            <thead className="bg-hairline-soft text-left text-mute">
                                <tr>
                                    <th className="px-4 py-3 font-medium">No</th>
                                    <th className="px-4 py-3 font-medium">Nama</th>
                                    <th className="px-4 py-3 font-medium">Level</th>
                                    <th className="px-4 py-3 text-right font-medium">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-hairline">
                                {filtered.map((parent, index) => (
                                    <Fragment key={parent.id}>
                                        <tr>
                                            <td className="px-4 py-3 text-mute">{index + 1}</td>
                                            <td className="px-4 py-3 font-medium text-ink">{parent.name}</td>
                                            <td className="px-4 py-3">
                                                <LevelBadge>Induk</LevelBadge>
                                            </td>
                                            <td className="px-4 py-3 text-right space-x-3">
                                                <button
                                                    onClick={() => openChildForm(parent)}
                                                    className="text-link hover:text-link-deep"
                                                >
                                                    + Sub Kategori
                                                </button>
                                                <IconButton
                                                    icon={Trash2}
                                                    label="Hapus"
                                                    onClick={() => destroy(parent.id)}
                                                    className="text-error hover:bg-error/10"
                                                />
                                            </td>
                                        </tr>
                                        {parent.children.map((child) => (
                                            <tr key={child.id} className="bg-hairline-soft/50">
                                                <td className="px-4 py-2"></td>
                                                <td className="px-4 py-2 pl-10 text-body">
                                                    <span className="mr-2 text-mute">└</span>
                                                    {child.name}
                                                </td>
                                                <td className="px-4 py-2">
                                                    <LevelBadge>Sub</LevelBadge>
                                                </td>
                                                <td className="px-4 py-2 text-right">
                                                    <IconButton
                                                        icon={Trash2}
                                                        label="Hapus"
                                                        onClick={() => destroy(child.id)}
                                                        className="text-error hover:bg-error/10"
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </Fragment>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
