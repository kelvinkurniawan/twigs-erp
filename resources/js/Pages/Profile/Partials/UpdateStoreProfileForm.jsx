import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import ReceiptPreview from '@/Components/ReceiptPreview';
import TextInput from '@/Components/TextInput';
import { formatDate } from '@/lib/format';
import { Transition } from '@headlessui/react';
import { useForm } from '@inertiajs/react';
import { ImageOff } from 'lucide-react';
import { useEffect, useState } from 'react';

const SAMPLE_ITEMS = [
    { id: 1, label: '2 pcs Contoh Produk @ Rp 50.000', total: 100000 },
];
const SAMPLE_TOTAL = 100000;

export default function UpdateStoreProfileForm({ storeProfile, className = '' }) {
    const [logoPreview, setLogoPreview] = useState(storeProfile.logo_url);

    const { data, setData, post, processing, errors, recentlySuccessful } = useForm({
        store_name: storeProfile.name ?? '',
        logo: null,
        receipt_note: storeProfile.receipt_note ?? '',
    });

    useEffect(() => {
        return () => {
            if (logoPreview && logoPreview.startsWith('blob:')) URL.revokeObjectURL(logoPreview);
        };
    }, [logoPreview]);

    const onLogoChange = (e) => {
        const file = e.target.files[0] ?? null;
        setData('logo', file);
        setLogoPreview(file ? URL.createObjectURL(file) : storeProfile.logo_url);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('profile.store.update'), { forceFormData: true });
    };

    return (
        <section className={className}>
            <header>
                <h2 className="text-lg font-medium text-gray-900">Profil Toko</h2>
                <p className="mt-1 text-sm text-gray-600">
                    Nama, logo, dan catatan footer ini dipakai untuk nota penjualan yang dicetak.
                </p>
            </header>

            <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2">
                <form onSubmit={submit} className="space-y-6">
                    <div>
                        <InputLabel value="Logo Toko (opsional)" />
                        <div className="mt-1 flex items-center gap-3">
                            {logoPreview ? (
                                <img src={logoPreview} alt="" className="h-16 w-16 rounded-md object-cover shadow-border" />
                            ) : (
                                <div className="flex h-16 w-16 items-center justify-center rounded-md bg-hairline-soft text-faint">
                                    <ImageOff className="h-6 w-6" />
                                </div>
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={onLogoChange}
                                className="block w-full text-[14px] text-body file:mr-3 file:rounded-md file:border-0 file:bg-hairline-soft file:px-3 file:py-2 file:text-[14px] file:text-ink"
                            />
                        </div>
                        <InputError message={errors.logo} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="store_name" value="Nama Toko" />
                        <TextInput
                            id="store_name"
                            className="mt-1 block w-full"
                            placeholder="Kosongkan untuk pakai nama akun"
                            value={data.store_name}
                            onChange={(e) => setData('store_name', e.target.value)}
                        />
                        <InputError message={errors.store_name} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="receipt_note" value="Catatan Footer Nota (opsional)" />
                        <textarea
                            id="receipt_note"
                            rows={2}
                            className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                            placeholder="Terima kasih"
                            value={data.receipt_note}
                            onChange={(e) => setData('receipt_note', e.target.value)}
                        />
                        <InputError message={errors.receipt_note} className="mt-1" />
                    </div>

                    <div className="flex items-center gap-4">
                        <PrimaryButton disabled={processing}>Simpan</PrimaryButton>

                        <Transition
                            show={recentlySuccessful}
                            enter="transition ease-in-out"
                            enterFrom="opacity-0"
                            leave="transition ease-in-out"
                            leaveTo="opacity-0"
                        >
                            <p className="text-sm text-gray-600">Tersimpan.</p>
                        </Transition>
                    </div>
                </form>

                <div>
                    <p className="mb-2 font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                        Preview Nota
                    </p>
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <ReceiptPreview
                            storeName={data.store_name || 'Nama Toko'}
                            logoUrl={logoPreview}
                            date={formatDate(new Date())}
                            customerName={null}
                            channelName="Langsung"
                            items={SAMPLE_ITEMS}
                            total={SAMPLE_TOTAL}
                            notes={null}
                            footerNote={data.receipt_note || 'Terima kasih'}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
