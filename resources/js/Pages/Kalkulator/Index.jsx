import CurrencyInput from '@/Components/CurrencyInput';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatRupiah } from '@/lib/format';
import { Head } from '@inertiajs/react';
import { useRef, useState } from 'react';

const TABS = [
    { key: 'coret', label: 'Harga Coret' },
    { key: 'ecommerce', label: 'Harga Ecommerce' },
    { key: 'hpp', label: 'HPP Produksi' },
    { key: 'margin', label: 'Margin & Markup' },
    { key: 'diskon', label: 'Diskon & Promo' },
];

function num(value) {
    return Number(value) || 0;
}

function Card({ title, children }) {
    return (
        <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
            {title && <h3 className="mb-4 text-[16px] font-semibold text-ink">{title}</h3>}
            {children}
        </div>
    );
}

function Field({ label, children }) {
    return (
        <div>
            <InputLabel value={label} />
            <div className="mt-1">{children}</div>
        </div>
    );
}

function Result({ label, value, emphasis = false }) {
    return (
        <div className="flex items-center justify-between py-2 text-[14px]">
            <span className="text-mute">{label}</span>
            <span className={emphasis ? 'text-[16px] font-semibold text-ink' : 'text-body'}>{value}</span>
        </div>
    );
}

function PercentInput(props) {
    return <TextInput type="number" step="0.01" inputMode="decimal" {...props} />;
}

function HargaCoretCalculator() {
    const [hargaJual, setHargaJual] = useState('');
    const [diskon, setDiskon] = useState('');

    const jual = num(hargaJual);
    const disk = num(diskon);
    const valid = jual > 0 && disk >= 0 && disk < 100;
    const hargaCoret = valid ? jual / (1 - disk / 100) : null;
    const hemat = hargaCoret !== null ? hargaCoret - jual : null;

    return (
        <Card>
            <p className="mb-4 text-[14px] text-mute">
                Cari harga coret (harga sebelum diskon) supaya harga jual dan persentase diskon yang tampil ke pembeli sesuai target.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Harga Jual Sekarang (Rp)">
                    <CurrencyInput value={hargaJual} onChange={setHargaJual} placeholder="0" />
                </Field>
                <Field label="Diskon yang Ditampilkan (%)">
                    <PercentInput value={diskon} onChange={(e) => setDiskon(e.target.value)} placeholder="0" />
                </Field>
            </div>
            <div className="mt-4 border-t border-hairline pt-2">
                <Result label="Harga Coret" value={hargaCoret !== null ? formatRupiah(hargaCoret) : '-'} emphasis />
                <Result label="Hemat (Selisih)" value={hemat !== null ? formatRupiah(hemat) : '-'} />
            </div>
        </Card>
    );
}

function HargaEcommerceCalculator() {
    const [hargaBersih, setHargaBersih] = useState('');
    const [fee, setFee] = useState('');

    const bersih = num(hargaBersih);
    const feeVal = num(fee);
    const valid = bersih > 0 && feeVal >= 0 && feeVal < 100;
    const hargaJual = valid ? bersih / (1 - feeVal / 100) : null;
    const potongan = hargaJual !== null ? hargaJual - bersih : null;

    return (
        <Card>
            <p className="mb-4 text-[14px] text-mute">
                Hitung harga jual di marketplace supaya setelah dipotong biaya platform/komisi, kamu tetap menerima harga bersih yang
                diinginkan.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Harga Bersih yang Diinginkan (Rp)">
                    <CurrencyInput value={hargaBersih} onChange={setHargaBersih} placeholder="0" />
                </Field>
                <Field label="Biaya Platform / Komisi (%)">
                    <PercentInput value={fee} onChange={(e) => setFee(e.target.value)} placeholder="0" />
                </Field>
            </div>
            <div className="mt-4 border-t border-hairline pt-2">
                <Result label="Harga Jual di Marketplace" value={hargaJual !== null ? formatRupiah(hargaJual) : '-'} emphasis />
                <Result label="Potongan Platform" value={potongan !== null ? formatRupiah(potongan) : '-'} />
            </div>
        </Card>
    );
}

function HppCalculator() {
    const [rows, setRows] = useState([{ id: 1, label: '', amount: '' }]);
    const [unitCount, setUnitCount] = useState('');
    const nextId = useRef(2);

    const addRow = () => setRows((prev) => [...prev, { id: nextId.current++, label: '', amount: '' }]);
    const removeRow = (id) => setRows((prev) => prev.filter((row) => row.id !== id));
    const updateRow = (id, key, value) =>
        setRows((prev) => prev.map((row) => (row.id === id ? { ...row, [key]: value } : row)));

    const total = rows.reduce((sum, row) => sum + num(row.amount), 0);
    const units = num(unitCount);
    const hppPerUnit = units > 0 ? total / units : null;

    return (
        <Card>
            <p className="mb-4 text-[14px] text-mute">
                Jumlahkan semua komponen biaya produksi (bahan baku, tenaga kerja, overhead, dll) lalu bagi dengan jumlah unit yang
                dihasilkan.
            </p>
            <div className="space-y-3">
                {rows.map((row, index) => (
                    <div key={row.id} className="flex items-end gap-3">
                        <div className="flex-1">
                            {index === 0 && <InputLabel value="Komponen Biaya" />}
                            <TextInput
                                className={index === 0 ? 'mt-1' : ''}
                                value={row.label}
                                onChange={(e) => updateRow(row.id, 'label', e.target.value)}
                                placeholder="Contoh: Bahan Baku"
                            />
                        </div>
                        <div className="w-40">
                            {index === 0 && <InputLabel value="Jumlah (Rp)" />}
                            <CurrencyInput
                                className={index === 0 ? 'mt-1' : ''}
                                value={row.amount}
                                onChange={(value) => updateRow(row.id, 'amount', value)}
                                placeholder="0"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={() => removeRow(row.id)}
                            disabled={rows.length === 1}
                            className="h-9 px-2 text-[13px] text-mute hover:text-error disabled:opacity-30"
                        >
                            Hapus
                        </button>
                    </div>
                ))}
            </div>
            <button type="button" onClick={addRow} className="mt-3 text-[13px] font-medium text-link hover:underline">
                + Tambah Biaya
            </button>

            <div className="mt-4 max-w-xs border-t border-hairline pt-4">
                <Field label="Jumlah Unit Dihasilkan">
                    <TextInput type="number" min="0" value={unitCount} onChange={(e) => setUnitCount(e.target.value)} placeholder="0" />
                </Field>
            </div>
            <div className="mt-2">
                <Result label="Total Biaya Produksi" value={formatRupiah(total)} />
                <Result label="HPP per Unit" value={hppPerUnit !== null ? formatRupiah(hppPerUnit) : '-'} emphasis />
            </div>
        </Card>
    );
}

function MarginMarkupCalculator() {
    const [modal, setModal] = useState('');
    const [jual, setJual] = useState('');
    const [modalTarget, setModalTarget] = useState('');
    const [targetMargin, setTargetMargin] = useState('');

    const modalVal = num(modal);
    const jualVal = num(jual);
    const marginRp = jualVal > 0 && modalVal >= 0 ? jualVal - modalVal : null;
    const marginPercent = marginRp !== null ? (marginRp / jualVal) * 100 : null;
    const markupPercent = marginRp !== null && modalVal > 0 ? (marginRp / modalVal) * 100 : null;

    const modalTargetVal = num(modalTarget);
    const targetMarginVal = num(targetMargin);
    const targetValid = modalTargetVal > 0 && targetMarginVal >= 0 && targetMarginVal < 100;
    const hargaJualTarget = targetValid ? modalTargetVal / (1 - targetMarginVal / 100) : null;

    return (
        <div className="space-y-6">
            <Card title="Hitung Margin & Markup dari Harga">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field label="Harga Modal (Rp)">
                        <CurrencyInput value={modal} onChange={setModal} placeholder="0" />
                    </Field>
                    <Field label="Harga Jual (Rp)">
                        <CurrencyInput value={jual} onChange={setJual} placeholder="0" />
                    </Field>
                </div>
                <div className="mt-4 border-t border-hairline pt-2">
                    <Result label="Margin (Rp)" value={marginRp !== null ? formatRupiah(marginRp) : '-'} emphasis />
                    <Result label="Margin (%)" value={marginPercent !== null ? `${marginPercent.toFixed(1)}%` : '-'} />
                    <Result label="Markup (%)" value={markupPercent !== null ? `${markupPercent.toFixed(1)}%` : '-'} />
                </div>
            </Card>

            <Card title="Cari Harga Jual dari Target Margin">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field label="Harga Modal (Rp)">
                        <CurrencyInput value={modalTarget} onChange={setModalTarget} placeholder="0" />
                    </Field>
                    <Field label="Target Margin (%)">
                        <PercentInput value={targetMargin} onChange={(e) => setTargetMargin(e.target.value)} placeholder="0" />
                    </Field>
                </div>
                <div className="mt-4 border-t border-hairline pt-2">
                    <Result
                        label="Harga Jual yang Harus Dipasang"
                        value={hargaJualTarget !== null ? formatRupiah(hargaJualTarget) : '-'}
                        emphasis
                    />
                </div>
            </Card>
        </div>
    );
}

function DiskonPromoCalculator() {
    const [hargaAwal, setHargaAwal] = useState('');
    const [diskonPercent, setDiskonPercent] = useState('');
    const [hargaAwal2, setHargaAwal2] = useState('');
    const [hargaAkhir, setHargaAkhir] = useState('');

    const awalVal = num(hargaAwal);
    const diskVal = num(diskonPercent);
    const validA = awalVal > 0 && diskVal >= 0 && diskVal <= 100;
    const hargaSetelahDiskon = validA ? awalVal * (1 - diskVal / 100) : null;
    const hematA = hargaSetelahDiskon !== null ? awalVal - hargaSetelahDiskon : null;

    const awal2Val = num(hargaAwal2);
    const akhirVal = num(hargaAkhir);
    const validB = awal2Val > 0 && akhirVal >= 0 && akhirVal <= awal2Val;
    const diskonDiberikan = validB ? (1 - akhirVal / awal2Val) * 100 : null;

    return (
        <div className="space-y-6">
            <Card title="Harga Setelah Diskon">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field label="Harga Awal (Rp)">
                        <CurrencyInput value={hargaAwal} onChange={setHargaAwal} placeholder="0" />
                    </Field>
                    <Field label="Diskon (%)">
                        <PercentInput value={diskonPercent} onChange={(e) => setDiskonPercent(e.target.value)} placeholder="0" />
                    </Field>
                </div>
                <div className="mt-4 border-t border-hairline pt-2">
                    <Result
                        label="Harga Setelah Diskon"
                        value={hargaSetelahDiskon !== null ? formatRupiah(hargaSetelahDiskon) : '-'}
                        emphasis
                    />
                    <Result label="Hemat (Rp)" value={hematA !== null ? formatRupiah(hematA) : '-'} />
                </div>
            </Card>

            <Card title="Cari Persentase Diskon">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field label="Harga Awal (Rp)">
                        <CurrencyInput value={hargaAwal2} onChange={setHargaAwal2} placeholder="0" />
                    </Field>
                    <Field label="Harga Akhir (Rp)">
                        <CurrencyInput value={hargaAkhir} onChange={setHargaAkhir} placeholder="0" />
                    </Field>
                </div>
                <div className="mt-4 border-t border-hairline pt-2">
                    <Result
                        label="Diskon yang Diberikan"
                        value={diskonDiberikan !== null ? `${diskonDiberikan.toFixed(1)}%` : '-'}
                        emphasis
                    />
                </div>
            </Card>
        </div>
    );
}

const PANELS = {
    coret: HargaCoretCalculator,
    ecommerce: HargaEcommerceCalculator,
    hpp: HppCalculator,
    margin: MarginMarkupCalculator,
    diskon: DiskonPromoCalculator,
};

export default function Index() {
    const [tab, setTab] = useState(TABS[0].key);
    const Panel = PANELS[tab];

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">Alat Bantu</p>
                    <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">Kalkulator</h2>
                </div>
            }
        >
            <Head title="Kalkulator" />

            <div className="p-4 sm:p-6 lg:p-8">
                <div className="mb-6 flex flex-wrap gap-2">
                    {TABS.map((t) => (
                        <button
                            key={t.key}
                            type="button"
                            onClick={() => setTab(t.key)}
                            className={`rounded-sm px-3 py-2 text-[14px] font-medium transition duration-150 ease-in-out ${
                                tab === t.key ? 'bg-ink text-white' : 'text-body hover:bg-hairline-soft hover:text-ink'
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                <Panel />
            </div>
        </AuthenticatedLayout>
    );
}
