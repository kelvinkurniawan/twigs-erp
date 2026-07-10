import TextInput from '@/Components/TextInput';

function formatThousands(digits) {
    if (!digits) return '';
    return new Intl.NumberFormat('id-ID').format(Number(digits));
}

// ponytail: plain-digit mask (no decimals) instead of a full inputmask lib —
// Rupiah amounts in this app are always whole numbers.
export default function CurrencyInput({ value, onChange, ...props }) {
    return (
        <TextInput
            {...props}
            type="text"
            inputMode="numeric"
            value={formatThousands(value)}
            onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
        />
    );
}
